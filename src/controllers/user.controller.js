const prisma = require('../config/prisma');

// Lấy thông tin user hiện tại đang đăng nhập
exports.getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.status(200).json({
      success: true,
      message: 'Thành công',
      data: user
    });
  } catch (error) {
    next(error);
  }
};
