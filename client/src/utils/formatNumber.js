// Định dạng số hiển thị trên giao diện

// 1250 -> "1,2k", 980 -> "980"
export const formatCount = (n = 0) => {
  if (n < 1000) return String(n);
  const value = (n / 1000).toFixed(1).replace('.0', '').replace('.', ',');
  return `${value}k`;
};

// 2500000 -> "2,5 triệu", 850000 -> "850.000 đ"
export const formatMoney = (n = 0) => {
  if (n >= 1_000_000) {
    const value = (n / 1_000_000).toFixed(1).replace('.0', '').replace('.', ',');
    return `${value} triệu`;
  }
  return `${new Intl.NumberFormat('vi-VN').format(n)} đ`;
};

// Date -> "11/2026"
export const formatMonthYear = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};
