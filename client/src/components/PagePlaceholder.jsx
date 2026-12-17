// Trang tạm cho base. Ai làm trang nào thì thay nội dung file trang đó, không cần sửa App.jsx.
const PagePlaceholder = ({ title, owner, children }) => (
  <section className="rounded-xl border border-dashed border-line p-6">
    <h1 className="text-xl font-semibold">{title}</h1>
    <p className="mt-1 text-sm text-muted">Phụ trách: {owner}</p>
    {children}
  </section>
);

export default PagePlaceholder;
