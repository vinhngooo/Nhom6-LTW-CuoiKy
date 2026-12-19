import AppError from '../utils/AppError.js';

export const notFound = (req, res, next) => {
  next(new AppError(`Không tìm thấy ${req.method} ${req.originalUrl}`, 404));
};

// Middleware xử lý lỗi tập trung: mọi lỗi đều trả JSON { message, details? }
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let { statusCode = 500, message, details } = err;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Dữ liệu không hợp lệ';
    details = Object.values(err.errors).map(({ path, message: msg }) => ({ field: path, message: msg }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Giá trị không hợp lệ cho trường ${err.path}`;
  } else if (err.code === 11000) {
    // Trả details dạng mảng { field, message } như lỗi validate, để form hiện lỗi dưới đúng ô
    const fields = Object.keys(err.keyValue ?? {});
    statusCode = 409;
    message = fields.includes('email') ? 'Email đã được sử dụng' : 'Dữ liệu đã tồn tại';
    details = fields.map((field) => ({
      field,
      message: field === 'email' ? 'Email đã được sử dụng' : 'Giá trị này đã tồn tại',
    }));
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'Lỗi máy chủ' : message,
    ...(details && { details }),
  });
};
