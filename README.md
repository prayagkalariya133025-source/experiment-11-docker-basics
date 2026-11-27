# Experiment 11: Docker Basics (IWD Lab)

This repository contains the complete implementation for **Experiment 11: Docker Basics** covering containerization of a Python Flask backend API, multi-stage Docker build for a React frontend, and multi-container orchestration with Docker Compose.

---

## Project Structure

```
.
├── EXPERIMENT_11_DOCKER_BASICS.md  # Detailed lab manual, theory, commands & viva questions
├── README.md                       # Quickstart guide
├── docker-compose.yml              # Multi-container orchestration (Backend + Frontend + MongoDB)
├── backend/
│   ├── Dockerfile                  # Section 17.1 Backend Dockerfile
│   ├── app.py                      # Flask REST API with /api/health
│   ├── requirements.txt            # Python dependencies
│   ├── .dockerignore               # Docker ignore rules
│   └── .env.example                # Safe environment variables template
└── frontend/
    ├── Dockerfile                  # Section 17.2 Multi-stage build (Node -> Nginx)
    ├── nginx.conf                  # Nginx web server config & API reverse proxy
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── .dockerignore
    └── src/
        ├── App.jsx                 # Status dashboard & Docker concepts UI
        ├── main.jsx
        └── index.css
```

---

## Quickstart Commands

### 1. Build and Run Backend Container (Section 17.1 & 17.3)
```bash
# Build the Docker image
docker build -t fullstack-backend ./backend

# Run the container mapping host port 5000 to container port 5000
docker run --rm -p 5000:5000 fullstack-backend

# Test in browser or terminal:
curl http://localhost:5000/api/health
```

### 2. Build and Run Multi-Stage Frontend Container (Section 17.2)
```bash
# Build the multi-stage image
docker build -t fullstack-frontend ./frontend

# Run the container on port 3000
docker run --rm -p 3000:80 fullstack-frontend

# Visit in browser:
http://localhost:3000
```

### 3. Orchestrate Full Stack with Docker Compose
```bash
# Start Backend, Frontend, and MongoDB together
docker compose up --build

# Stop all containers
docker compose down
```
