import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  XCircle,
} from 'lucide-react';
import type {
  SecurityEventRecord,
  SecurityEventSeverity,
} from '../../types/qshield';

interface LiveEventMonitorProps {
  events: SecurityEventRecord[];
}

function getSeverityMeta(severity: SecurityEventSeverity) {
  switch (severity) {
    case 'success':
      return {
        text: 'text-[#16A34A]',
        label: 'SUCCESS',
        Icon: CheckCircle2,
      };
    case 'warning':
      return {
        text: 'text-[#D97706]',
        label: 'WARNING',
        Icon: AlertTriangle,
      };
    case 'rejected':
    case 'failed':
      return {
        text: 'text-[#DC2626]',
        label: severity === 'rejected' ? 'REJECTED' : 'FAILED',
        Icon: XCircle,
      };
    case 'expired':
      return {
        text: 'text-[#D97706]',
        label: 'EXPIRED',
        Icon: Clock,
      };
    default:
      return {
        text: 'text-[#2563EB]',
        label: 'INFO',
        Icon: Info,
      };
  }
}

export const LiveEventMonitor: React.FC<LiveEventMonitorProps> = ({
  events,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'ALERTS'>('ALL');

  const visibleEvents =
    filter === 'ALL'
      ? events
      : events.filter(
          (e) =>
            e.severity === 'warning' ||
            e.severity === 'rejected' ||
            e.severity === 'expired' ||
            e.severity === 'failed',
        );

  return (
    <section
      aria-label="Live Security Event Monitor"
      className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col h-full min-h-[260px]"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0] shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            Live Security Event Monitor
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Real workflow audit stream
          </p>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`px-2 py-1 text-[11px] font-medium rounded-md cursor-pointer whitespace-nowrap ${
              filter === 'ALL'
                ? 'bg-white text-[#172554] shadow-xs'
                : 'text-[#64748B]'
            }`}
          >
            All ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('ALERTS')}
            className={`px-2 py-1 text-[11px] font-medium rounded-md cursor-pointer whitespace-nowrap ${
              filter === 'ALERTS'
                ? 'bg-white text-[#DC2626] shadow-xs'
                : 'text-[#64748B]'
            }`}
          >
            Alerts
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex-1 overflow-y-auto space-y-2 pr-1 qshield-scroll">
        {visibleEvents.length === 0 ? (
          <div className="text-xs text-[#64748B] py-6 text-center">
            No matching security events recorded yet.
          </div>
        ) : (
          visibleEvents.map((evt) => {
            const meta = getSeverityMeta(evt.severity);
            const Icon = meta.Icon;
            return (
              <div
                key={evt.id}
                className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    {evt.timeFormatted} · {evt.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold ${meta.text}`}
                  >
                    <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {meta.label}
                  </span>
                </div>
                <div className="text-[#172554] leading-snug">{evt.message}</div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
