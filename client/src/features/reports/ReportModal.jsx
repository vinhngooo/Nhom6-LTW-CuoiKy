import { useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import TextField from '../../components/common/TextField.jsx';
import Button from '../../components/common/Button.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import api from '../../services/api.js';

const QUICK_REASONS = [
  'Spam hoặc quảng cáo',
  'Nội dung không phù hợp / phản cảm',
  'Thông tin sai lệch về địa điểm',
  'Quấy rối hoặc ngôn từ thù ghét',
];

const ReportModal = ({ isOpen, onClose, postId, onSuccess }) => {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    setReason('');
    setError('');
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 5) {
      setError('Vui lòng nhập lý do báo cáo tối thiểu 5 ký tự.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await api.post('/reports', { postId, reason: trimmed });
      toast.success('Đã gửi báo cáo, cảm ơn bạn');
      onSuccess?.();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi báo cáo. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Báo cáo bài viết vi phạm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={handleClose} disabled={submitting}>
            Hủy
          </Button>
          <Button variant="primary" size="sm" loading={submitting} onClick={handleSubmit}>
            Gửi báo cáo
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setReason(item);
                setError('');
              }}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                reason === item
                  ? 'border-primary bg-tint text-tint-ink'
                  : 'border-line text-ink-soft hover:bg-subtle'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <TextField
          label="Lý do chi tiết"
          multiline
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError('');
          }}
          placeholder="Mô tả ngắn gọn lý do bài viết này vi phạm..."
          error={error}
        />
      </form>
    </Modal>
  );
};

export default ReportModal;