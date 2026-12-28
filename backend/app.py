
import os

# Limit CPU thread usage before importing TensorFlow
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_NUM_INTRAOP_THREADS"] = "1"
os.environ["TF_NUM_INTEROP_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

from flask import Flask, request, jsonify
from flask_cors import CORS

import tensorflow as tf
import numpy as np
import json

from PIL import Image, ImageOps, UnidentifiedImageError
from io import BytesIO


# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR, "model", "LeafLens_Final.keras"
)

MAPPING_PATH = os.path.join(
    BASE_DIR, "model", "class_mapping.json"
)


# --------------------------------------------------
# TENSORFLOW CONFIGURATION
# --------------------------------------------------

tf.config.threading.set_intra_op_parallelism_threads(1)
tf.config.threading.set_inter_op_parallelism_threads(1)


# --------------------------------------------------
# LOAD MODEL
# --------------------------------------------------

print("Loading LeafLens model...")

model = tf.keras.models.load_model(
    MODEL_PATH,
    compile=False
)

with open(MAPPING_PATH, "r") as file:
    class_mapping = json.load(file)

index_to_class = {
    int(index): class_name
    for class_name, index in class_mapping.items()
}

print("LeafLens model loaded successfully!")


# --------------------------------------------------
# LIGHTWEIGHT VISUAL IMPACT ESTIMATION
# --------------------------------------------------

def estimate_visual_impact(image):

    try:
        # Resize image to reduce memory consumption
        small_image = image.copy()
        small_image.thumbnail((256, 256))

        rgb = np.asarray(
            small_image.convert("RGB"),
            dtype=np.uint8
        )

        hsv = np.asarray(
            small_image.convert("HSV"),
            dtype=np.uint8
        )

        hue = hsv[:, :, 0]
        saturation = hsv[:, :, 1]
        brightness = hsv[:, :, 2]

        # Approximate leaf pixels using green,
        # yellow and brown colour regions
        leaf_mask = (
            (hue >= 25) &
            (hue <= 120) &
            (saturation >= 35) &
            (brightness >= 25)
        )

        leaf_pixels = int(np.sum(leaf_mask))

        if leaf_pixels < 100:
            return {
                "available": False,
                "message": "Unable to estimate visible leaf impact reliably."
            }

        # Approximate discoloured regions
        affected_mask = (
            (
                (hue <= 38) &
                (saturation >= 45)
            ) |
            (
                (brightness < 65) &
                (saturation >= 35)
            )
        )

        affected_pixels = int(
            np.sum(affected_mask & leaf_mask)
        )

        impact = round(
            (affected_pixels / leaf_pixels) * 100,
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
        return jsonify({
            "error": "No image uploaded"
        }), 400

    image_file = request.files["image"]

    if not image_file.filename:
        return jsonify({
            "error": "No image selected"
        }), 400

    try:
        image_bytes = image_file.read()

        if not image_bytes:
            return jsonify({
                "error": "Empty image uploaded"
            }), 400

        # Validate and load image
        image = Image.open(BytesIO(image_bytes))
        image.verify()

        image = Image.open(BytesIO(image_bytes))
        image = ImageOps.exif_transpose(image).convert("RGB")

        # ------------------------------------------
        # MODEL PREPROCESSING
        # ------------------------------------------

        model_image = image.resize((224, 224))

        image_array = np.asarray(
            model_image,
            dtype=np.float32
        )

        image_array = (
            tf.keras.applications.mobilenet_v2
            .preprocess_input(image_array)
        )

        image_array = np.expand_dims(
            image_array,
            axis=0
        )

        # ------------------------------------------
        # MODEL PREDICTION
        # ------------------------------------------

        predictions = model.predict(
            image_array,
            verbose=0
        )

        top_indices = np.argsort(
            predictions[0]
        )[::-1][:3]

        top_predictions = []

        for index in top_indices:

            disease = index_to_class[int(index)]

            confidence = float(
                predictions[0][index] * 100
            )

            top_predictions.append({
                "disease": disease,
                "confidence": round(confidence, 2)
            })

        predicted_class = top_predictions[0]["disease"]
        confidence = top_predictions[0]["confidence"]

        # ------------------------------------------
        # VISUAL IMPACT
        # ------------------------------------------

        visual_impact = estimate_visual_impact(image)

        # ------------------------------------------
        # RESPONSE
        # ------------------------------------------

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
# FILE SIZE ERROR HANDLER
# --------------------------------------------------

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "Image size must be below 10 MB."
    }), 413


# --------------------------------------------------
# LOCAL DEVELOPMENT
# --------------------------------------------------

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
