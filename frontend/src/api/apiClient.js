// frontend/src/api/apiClient.js
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5050";

// Create a reusable Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Upload a document for analysis
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await api.post("/api/analyze", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("❌ Error uploading document:", error);
    throw error.response?.data || { error: "Upload failed" };
  }
}

export default api;