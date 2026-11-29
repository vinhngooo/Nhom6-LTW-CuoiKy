// Tạm thời: route chưa làm trả 501. Ai làm route nào thì xóa dòng dùng middleware này trong file route của mình.
const notImplemented = (owner) => (req, res) => {
  res.status(501).json({ message: `Chưa làm: ${req.method} ${req.originalUrl}`, owner });
};

export default notImplemented;
