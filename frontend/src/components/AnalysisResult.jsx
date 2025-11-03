// frontend/src/components/AnalysisResult.jsx

import React from "react";
import "./AnalysisResult.css";

export default function AnalysisResult({ result }) {
  if (!result) return null;

  const { summary, checklist, risks, notice } = result;

  // 🧹 Clean up the summary — remove brackets, quotes, and format line breaks
  const cleanSummary = (() => {
    if (typeof summary !== "string") return "";
    let text = summary;

    try {
      // If backend returned stringified JSON, parse it
      if (text.trim().startsWith("{") || text.trim().startsWith("[")) {
        const parsed = JSON.parse(text);
        text = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
      }
    } catch {
      // Ignore parse errors, fallback to raw
    }

    // Remove escaped quotes and brackets
    text = text
      .replace(/\\n/g, "\n")
      .replace(/["{}[\]]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    return text;
  })();

  return (
    <div className="analysis-card">
      <h2>📄 Contract Summary</h2>
      <p className="summary-text">{cleanSummary}</p>

      <h3>✅ Key Checklist</h3>
      <ul className="checklist">
        {checklist.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      <h3>⚠️ Risk Assessment</h3>
      <div className="risks">
        {risks.map((r, i) => (
          <div key={i} className="risk-item">
            <p>
              <strong>Clause:</strong> {r.clause}
            </p>
            <p>
              <strong>Risk:</strong> {r.risk}
            </p>
            <p>
              <strong>Reason:</strong> {r.reason}
            </p>
          </div>
        ))}
      </div>

      <div className="notice">{notice}</div>
    </div>
  );
}