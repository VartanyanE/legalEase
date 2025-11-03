// backend/routes/analyzeRoutes.js

import express from 'express';
import { analyzeContract } from '../services/analyzeService.js';

const router = express.Router();

// POST /api/analyze
router.post('/', async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.files.file;

    // Analyze the uploaded contract
    const result = await analyzeContract(file);

    return res.json(result);
  } catch (error) {
    console.error('❌ Error analyzing document:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;