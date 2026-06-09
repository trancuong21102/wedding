const fs = require('fs');
const path = require('path');

const deleteFile = (fileUrl) => {
  if (!fileUrl) return;
  // Giả sử fileUrl có dạng: http://localhost:5000/uploads/places/123.jpg hoặc /uploads/places/123.jpg
  // Ta chỉ lấy phần path sau chữ uploads
  try {
    const parts = fileUrl.split('/uploads/');
    if (parts.length > 1) {
      const relativePath = parts[1];
      const absolutePath = path.join(__dirname, '../../uploads', relativePath);
      
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
        console.log(`✅ Deleted file: ${absolutePath}`);
      }
    }
  } catch (err) {
    console.error(`❌ Error deleting file ${fileUrl}:`, err);
  }
};

module.exports = deleteFile;
