import multer from 'multer';
import { HttpError } from '../lib/httpError.js';

const MAX_PDF_SIZE = 10 * 1024 * 1024; // 10 MB

// Files are kept in memory: they are parsed once and never needed again, so
// nothing piles up on disk.
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE, files: 1 },
  fileFilter: (req, file, cb) =>
    file.mimetype === 'application/pdf'
      ? cb(null, true)
      : cb(new HttpError(400, 'Only PDF files are supported.')),
});

/** Accepts a single PDF in the "pdf" form field as req.file (with .buffer). */
export const uploadPdf = pdfUpload.single('pdf');
