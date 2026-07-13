const sharp = require("sharp");
const fs = require("fs").promises;
const fsSync = require("fs");

// ===============================
// PROCESS IMAGE → BASE64 WEBP
// ===============================
const processImage = async (filePath, folderName, width = 800) => {
  try {
    if (!fsSync.existsSync(filePath)) {
      throw new Error("Source file does not exist");
    }

    const buffer = await sharp(filePath)
      .resize({
        width,
        withoutEnlargement: true,
        fit: "inside",
      })
      .webp({quality: 80})
      .toBuffer();

    const base64Image = `data:image/webp;base64,${buffer.toString("base64")}`;

    await deleteFile(filePath);

    return base64Image;
  } catch (error) {
    console.error("Image processing error:", error);
    await deleteFile(filePath);
    throw error;
  }
};

// ===============================
// DELETE FILE (SAFE)
// ===============================
const deleteFile = async (filePath) => {
  try {
    if (fsSync.existsSync(filePath)) {
      await fs.unlink(filePath);
    }
  } catch (error) {
    console.warn("Warning deleting file:", error.message);
  }
};

module.exports = {
  processImage,
};
