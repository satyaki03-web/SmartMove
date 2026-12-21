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
  highlighted?: boolean;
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
  highlighted = false,
  onChange,
}: CurrencyFieldProps) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 min-h-[22px]">
        <label
          htmlFor={id}
          className="block text-[13px] font-semibold text-[var(--text)]"
        >
          {label}
        </label>
        {rightHint && (
          <span className="rounded-full bg-[var(--pastel-lavender)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pastel-lavender-text)] tabular-nums whitespace-nowrap">
            {rightHint}
          </span>
        )}
      </div>

      <div
        className={`flex items-center h-11 rounded-[14px] overflow-hidden transition-colors duration-150 focus-within:ring-2 focus-within:ring-[var(--primary)]/20 ${
          error
            ? 'bg-[var(--pastel-blush-soft)] border border-[#FB7185]'
            : highlighted
              ? 'bg-[var(--pastel-butter-tint)] border border-[#FDE047] focus-within:border-[var(--primary)]'
              : 'bg-[var(--bg-surface)] border border-[var(--border)] focus-within:border-[var(--primary)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="pl-3.5 pr-1.5 text-[14px] font-medium text-[var(--text-muted)] select-none"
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
          className="w-full h-full pr-3.5 bg-transparent text-[15px] font-semibold text-[var(--text)] tabular-nums placeholder:font-normal placeholder:text-[var(--text-muted)]/60 focus:outline-none"
        />
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="rounded-[12px] bg-[var(--pastel-blush)] px-3 py-2 text-[12px] font-semibold text-[var(--pastel-blush-text)] flex items-center gap-1.5"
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
