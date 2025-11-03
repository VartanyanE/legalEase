// backend/server.js

import express from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import analyzeRoutes from './routes/analyzeRoutes.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());
app.use(fileUpload({ useTempFiles: true, tempFileDir: '/tmp/' }));

// Routes
app.use('/api/analyze', analyzeRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.send('✅ LegalEase API is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`⚖️  LegalEase backend running on port ${PORT}`);
});