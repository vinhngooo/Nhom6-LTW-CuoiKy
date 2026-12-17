// Chân trang, nội dung như dòng cuối cột phải trong Figma
const Footer = ({ className = '' }) => (
  <footer className={`text-xs font-medium leading-relaxed text-muted ${className}`}>
    <p>Giới thiệu · Điều khoản · Quyền riêng tư</p>
    <p>© {new Date().getFullYear()} Noma — Nhóm 6</p>
  </footer>
);

export default Footer;
