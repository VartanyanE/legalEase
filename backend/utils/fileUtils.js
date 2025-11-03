// backend/utils/fileUtils.js

import fs from 'fs';

// Delete temporary files after processing
export async function deleteTempFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
      console.log(`🧹 Deleted temp file: ${filePath}`);
    }
  } catch (error) {
    console.error(`⚠️ Failed to delete temp file ${filePath}:`, error.message);
  }
}