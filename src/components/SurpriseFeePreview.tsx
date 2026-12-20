import { SurpriseCharge } from '../data/constants';
import { evaluateReserveTone } from '../lib/calculations';
import { formatINR } from '../lib/formatters';
import { CloseIcon } from './Icons';

interface SurpriseFeePreviewProps {
  originalReserve: number;
  previewSurpriseTotal: number;
  previewReserve: number;
  hasDraftAmount: boolean;
  addedTotal: number;
  surpriseCharges: SurpriseCharge[];
  onRemoveCharge: (id: string) => void;
}

export function SurpriseFeePreview({
  originalReserve,
  previewSurpriseTotal,
  previewReserve,
  hasDraftAmount,
  addedTotal,
  surpriseCharges,
  onRemoveCharge,
}: SurpriseFeePreviewProps) {
  const tone = evaluateReserveTone(previewReserve);

  return (
    <div
      className="lg:col-span-5 surface-card p-4 sm:p-6 space-y-6 flex flex-col justify-between"
      aria-live="polite"
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-[12px] font-semibold text-[var(--accent-text)]">
            Live impact check
          </p>
          <h2 className="font-display text-[20px] font-semibold text-[var(--text)]">
            Week-1 Buffer Preview
          </h2>
        </div>

        <div className="space-y-2.5 text-[14px]">
          <div className="flex items-baseline gap-2">
            <span className="text-[var(--text-muted)] min-w-0">
              Original Week-1 reserve
            </span>
            <span
              aria-hidden="true"
              className="flex-1 border-b border-dotted border-[var(--border)] mx-1 mb-1 min-w-[12px]"
            />
            <span className="font-semibold text-[var(--text)] tabular-nums shrink-0">
              {formatINR(originalReserve)}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-[var(--text-muted)] min-w-0">
              Surprise fee impact {hasDraftAmount ? '(incl. draft)' : ''}
            </span>
            <span
              aria-hidden="true"
              className="flex-1 border-b border-dotted border-[var(--border)] mx-1 mb-1 min-w-[12px]"
            />
            <span className="font-semibold text-[var(--warning)] tabular-nums shrink-0">
              -{formatINR(previewSurpriseTotal)}
            </span>
          </div>

          <div className="border-t-2 border-[var(--border)] pt-3 flex items-baseline justify-between gap-4">
            <span className="font-semibold text-[var(--text)]">Projected reserve</span>
            <span
              className={`font-display text-[28px] leading-none font-semibold tabular-nums ${
                tone === 'shortfall'
                  ? 'text-[var(--warning)]'
                  : tone === 'healthy'
                    ? 'text-[var(--healthy)]'
                    : 'text-[var(--accent-text)]'
              }`}
            >
              {formatINR(previewReserve)}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-[var(--border)] pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-[14px] font-medium text-[var(--text-muted)]">
            Added surprise charges ({surpriseCharges.length})
          </h3>
          {addedTotal > 0 && (
            <span className="text-[14px] font-semibold text-[var(--warning)] tabular-nums">
              {formatINR(addedTotal)}
            </span>
          )}
        </div>

        {surpriseCharges.length === 0 ? (
          <p className="rounded-[8px] bg-[var(--bg-page)] border border-dashed border-[var(--border)] p-4 text-[12px] text-[var(--text-muted)] text-center">
            No surprise fees logged yet. Pick a preset or enter a charge on the left.
          </p>
        ) : (
          <ul className="space-y-2">
            {surpriseCharges.map((item) => (
              <li
                key={item.id}
                className="rounded-[8px] bg-[var(--bg-page)] border border-[var(--border)] px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[var(--text)] truncate">
                    {item.label}
                  </p>
                  <p className="text-[12px] text-[var(--text-muted)]">
                    {item.refundability}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[14px] font-semibold text-[var(--warning)] tabular-nums">
                    {formatINR(item.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveCharge(item.id)}
                    aria-label={`Remove ${item.label}`}
                    className="min-h-[44px] min-w-[44px] -mr-2 rounded-[8px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--warning)] hover:bg-[var(--bg-surface)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
