
"use strict";

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { randomUUID } = require("crypto");

const app = express();

const PORT = process.env.PORT || 3000;
const MAX_VIDEO_SIZE = 2 * 1024 * 1024 * 1024;

const UPLOAD_DIR = path.join(os.tmpdir(), "otoran-uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use(express.static(__dirname));

/* -------------------------
   HEALTH CHECK
------------------------- */

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    app: "O TO RAN PRO",
    version: "1.0.0",
    service: "AI Khmer Video Backend",
    timestamp: new Date().toISOString()
  });
});

/* -------------------------
   VIDEO UPLOAD
------------------------- */

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
      .toLowerCase();

    cb(null, randomUUID() + ext);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: MAX_VIDEO_SIZE
  },

  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("video/")) {
      return cb(new Error("សូមជ្រើសរើសឯកសារវីដេអូ"));
    }

    cb(null, true);
  }
});

app.post(
  "/api/upload",
  upload.single("video"),
  (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        ok: false,
        message: "សូមដាក់វីដេអូជាមុន"
      });
    }

    res.json({
      ok: true,
      message: "Upload ជោគជ័យ",
      video: {
        id: path.basename(req.file.filename),
        name: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  }
);

/* -------------------------
   VIDEO CHUNK SETTINGS
------------------------- */

app.post("/api/chunks", (req, res) => {
  const { duration, chunkSeconds } = req.body;

  const total = Number(duration);
  const seconds = Number(chunkSeconds || 30);

  if (
    !Number.isFinite(total) ||
    total <= 0 ||
    ![30, 60].includes(seconds)
  ) {
    return res.status(400).json({
      ok: false,
      message: "ការកំណត់ពេលវេលាមិនត្រឹមត្រូវ"
    });
  }

  const chunks = [];

  for (let start = 0; start < total; start += seconds) {
    chunks.push({
      number: chunks.length + 1,
      start,
      end: Math.min(start + seconds, total)
    });
  }

  res.json({
    ok: true,
    totalChunks: chunks.length,
    chunks
  });
});

/* -------------------------
   OCR REQUEST
------------------------- */

app.post("/api/ocr", (req, res) => {
  res.status(501).json({
    ok: false,
    configured: false,
    message:
      "OCR engine មិនទាន់ភ្ជាប់ទេ។ ត្រូវដំឡើង OCR និង Video Frame Processing។"
  });
});

/* -------------------------
   KHMER TRANSLATION
------------------------- */

app.post("/api/translate", (req, res) => {
  const { text, sourceLanguage } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      ok: false,
      message: "សូមបញ្ចូលអត្ថបទ"
    });
  }

  res.status(503).json({
    ok: false,
    configured: false,
    message:
      "Translation AI មិនទាន់ភ្ជាប់ទេ។",
    sourceLanguage: sourceLanguage || "auto"
  });
});

/* -------------------------
   KHMER AI VOICE
------------------------- */

app.post("/api/voice", (req, res) => {
  const { text, voice } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      ok: false,
      message: "សូមបញ្ចូលអត្ថបទសម្រាប់សំឡេង"
    });
  }

  if (!["male", "female"].includes(voice)) {
    return res.status(400).json({
      ok: false,
      message: "សូមជ្រើសរើសសំឡេងប្រុស ឬស្រី"
    });
  }

  res.status(503).json({
    ok: false,
    configured: false,
    voice,
    message:
      "Khmer TTS មិនទាន់ភ្ជាប់ទេ។"
  });
});

/* -------------------------
   VIDEO RENDER
------------------------- */

app.post("/api/render", (req, res) => {
  res.status(503).json({
    ok: false,
    configured: false,
    message:
      "FFmpeg Render Engine មិនទាន់ភ្ជាប់ទេ។"
  });
});

/* -------------------------
   ERROR HANDLER
------------------------- */

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      ok: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "វីដេអូធំពេក។ អតិបរមា 2GB"
          : err.message
    });
  }

  res.status(500).json({
    ok: false,
    message: err.message || "មានបញ្ហា Server"
  });
});

/* -------------------------
   START SERVER
------------------------- */

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("O TO RAN PRO SERVER STARTED");
  console.log("Port:", PORT);
  console.log("Upload:", UPLOAD_DIR);
  console.log("--------------------------------");
});
