import { useId } from 'react';

export const INPUT_CLASS =
  'block w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-[15px] text-gray-800 shadow-sm transition-colors duration-200 placeholder:text-gray-400 hover:border-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:bg-gray-100 aria-[invalid=true]:border-red-500';

/**
 * Label + control + error message, wired together for accessibility.
 * `as` may be 'input' | 'textarea' | 'select'. `trailing` is shown inside the
 * control's right edge (e.g. a show-password button).
 */
export function Field({ label, as = 'input', error, hint, required, className = '', children, id, trailing, ...props }) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const Control = as;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={fieldId} className="text-sm font-medium text-gray-700">
        {label}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <Control
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${INPUT_CLASS} ${as === 'textarea' ? 'min-h-[110px] resize-y' : ''} ${trailing ? 'pr-11' : ''}`}
          {...props}
        >
          {children}
        </Control>
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{trailing}</div>}
      </div>
      {hint && !error && (
        <p id={`${fieldId}-hint`} className="m-0 text-xs text-gray-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="m-0 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
