// backend/services/analyzeService.js

import { extractTextFromFile } from "./textExtract.js";
import { callLLM } from "./llmClient.js";
import { deleteTempFile } from "../utils/fileUtils.js";

/**
 * Try to safely parse the model's response into a usable object.
 */
function safeParseLLMOutput(raw) {
  if (!raw) return {};

  let text = raw.trim();

  // 1️⃣ Try direct JSON parsing
  try {
    return JSON.parse(text);
  } catch {
    /* ignored */
  }

  // 2️⃣ Try to extract embedded JSON-like part
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      /* ignored */
    }
  }

  // 3️⃣ Fallback: split manually into fields (summary:, checklist:, risks:)
  const result = {};
  const summaryMatch = text.match(/summary[:\-]\s*([^,]+(, [^,]+)*)(?=, checklist:|, risks:|$)/i);
  const checklistMatch = text.match(/checklist[:\-]\s*([^,]+(, [^,]+)*)(?=, risks:|$)/i);
  const risksMatch = text.match(/risks?[:\-]\s*([\s\S]+)/i);

  if (summaryMatch) result.summary = summaryMatch[1].trim();
  if (checklistMatch)
    result.checklist = checklistMatch[1]
      .split(/\s*,\s*/)
      .map((i) => i.trim())
      .filter(Boolean);

  if (risksMatch) {
    // Split each "clause:" group
    const riskText = risksMatch[1]
      .split(/clause:/i)
      .map((r) => r.trim())
      .filter(Boolean)
      .map((block) => {
        const clause = block.match(/^([^,]+)/)?.[1]?.trim();
        const risk = block.match(/risk[:\-]\s*([^,]+)/i)?.[1]?.trim();
        const reason = block.match(/reason[:\-]\s*(.+)/i)?.[1]?.trim();
        return { clause, risk, reason };
      });
    result.risks = riskText;
  }

  return result;
}

/**
 * Main analysis service
 */
export async function analyzeContract(file) {
  try {
    const filePath = file.tempFilePath;
    const mimeType = file.mimetype;

    // Step 1: Extract text from the uploaded file
    const text = await extractTextFromFile(filePath, mimeType);

    // Step 2: Prompt the model
    const prompt = `
You are a contract summarization assistant.
Return your answer strictly in JSON with these keys: summary, checklist (array of 3), risks (array of objects with clause, risk, reason).

Contract text:
${text.slice(0, 4000)}
`;

    const llmResponse = await callLLM(prompt);

    // Step 3: Clean and normalize model output
    const analysis = safeParseLLMOutput(llmResponse);

    // Step 4: Cleanup temp file
    await deleteTempFile(filePath);

    // Step 5: Ensure consistent structure
    return {
      summary:
        analysis.summary ||
        "Summary not detected — please check the contract text.",
      checklist:
        analysis.checklist && analysis.checklist.length
          ? analysis.checklist
          : ["Verify payment terms", "Confirm termination clause", "Review confidentiality obligations"],
      risks:
        analysis.risks && analysis.risks.length
          ? analysis.risks
          : [
              { clause: "N/A", risk: "Unknown", reason: "Parsing failed." },
            ],
      notice: "Educational summary only. Not legal advice.",
    };
  } catch (error) {
    console.error("❌ Error in analyzeContract:", error);
    throw error;
  }
}