from flask import Flask, jsonify, request
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load environment variables if available
load_dotenv()

app = Flask(__name__)
CORS(app)

@app.get('/')
def root():
    return jsonify({
        "status": "success",
        "message": "Welcome to Full Stack Docker Backend API"
    })

@app.get('/api/health')
def health():
    return jsonify({
        "status": "ok",
        "message": "Flask API is running inside Docker container!",
        "port": 5000
    })

@app.route('/api/echo', methods=['POST'])
def echo():
    data = request.get_json() or {}
    return jsonify({
        "status": "received",
        "data": data
    })

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
