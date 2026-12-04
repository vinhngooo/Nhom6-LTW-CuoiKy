import { useId } from 'react';

/**
 * Ô nhập có nhãn và dòng báo lỗi.
 *   <TextField label="Email" type="email" value={email} onChange={...} error={errors.email} />
 *   <TextField label="Nội dung" multiline rows={6} ... />
 * Các prop còn lại (name, placeholder, required, ref...) được chuyển thẳng xuống <input>/<textarea>.
 */
const TextField = ({ label, error, multiline = false, rows = 4, id, className = '', ...props }) => {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;

  // Ô một dòng bo tròn hẳn như ô tìm kiếm trong Figma, ô nhiều dòng bo 18px như các thẻ
  const fieldClass = `w-full border bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-offset-0 disabled:opacity-60 ${
    multiline ? 'resize-y rounded-[18px]' : 'rounded-full'
  } ${error ? 'border-red-600 focus:outline-red-600' : 'border-line focus:outline-desert-500'}`;

  const fieldProps = {
    id: fieldId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    className: fieldClass,
    ...props,
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      {multiline ? <textarea rows={rows} {...fieldProps} /> : <input {...fieldProps} />}
      {error && (
        <p id={errorId} className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default TextField;
