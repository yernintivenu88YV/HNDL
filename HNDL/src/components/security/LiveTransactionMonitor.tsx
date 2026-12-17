import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  CryptoSessionRecord,
  PqcProtectionTrace,
  TransactionRecord,
  TransactionTokenRecord,
} from '../../types/qshield';

interface LiveTransactionMonitorProps {
  transaction: TransactionRecord | null;
  token: TransactionTokenRecord | null;
  session: CryptoSessionRecord | null;
  pqc: PqcProtectionTrace | null;
}

function getStatusVisual(status: string) {
  switch (status) {
    case 'COMPLETED':
    case 'AUTHORIZED':
    case 'REAL_NODE_CRYPTO':
    case 'KEY_MATERIAL_ERASED':
      return {
        color: 'text-[#16A34A]',
        icon: CheckCircle2,
      };
    case 'ACTIVE':
    case 'PENDING_AUTH':
    case 'PROCESSING':
      return {
        color: 'text-[#2563EB]',
        icon: Clock,
      };
    case 'INVALIDATED':
      return {
        color: 'text-[#0D9488]',
        icon: ShieldCheck,
      };
    case 'EXPIRED':
      return {
        color: 'text-[#D97706]',
        icon: ShieldAlert,
      };
    case 'REJECTED':
      return {
        color: 'text-[#DC2626]',
        icon: XCircle,
      };
    default:
      return {
        color: 'text-[#64748B]',
        icon: Activity,
      };
  }
}

export const LiveTransactionMonitor: React.FC<LiveTransactionMonitorProps> = ({
  transaction,
  token,
  session,
  pqc,
}) => {
  const txnStatus = transaction?.status ?? 'STANDBY';
  const tokenStatus = token?.status ?? 'IDLE';
  const sessionStatus = session?.status ?? 'IDLE';
  const sessionLabel =
    sessionStatus === 'KEY_MATERIAL_ERASED'
      ? 'KEYS ERASED'
      : sessionStatus.replace(/_/g, ' ');
  const securityStatus =
    pqc?.mode === 'REAL_NODE_CRYPTO'
      ? 'ML-KEM + AES-GCM'
      : 'READY (ML-KEM-768)';

  const TxnIcon = getStatusVisual(txnStatus).icon;
  const TokIcon = getStatusVisual(tokenStatus).icon;
  const SesIcon = getStatusVisual(sessionStatus).icon;

  return (
    <section
      aria-label="Live Transaction Monitor"
      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5"
    >
      <div className="flex items-center justify-between gap-4 pb-2 border-b border-[#E2E8F0]">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            Live Transaction Monitor
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Synchronized telemetry from Rahul&apos;s banking client
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-[#172554] tabular-nums shrink-0">
          {transaction ? transaction.transactionId : 'TXN-STANDBY'}
        </span>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-[0.95fr_0.95fr_1.1fr_1.15fr] gap-3 pt-2.5">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#64748B]">Customer</div>
          <div className="mt-0.5 text-xs font-semibold text-[#172554] truncate">
            {transaction ? transaction.customerName : 'Rahul Kumar'}
          </div>
          <div className="text-[11px] font-mono text-[#64748B] tabular-nums">
            {transaction ? transaction.customerAccount : 'XXXX XXXX 4821'}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#64748B]">
            Beneficiary &amp; Amount
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[#172554] tabular-nums">
            {transaction
              ? `₹${transaction.amountInr.toLocaleString('en-IN')}`
              : '₹0.00'}
          </div>
          <div className="text-[11px] text-[#64748B] truncate">
            {transaction ? `To ${transaction.beneficiaryName}` : 'To Arjun Kumar'}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#64748B]">
            Transaction &amp; Token
          </div>
          <div
            className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold ${getStatusVisual(txnStatus).color}`}
          >
            <TxnIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{txnStatus.replace(/_/g, ' ')}</span>
          </div>
          <div
            className={`mt-0.5 flex items-center gap-1 text-[11px] font-medium ${getStatusVisual(tokenStatus).color}`}
          >
            <TokIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Token: {tokenStatus}</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#64748B]">
            Session &amp; Security
          </div>
          <div
            className={`mt-0.5 flex items-center gap-1 text-[11px] font-semibold ${getStatusVisual(sessionStatus).color}`}
          >
            <SesIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{sessionLabel}</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#0D9488] whitespace-nowrap">
            {securityStatus}
          </div>
        </div>
      </div>
    </section>
  );
};
