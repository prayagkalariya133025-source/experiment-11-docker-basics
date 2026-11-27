import React, { useState, useEffect } from 'react';

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking backend...');
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setBackendStatus('Connected to Backend!');
        setBackendData(data);
        setLoading(false);
      })
      .catch((err) => {
        setBackendStatus('Backend unreachable or running independently');
        setLoading(false);
      });
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>Experiment 11: Docker Basics</h1>
        <p className="subtitle">Containerizing Full-Stack Web Applications (React + Flask + Nginx)</p>
      </header>

      <main className="content-grid">
        <div className="card">
          <h2>Container Status</h2>
          <div className="badge-group">
            <span className="badge badge-docker">Docker Container</span>
            <span className={`badge ${backendData ? 'badge-success' : 'badge-warning'}`}>
              {backendStatus}
            </span>
          </div>
          {backendData && (
            <pre className="json-box">{JSON.stringify(backendData, null, 2)}</pre>
          )}
        </div>

        <div className="card">
          <h2>Core Docker Concepts</h2>
          <ul className="concept-list">
            <li>
              <strong>Image:</strong> A read-only template with instructions for creating a Docker container.
            </li>
            <li>
              <strong>Container:</strong> A runnable, isolated instance of an image.
            </li>
            <li>
              <strong>Dockerfile:</strong> A text script containing commands to assemble an image.
            </li>
            <li>
              <strong>Multi-Stage Build:</strong> Compiles React frontend with Node.js and serves light dist via Nginx.
            </li>
          </ul>
        </div>

        <div className="card full-width">
          <h2>Essential Docker Commands</h2>
          <div className="code-block">
            <code># 1. Build Backend Image</code>
            <code>docker build -t fullstack-backend ./backend</code>
            <br />
            <code># 2. Run Backend Container</code>
            <code>docker run --rm -p 5000:5000 fullstack-backend</code>
            <br />
            <code># 3. Build &amp; Run with Docker Compose</code>
            <code>docker compose up --build</code>
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>IWD Lab - Full Stack Development (React + Flask + MongoDB)</p>
      </footer>
    </div>
  );
}

export default App;
