module.exports = (text) => {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD') // Chuẩn hóa unicode
    .replace(/[\u0300-\u036f]/g, '') // Bỏ dấu
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/\s+/g, '-') // Thay khoảng trắng bằng dấu -
    .replace(/[^\w\-]+/g, '') // Bỏ các ký tự đặc biệt
    .replace(/\-\-+/g, '-') // Thay nhiều dấu - liên tiếp bằng 1 dấu -
    .replace(/^-+/, '') // Bỏ dấu - ở đầu
    .replace(/-+$/, ''); // Bỏ dấu - ở cuối
};
