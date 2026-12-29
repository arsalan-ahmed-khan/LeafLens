
from flask import Flask, request, jsonify
from flask_cors import CORS

import numpy as np
import json
import os

from PIL import Image, UnidentifiedImageError
from ai_edge_litert.interpreter import Interpreter


# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR, "model", "LeafLens_Final.tflite"
)

MAPPING_PATH = os.path.join(
    BASE_DIR, "model", "class_mapping.json"
)


# --------------------------------------------------
# LOAD TFLITE MODEL
# --------------------------------------------------

print("Loading LeafLens TFLite model...")

interpreter = Interpreter(model_path=MODEL_PATH)
interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

with open(MAPPING_PATH, "r") as file:
    class_mapping = json.load(file)

index_to_class = {
    int(index): class_name
    for class_name, index in class_mapping.items()
}

print("LeafLens TFLite model loaded successfully!")


# --------------------------------------------------
# HOME ROUTE
# --------------------------------------------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "LeafLens API is running",
        "status": "success"
    }), 200


# --------------------------------------------------
# PREDICTION ROUTE
# --------------------------------------------------

@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image_file = request.files["image"]

    if not image_file.filename:
        return jsonify({"error": "No image selected"}), 400

    try:
        image = Image.open(image_file)
        image.verify()

        image_file.seek(0)
        image = Image.open(image_file).convert("RGB")

        # Preprocess image exactly as MobileNetV2
        image = image.resize((224, 224))

        image_array = np.array(
            image,
            dtype=np.float32
        )

        image_array = (
            image_array / 127.5
        ) - 1.0

        image_array = np.expand_dims(
            image_array,
            axis=0
        )

        # Run TFLite inference
        interpreter.set_tensor(
            input_details[0]["index"],
            image_array
        )

        interpreter.invoke()

        predictions = interpreter.get_tensor(
            output_details[0]["index"]
        )[0]

        # Top 3 predictions
        top_indices = np.argsort(
            predictions
        )[::-1][:3]

        top_predictions = []

        for index in top_indices:

            disease = index_to_class[int(index)]

            confidence = float(
                predictions[index] * 100
            )

            top_predictions.append({
                "disease": disease,
                "confidence": round(confidence, 2)
            })

        return jsonify({
            "predicted_disease": top_predictions[0]["disease"],
            "confidence": top_predictions[0]["confidence"],
            "top_predictions": top_predictions,
            "visual_impact": {
                "available": False,
                "message": "Visual impact estimation is currently unavailable."
            }
        }), 200

    except (UnidentifiedImageError, OSError, ValueError):
        return jsonify({
            "error": "Invalid image file"
        }), 400

    except Exception as error:
        print("Prediction error:", str(error))

        return jsonify({
            "error": "Prediction failed. Please try again."
        }), 500


# --------------------------------------------------
# RUN SERVER
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )
