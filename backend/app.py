
from flask import Flask, request, jsonify
from flask_cors import CORS

import numpy as np
import cv2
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

interpreter = Interpreter(
    model_path=MODEL_PATH,
    num_threads=1
)

interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

input_index = input_details[0]["index"]
output_index = output_details[0]["index"]

print("LeafLens TFLite model loaded successfully!")


# --------------------------------------------------
# LOAD CLASS MAPPING
# --------------------------------------------------

with open(MAPPING_PATH, "r") as file:
    class_mapping = json.load(file)

index_to_class = {
    int(index): class_name
    for class_name, index in class_mapping.items()
}


# --------------------------------------------------
# VISUAL IMPACT ESTIMATION
# --------------------------------------------------

def estimate_visual_impact(image):

    try:
        rgb = np.array(image.convert("RGB"))
        height, width = rgb.shape[:2]

        if height < 50 or width < 50:
            raise ValueError("Image resolution too low")

        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

        mask = np.zeros((height, width), np.uint8)

        rect = (
            int(width * 0.03),
            int(height * 0.03),
            int(width * 0.94),
            int(height * 0.94)
        )

        background_model = np.zeros((1, 65), np.float64)
        foreground_model = np.zeros((1, 65), np.float64)

        cv2.grabCut(
            bgr,
            mask,
            rect,
            background_model,
            foreground_model,
            3,
            cv2.GC_INIT_WITH_RECT
        )

        leaf_mask = np.where(
            (mask == cv2.GC_FGD) |
            (mask == cv2.GC_PR_FGD),
            255,
            0
        ).astype(np.uint8)

        count, labels, stats, _ = (
            cv2.connectedComponentsWithStats(
                leaf_mask,
                connectivity=8
            )
        )

        if count <= 1:
            raise ValueError("Leaf segmentation failed")

        largest_component = (
            1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        )

        leaf_mask = np.where(
            labels == largest_component,
            255,
            0
        ).astype(np.uint8)

        leaf_pixels = np.sum(leaf_mask > 0)

        if leaf_pixels < height * width * 0.03:
            raise ValueError("Leaf not detected clearly")

        hsv = cv2.cvtColor(
            rgb,
            cv2.COLOR_RGB2HSV
        )

        hue = hsv[:, :, 0]
        saturation = hsv[:, :, 1]
        brightness = hsv[:, :, 2]

        discolored = (
            ((hue <= 38) & (saturation >= 45)) |
            ((brightness < 65) & (saturation >= 35))
        )

        affected_pixels = np.sum(
            discolored & (leaf_mask > 0)
        )

        impact = round(
            float(affected_pixels / leaf_pixels * 100),
            2
        )

        if impact < 5:
            label = "Low"
            description = "Limited visible discoloration detected."

        elif impact < 15:
            label = "Moderate"
            description = "Noticeable visible discoloration detected."

        else:
            label = "High"
            description = "Extensive visible discoloration detected."

        return {
            "available": True,
            "label": label,
            "affected_area_percent": impact,
            "description": description,
            "message": (
                "Experimental colour-based estimate. "
                "Not a validated disease severity measurement."
            )
        }

    except Exception as error:

        print("Visual impact estimation error:", str(error))

        return {
            "available": False,
            "message": "Unable to estimate visible leaf impact reliably."
        }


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

        # Model preprocessing
        model_image = image.resize((224, 224))

        image_array = np.array(
            model_image,
            dtype=np.float32
        )

        # MobileNetV2 preprocessing: [-1, 1]
        image_array = (image_array / 127.5) - 1.0

        image_array = np.expand_dims(
            image_array,
            axis=0
        ).astype(np.float32)

        # TFLite inference
        interpreter.set_tensor(
            input_index,
            image_array
        )

        interpreter.invoke()

        predictions = interpreter.get_tensor(
            output_index
        )[0]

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

        predicted_class = top_predictions[0]["disease"]
        confidence = top_predictions[0]["confidence"]

        visual_impact = estimate_visual_impact(image)

        return jsonify({
            "predicted_disease": predicted_class,
            "confidence": confidence,
            "top_predictions": top_predictions,
            "visual_impact": visual_impact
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
# RUN APP
# --------------------------------------------------

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
