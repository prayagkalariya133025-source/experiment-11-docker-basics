# Experiment 11: Docker Basics

## 1. Aim and Objectives
- **Aim:** To understand containerization fundamentals and package a full-stack web application (Flask Backend + React Frontend + Nginx) into Docker containers.
- **Objectives:**
  1. Understand the core concepts of Docker: Images, Containers, Dockerfile, and Registries.
  2. Write a production-ready `Dockerfile` for a Python Flask API using a lightweight base image (`python:3.12-slim`).
  3. Implement a **multi-stage build** for a React frontend to optimize container size using Nginx.
  4. Understand how to run and publish container ports using `docker build` and `docker run`.
  5. Orchestrate multi-container applications (Frontend, Backend, MongoDB) using `docker-compose`.
  6. Apply container security best practices (avoiding hardcoded secrets, using `.dockerignore`).

---

## 2. Core Theoretical Concepts

### 2.1 What is Docker and Containerization?
A **container** packages an application along with all of its dependencies, system libraries, configuration files, and runtime environment into an isolated executable unit. This guarantees that the software will execute uniformly regardless of any environmental discrepancies between development, testing, and production machines (*"Works on my machine"* problem solved).

| Parameter | Virtual Machine (VM) | Docker Container |
| :--- | :--- | :--- |
| **Architecture** | Includes full Guest OS on top of hypervisor | Shares Host OS Kernel |
| **Startup Time** | Minutes | Milliseconds to seconds |
| **Resource Usage**| High (Gigabytes of RAM and Disk) | Extremely lightweight (Megabytes) |
| **Portability** | Heavy image files (.ova / .vmdk) | Ultra-lightweight Docker images |

### 2.2 Difference Between an Image and a Container
- **Docker Image:** A read-only template or blueprint containing instructions for creating a Docker container. Images are built using a `Dockerfile` and composed of layered file systems.
- **Docker Container:** A runnable, isolated instance of a Docker image. You can start, stop, move, or delete a container using the Docker API or CLI.

---

## 3. Implementation Details

### 3.1 Backend Containerization

#### Directory Structure
```
backend/
├── app.py              # Flask REST API
├── requirements.txt    # Python dependencies
├── Dockerfile          # Container instructions
├── .dockerignore       # Files excluded from image build
└── .env.example        # Environment variable template
```

#### `backend/Dockerfile`
```dockerfile
# Step 1: Base Image (Lightweight Python runtime)
FROM python:3.12-slim

# Step 2: Set working directory inside container
WORKDIR /app

# Step 3: Copy dependency requirements first (Layer Caching optimization)
COPY requirements.txt .

# Step 4: Install dependencies without storing pip cache
RUN pip install --no-cache-dir -r requirements.txt

# Step 5: Copy application source code
COPY . .

# Step 6: Document that container listens on port 5000
EXPOSE 5000

# Step 7: Define startup command for Flask server
CMD ["flask", "--app", "app", "run", "--host=0.0.0.0", "--port=5000"]
```

#### Explanation of Dockerfile Instructions:
- **`FROM python:3.12-slim`**: Uses a minimal Debian-based Python image (~150MB compared to full ~1GB Python image).
- **`WORKDIR /app`**: Creates `/app` inside the container as the working context.
- **`COPY requirements.txt .` & `RUN pip install ...`**: Copied before the code to leverage Docker layer caching. If code changes but `requirements.txt` does not, Docker skips re-installing dependencies.
- **`EXPOSE 5000`**: Informs Docker that the container process listens on port 5000.
- **`CMD [...]`**: Default command executed when container launches. Listening on `0.0.0.0` is required so traffic can be routed from outside the container.

---

### 3.2 Frontend Containerization (Multi-Stage Build)

#### `frontend/Dockerfile`
```dockerfile
# ==========================================
# Stage 1: Build React Application
# ==========================================
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# ==========================================
# Stage 2: Serve Production Dist with Nginx
# ==========================================
FROM nginx:alpine
# Copy compiled static HTML/JS/CSS from build stage
COPY --from=build /app/dist /usr/share/nginx/html
# Custom Nginx configuration for SPA routing and API proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Why Multi-Stage Build?
- A standard Node build environment contains Node.js, npm, and `node_modules` (often > 500MB).
- In production, React runs purely as static HTML, CSS, and JS assets in the browser.
- Multi-stage builds discard the heavy build tools and copy only the final `/dist` folder into a tiny Nginx image (~25MB total), maximizing security and download speed.

---

### 3.3 Multi-Container Orchestration (`docker-compose.yml`)

`docker-compose.yml` ties the Frontend, Backend, and MongoDB database together inside an isolated internal bridge network:

```yaml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    image: fullstack-backend
    container_name: fullstack_backend
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongodb:27017/ai_fullstack
      - DB_NAME=ai_fullstack
    depends_on:
      - mongodb
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    image: fullstack-frontend
    container_name: fullstack_frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
    networks:
      - app-network

  mongodb:
    image: mongo:7.0
    container_name: fullstack_mongodb
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    networks:
      - app-network

volumes:
  mongo-data:

networks:
  app-network:
    driver: bridge
```

---

## 4. Step-by-Step Execution Commands

### 4.1 Backend Docker Commands
1. **Build the Backend Image:**
   ```bash
   docker build -t fullstack-backend ./backend
   ```
   - `-t fullstack-backend`: Tags the resulting image with the name `fullstack-backend`.
   - `./backend`: Build context containing `Dockerfile`.

2. **Run the Backend Container:**
   ```bash
   docker run --rm -p 5000:5000 fullstack-backend
   ```
   - `--rm`: Automatically removes the container when it stops.
   - `-p 5000:5000`: Maps port `5000` on the host to port `5000` inside the container.

3. **Verify API in Browser or Terminal:**
   ```bash
   curl http://localhost:5000/api/health
   ```
   **Expected Response:**
   ```json
   {
     "status": "ok",
     "message": "Flask API is running inside Docker container!",
     "port": 5000
   }
   ```

---

### 4.2 Frontend Docker Commands
1. **Build the Frontend Image:**
   ```bash
   docker build -t fullstack-frontend ./frontend
   ```
2. **Run the Frontend Container:**
   ```bash
   docker run --rm -p 3000:80 fullstack-frontend
   ```
3. Open `http://localhost:3000` in the browser to view the running React app.

---

### 4.3 Full-Stack Orchestration with Docker Compose
To run all 3 services (Frontend + Backend + MongoDB) simultaneously:

1. **Start all containers:**
   ```bash
   docker compose up --build
   ```
   *(Add `-d` flag to run in background detached mode).*

2. **Check running containers:**
   ```bash
   docker ps
   ```

3. **View service logs:**
   ```bash
   docker logs fullstack_backend
   docker logs fullstack_frontend
   ```

4. **Stop and clean up containers:**
   ```bash
   docker compose down
   ```

---

## 5. Security Best Practice Note
> **Critical Rule:** Never hard-code database passwords, JWT secrets, or cloud API keys into Dockerfiles or commit them to Git. Always pass them via runtime environment variables (`-e` or `.env` files referenced in `docker-compose.yml`) and add `.env` to `.dockerignore` and `.gitignore`.

---

## 6. Viva & Lab Exam Q&A

1. **Q: What is the purpose of `.dockerignore`?**  
   **A:** It prevents sensitive files (`.env`), temporary files, and heavy local folders (`node_modules`, `.venv`, `__pycache__`) from being sent to the Docker daemon, resulting in faster builds and secure images.

2. **Q: What is the difference between `CMD` and `RUN` in a Dockerfile?**  
   **A:** `RUN` executes during the image build phase and commits new layers (e.g., `pip install`). `CMD` defines the default instruction executed when the container starts running.

3. **Q: Why do we bind Flask to `0.0.0.0` instead of `127.0.0.1` inside Docker?**  
   **A:** `127.0.0.1` binds only to the container's internal loopback interface, making it inaccessible from outside. `0.0.0.0` binds to all network interfaces within the container, allowing host port forwarding.

4. **Q: What is a multi-stage build?**  
   **A:** A Docker pattern using multiple `FROM` instructions where intermediate compilation artifacts are discarded, leaving only production-ready binaries in a minimal final image.
