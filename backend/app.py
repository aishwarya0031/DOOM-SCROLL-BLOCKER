
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from agent import evaluate_session

app = Flask(__name__)

CORS(app)

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "online",
        "project": "Focus Shield"
    })

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json(silent=True) or {}
        result = evaluate_session(data)
        return jsonify(result), 200

    except Exception:
        app.logger.exception("Analysis failed")
        return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
