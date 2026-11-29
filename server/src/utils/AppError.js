// Dùng để ném lỗi có mã trạng thái, VD: throw new AppError('Không có quyền', 403)
// Express 5 tự chuyển lỗi trong hàm async sang errorHandler, không cần try/catch.
export default class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
