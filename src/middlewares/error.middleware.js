const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error to console for dev
  console.error(err);

  // Mongoose/Sequelize bad object ID or equivalent?
  // Xử lý lỗi từ multer (Ví dụ: file too large)
  if (err.code === 'LIMIT_FILE_SIZE') {
    error.message = 'Dung lượng file upload không được vượt quá 5MB';
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error.message = message;
  }

  // Sequelize unique constraint error (VD: trùng email)
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = 'Dữ liệu đã tồn tại (Duplicate field value entered)';
    error.message = message;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error'
  });
};

module.exports = errorHandler;
