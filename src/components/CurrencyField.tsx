import { MAX_CURRENCY_INPUT } from '../data/constants';
import { WarningIcon } from './Icons';

interface CurrencyFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  helperText?: string;
  error?: string;
  rightHint?: string;
  onChange: (value: string) => void;
}

export function CurrencyField({
  id,
  label,
  value,
  placeholder,
  helperText,
  error,
  rightHint,
  onChange,
}: CurrencyFieldProps) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[14px] font-medium text-[var(--text-muted)]"
        >
          {label}
        </label>
        {rightHint && (
          <span className="text-[12px] font-semibold text-[var(--accent-text)] tabular-nums whitespace-nowrap">
            {rightHint}
          </span>
        )}
      </div>

      <div
        className={`flex items-stretch h-12 rounded-[8px] bg-[var(--bg-surface)] overflow-hidden transition-colors duration-150 focus-within:ring-2 focus-within:ring-[var(--primary)] ${
          error
            ? 'border border-[var(--warning)]'
            : 'border border-[var(--border)] focus-within:border-[var(--primary)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="flex items-center justify-center px-3.5 bg-[var(--bg-page)] border-r border-[var(--border)] text-[14px] font-semibold text-[var(--text-muted)] select-none"
        >
          ₹
        </span>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_CURRENCY_INPUT}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="w-full h-full px-3.5 bg-transparent text-[16px] text-[var(--text)] tabular-nums placeholder:text-[var(--text-muted)]/60 focus:outline-none"
        />
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="rounded-[8px] bg-[var(--warning-bg)] border border-[var(--warning)]/30 px-3 py-2 text-[12px] font-medium text-[var(--warning-text-on-bg)] flex items-center gap-1.5"
        >
          <WarningIcon className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[12px] text-[var(--text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
