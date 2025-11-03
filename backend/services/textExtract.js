// backend/services/textExtract.js

import fs from "fs";
import { createRequire } from "module";
import Tesseract from "tesseract.js";
import mammothPkg from "mammoth";
const mammoth = mammothPkg;

// Use createRequire for CommonJS modules
const require = createRequire(import.meta.url);
const PDFParser = require("pdf2json");

/**
 * Extract text from uploaded file using MIME type detection.
 * Supports PDF, DOCX, and image files.
 */
export async function extractTextFromFile(filePath, mimeType = "") {
  try {
    const normalizedMime = mimeType.toLowerCase();

    // ✅ PDF extraction (safe decode)
    if (normalizedMime.includes("pdf")) {
      const text = await new Promise((resolve, reject) => {
        const pdfParser = new PDFParser();

        pdfParser.on("pdfParser_dataError", (errData) =>
          reject(errData.parserError)
        );

        pdfParser.on("pdfParser_dataReady", (pdfData) => {
          try {
            const text = pdfData.Pages.map((page) =>
              page.Texts.map((t) => {
                const raw = t.R.map((r) => r.T).join("");
                try {
                  // Attempt safe decoding — ignore malformed bytes
                  return decodeURIComponent(raw);
                } catch {
                  return raw;
                }
              }).join(" ")
            ).join("\n\n");

            resolve(text);
          } catch (err) {
            reject(err);
          }
        });

        pdfParser.loadPDF(filePath);
      });

      // Optional: print first 200 chars for debugging
      console.log("📝 Extracted PDF preview:", text.slice(0, 200));
      return text.trim();
    }

    // ✅ DOCX extraction
    if (normalizedMime.includes("word")) {
      const result = await mammoth.extractRawText({ path: filePath });
      console.log("📝 Extracted DOCX preview:", result.value.slice(0, 200));
      return result.value.trim();
    }

    // ✅ OCR for images (JPG, PNG)
    if (
      normalizedMime.includes("image") ||
      normalizedMime.includes("png") ||
      normalizedMime.includes("jpeg")
    ) {
      const ocrResult = await Tesseract.recognize(filePath, "eng");
      console.log("📝 OCR text preview:", ocrResult.data.text.slice(0, 200));
      return ocrResult.data.text.trim();
    }

    throw new Error(`Unsupported file type or MIME: ${mimeType}`);
  } catch (error) {
    console.error("❌ Error extracting text:", error.message);
    throw new Error("Failed to extract text from document");
  }
}