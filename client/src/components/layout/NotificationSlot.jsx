// Chỗ chừa sẵn cho TV5 hiển thị số thông báo chưa đọc cạnh mục "Thông báo".
// TV5 chỉ cần sửa file này, ví dụ:
//   const { data } = useFetch(user ? '/notifications/unread-count' : null);
//   return data?.count ? <span className="...">{data.count}</span> : null;
const NotificationSlot = () => null;

export default NotificationSlot;
