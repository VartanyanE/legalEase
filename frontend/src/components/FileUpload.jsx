// frontend/src/components/FileUpload.jsx
import React, { useState } from "react";
import { uploadDocument } from "../api/apiClient";

export default function FileUpload({ onResult }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file to upload.");
    setLoading(true);
    setError(null);

    try {
      const result = await uploadDocument(file);
      onResult(result); // Send analysis result to parent (App)
    } catch (err) {
      console.error("Upload failed:", err);
      setError(err.error || "Failed to analyze document.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">
      <form onSubmit={handleSubmit} className="upload-form">
        <h2>Upload a Contract</h2>
        <input
          type="file"
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Upload and Analyze"}
        </button>

        {error && <p className="error">{error}</p>}
      </form>

      <style jsx>{`
        .upload-container {
          display: flex;
          justify-content: center;
          margin-top: 40px;
        }
        .upload-form {
          background: #fff;
          padding: 24px 30px;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        input[type="file"] {
          margin: 16px 0;
        }
        button {
          background-color: #2563eb;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }
        button:hover {
          background-color: #1e40af;
        }
        .error {
          color: red;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
}