// frontend/src/pages/App.jsx
import React, { useState } from "react";
import FileUpload from "../components/FileUpload";
import AnalysisResult from "../components/AnalysisResult";
import "../App.css";

export default function App() {
  const [result, setResult] = useState(null);

  return (
    <div className="app-container">
      <header className="header">
        <h1>⚖️ LegalEase</h1>
        <p>
          Upload a contract or agreement and get a clear, plain-English summary.
          <br />
          <span className="disclaimer">
            This tool is for educational purposes only and not legal advice.
          </span>
        </p>
      </header>

      <main className="main">
        <FileUpload onResult={(data) => setResult(data)} />
        {result && <AnalysisResult result={result} />}
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} LegalEase — Built with ❤️ using React & GPT</p>
      </footer>
    </div>
  );
}