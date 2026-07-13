const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {v4: uuidv4} = require("uuid");

// Make sure upload directories exist
const createDirIfNotExists = () => {
  const uploadDir = path.join(__dirname, "../public/uploads");
  const tempDir = path.join(__dirname, "../public/uploads/temp");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, {recursive: true});
  }
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, {recursive: true});
  }
};

createDirIfNotExists();

// Set up storage engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const tempDir = path.join(__dirname, "../public/uploads/temp");
    // Ensure temp directory exists before saving
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, {recursive: true});
    }
    cb(null, tempDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Check file type
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed."
      ),
      false
    );
  }
};

// Initialize upload
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5000000, // 5MB
    files: 5, // Only allow 1 file per request
  },
  fileFilter: fileFilter,
});

module.exports = upload;
