import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  History,
  Landmark,
  Lock,
  QrCode,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import type {
  BankAccountProfile,
  CryptoSessionRecord,
  PqcProtectionTrace,
  TokenValiditySeconds,
  TransactionRecord,
  TransactionTokenRecord,
} from '../../types/qshield';

interface MobileBankingPhoneProps {
  account: BankAccountProfile;
  currentTransaction: TransactionRecord | null;
  currentToken: TransactionTokenRecord | null;
  currentSession: CryptoSessionRecord | null;
  currentPqc: PqcProtectionTrace | null;
  transactions: TransactionRecord[];
  validitySeconds: TokenValiditySeconds;
  nowMs: number;
  submitting: boolean;
  serverError: string | null;
  onClearError: () => void;
  onSubmitTransfer: (payload: {
    amountInr: number;
    beneficiaryName: string;
    beneficiaryAccount: string;
    ifsc: string;
    description: string;
    autoAuthorize: boolean;
  }) => Promise<boolean>;
  onAuthorizePending: (transactionId: string, token?: string) => Promise<boolean>;
}

type PhoneTab = 'send' | 'receive' | 'history';

export const MobileBankingPhone: React.FC<MobileBankingPhoneProps> = ({
  account,
  currentTransaction,
  currentToken,
  currentSession,
  currentPqc,
  transactions,
  validitySeconds,
  nowMs,
  submitting,
  serverError,
  onClearError,
  onSubmitTransfer,
  onAuthorizePending,
}) => {
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('send');
  const [beneficiaryName, setBeneficiaryName] = useState(
    account.defaultBeneficiary.name,
  );
  const [beneficiaryAccount, setBeneficiaryAccount] = useState(
    account.defaultBeneficiary.accountMasked,
  );
  const [ifsc, setIfsc] = useState(account.defaultBeneficiary.ifsc);
  const [amountInput, setAmountInput] = useState('5000');
  const [description, setDescription] = useState('Monthly Apartment Rent');
  const [holdForExpiryTest, setHoldForExpiryTest] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const isPendingCurrent =
    currentTransaction?.status === 'PENDING_AUTH' ||
    (currentTransaction?.status === 'EXPIRED' && showReceipt);

  const remainingSec =
    currentToken &&
    (currentToken.status === 'ACTIVE' || currentToken.status === 'GENERATED')
      ? Math.max(0, Math.ceil((currentToken.expiresAtMs - nowMs) / 1000))
      : 0;

  async function handleConfirmTransfer(e: React.FormEvent) {
    e.preventDefault();
    onClearError();
    const numericAmount = Number(amountInput);
    const ok = await onSubmitTransfer({
      amountInr: numericAmount,
      beneficiaryName,
      beneficiaryAccount,
      ifsc,
      description,
      autoAuthorize: !holdForExpiryTest,
    });
    if (ok) {
      setShowReceipt(true);
    }
  }

  function handleStartNewTransfer() {
    onClearError();
    setShowReceipt(false);
    setPhoneTab('send');
  }

  return (
    <div className="flex flex-col items-center justify-center h-full w-full py-1">
      {/* Smartphone Hardware Frame */}
      <div
        aria-label="Rahul's Mobile Banking Simulator"
        className="w-full max-w-[360px] h-full max-h-[790px] bg-[#0F172A] rounded-[34px] p-2.5 shadow-[0_20px_50px_-15px_rgba(23,37,84,0.28)] border border-[#334155] flex flex-col"
      >
        {/* Inner Phone Screen */}
        <div className="flex-1 bg-[#F8FAFC] rounded-[26px] overflow-hidden flex flex-col border border-[#1E293B]/10">
          {/* Phone Status Bar + Dynamic Notch */}
          <div className="bg-[#172554] text-white px-5 pt-2.5 pb-3 shrink-0">
            <div className="flex items-center justify-between text-[10px] font-medium opacity-90 mb-2">
              <span className="font-mono tabular-nums">9:41</span>
              <div className="w-16 h-3.5 rounded-full bg-[#0F172A]" aria-hidden="true" />
              <span className="font-mono">5G · 96%</span>
            </div>

            {/* Bank Brand & Rahul Profile */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold tracking-tight truncate">
                    {account.bankName}
                  </div>
                  <div className="text-[10px] text-[#BFDBFE] truncate">
                    {account.name} · {account.accountMasked}
                  </div>
                </div>
              </div>
              <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </div>
            </div>

            {/* Available Balance Box */}
            <div className="mt-3 p-3 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] text-[#BFDBFE]">Available Balance</div>
                <div
                  data-testid="phone-balance"
                  className="font-display text-xl font-bold tracking-tight tabular-nums"
                >
                  ₹{account.balanceInr.toLocaleString('en-IN')}.00
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-[#93C5FD]">Q-SHIELD Active</div>
                <div className="font-mono text-[10px] text-white">ML-KEM-768</div>
              </div>
            </div>
          </div>

          {/* Phone Quick Action Navigation */}
          <div className="grid grid-cols-3 gap-1 p-1.5 bg-white border-b border-[#E2E8F0] shrink-0">
            <button
              type="button"
              onClick={() => {
                setPhoneTab('send');
                setShowReceipt(false);
              }}
              className={`flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                phoneTab === 'send'
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              Send Money
            </button>
            <button
              type="button"
              onClick={() => setPhoneTab('receive')}
              className={`flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                phoneTab === 'receive'
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Receive
            </button>
            <button
              type="button"
              onClick={() => setPhoneTab('history')}
              className={`flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                phoneTab === 'history'
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              History
            </button>
          </div>

          {/* Phone Body Content */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 qshield-scroll">
            {phoneTab === 'send' && (
              <>
                {showReceipt && currentTransaction && !isPendingCurrent && currentTransaction.status === 'COMPLETED' ? (
                  /* Transaction Result Screen (Section 8) */
                  <div
                    data-testid="phone-txn-receipt"
                    className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-3"
                  >
                    <div className="flex flex-col items-center text-center pt-1">
                      <div className="w-10 h-10 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="mt-2 font-display text-sm font-bold text-[#172554]">
                        TRANSACTION SUCCESSFUL
                      </h3>
                      <div className="mt-0.5 font-display text-xl font-bold text-[#16A34A] tabular-nums">
                        ₹{currentTransaction.amountInr.toLocaleString('en-IN')}.00
                      </div>
                      <p className="text-[11px] text-[#64748B]">
                        Paid to {currentTransaction.beneficiaryName}
                      </p>
                    </div>

                    <div className="border-t border-[#E2E8F0] pt-2.5 space-y-1.5 text-[11px]">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Reference</span>
                        <span className="font-mono font-medium text-[#172554] tabular-nums">
                          {currentTransaction.referenceNumber}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Transaction ID</span>
                        <span className="font-mono font-medium text-[#172554] tabular-nums">
                          {currentTransaction.transactionId}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Token Status</span>
                        <span className="font-mono font-semibold text-[#0D9488]">
                          USED / {currentToken?.status ?? 'INVALIDATED'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Session Status</span>
                        <span className="font-mono font-semibold text-[#172554]">
                          {currentSession?.ephemeralKeysErased ? 'CLOSED (KEYS ERASED)' : 'CLOSED'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">Encryption</span>
                        <span className="font-mono font-semibold text-[#16A34A]">
                          VERIFIED (AES-256-GCM)
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#64748B]">PQC Status</span>
                        <span className="font-mono font-semibold text-[#2563EB]">
                          {currentPqc?.mode === 'REAL_NODE_CRYPTO'
                            ? 'ACTIVE (ML-KEM-768)'
                            : 'DEMO SIMULATION'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartNewTransfer}
                      className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
                    >
                      New Transfer
                    </button>
                  </div>
                ) : showReceipt && currentTransaction && (currentTransaction.status === 'PENDING_AUTH' || currentTransaction.status === 'EXPIRED' || currentTransaction.status === 'REJECTED') ? (
                  /* Pending One-Time Token Authorization View */
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#172554]">
                        {currentTransaction.status === 'PENDING_AUTH'
                          ? 'Authorize Bound Transfer'
                          : `Transfer ${currentTransaction.status}`}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        {currentTransaction.transactionId}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] space-y-1">
                      <div className="text-[11px] text-[#64748B]">
                        Demo Authorization Token (Expires in {remainingSec}s)
                      </div>
                      <div className="font-mono text-base font-bold tracking-wider text-[#172554] tabular-nums">
                        {currentToken?.displayToken}
                      </div>
                      <div className="text-[11px] text-[#172554]">
                        ₹{currentTransaction.amountInr.toLocaleString('en-IN')} →{' '}
                        {currentTransaction.beneficiaryName}
                      </div>
                    </div>

                    {serverError && (
                      <div className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#DC2626] flex items-start gap-1.5">
                        <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{serverError}</span>
                      </div>
                    )}

                    {currentTransaction.status === 'EXPIRED' && !serverError && (
                      <div className="p-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#B45309] flex items-start gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Token expired on server. Submitting now will demonstrate backend expiration rejection.
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          onAuthorizePending(
                            currentTransaction.transactionId,
                            currentToken?.displayToken,
                          )
                        }
                        className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
                      >
                        {submitting
                          ? 'Verifying Token…'
                          : 'Authorize & Complete Transfer'}
                      </button>
                      <button
                        type="button"
                        onClick={handleStartNewTransfer}
                        className="w-full py-2 px-4 text-xs font-medium text-[#64748B] hover:text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl transition-colors cursor-pointer"
                      >
                        Initiate Another Transfer
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Transfer Form */
                  <form onSubmit={handleConfirmTransfer} className="space-y-2.5">
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2.5">
                      <div>
                        <label
                          htmlFor="beneficiary-name"
                          className="block text-[11px] font-medium text-[#64748B]"
                        >
                          Beneficiary Name
                        </label>
                        <input
                          id="beneficiary-name"
                          type="text"
                          value={beneficiaryName}
                          onChange={(e) => setBeneficiaryName(e.target.value)}
                          className="mt-0.5 w-full px-2.5 py-1.5 text-xs font-medium text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="beneficiary-account"
                            className="block text-[11px] font-medium text-[#64748B]"
                          >
                            Account Number
                          </label>
                          <input
                            id="beneficiary-account"
                            type="text"
                            value={beneficiaryAccount}
                            onChange={(e) => setBeneficiaryAccount(e.target.value)}
                            className="mt-0.5 w-full px-2 py-1.5 text-[11px] font-mono text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="beneficiary-ifsc"
                            className="block text-[11px] font-medium text-[#64748B]"
                          >
                            IFSC (Demo)
                          </label>
                          <input
                            id="beneficiary-ifsc"
                            type="text"
                            value={ifsc}
                            onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                            className="mt-0.5 w-full px-2 py-1.5 text-[11px] font-mono text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="transfer-amount"
                          className="block text-[11px] font-medium text-[#64748B]"
                        >
                          Amount (INR)
                        </label>
                        <div className="mt-0.5 relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#64748B]">
                            ₹
                          </span>
                          <input
                            id="transfer-amount"
                            type="number"
                            min="1"
                            step="1"
                            value={amountInput}
                            onChange={(e) => setAmountInput(e.target.value)}
                            className="w-full pl-6 pr-2.5 py-1.5 text-sm font-semibold font-mono text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg tabular-nums focus:outline-none focus:border-[#2563EB]"
                          />
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          {[1000, 5000, 10000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setAmountInput(String(preset))}
                              className="px-2 py-0.5 text-[10px] font-mono font-medium text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md cursor-pointer tabular-nums"
                            >
                              ₹{preset.toLocaleString('en-IN')}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="transfer-description"
                          className="block text-[11px] font-medium text-[#64748B]"
                        >
                          Description
                        </label>
                        <input
                          id="transfer-description"
                          type="text"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="mt-0.5 w-full px-2.5 py-1.5 text-xs text-[#172554] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>

                      <label className="flex items-start gap-2 pt-1 cursor-pointer text-[11px] text-[#64748B]">
                        <input
                          type="checkbox"
                          checked={holdForExpiryTest}
                          onChange={(e) => setHoldForExpiryTest(e.target.checked)}
                          className="mt-0.5 rounded border-[#CBD5E1] text-[#2563EB]"
                        />
                        <span>
                          Hold token active ({validitySeconds}s) before settlement to test expiry &amp; countdown
                        </span>
                      </label>
                    </div>

                    {serverError && (
                      <div className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[11px] text-[#DC2626]">
                        {serverError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      {submitting ? 'Encrypting with ML-KEM-768…' : 'Confirm Transfer'}
                    </button>
                  </form>
                )}

                {/* Compact Recent Transactions Preview */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#172554]">
                      Recent Transactions
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoneTab('history')}
                      className="text-[#2563EB] font-medium hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {transactions.slice(0, 3).map((txn) => (
                      <div
                        key={txn.transactionId}
                        className="flex items-center justify-between gap-2 text-[11px] py-1 border-t border-[#F1F5F9] first:border-t-0"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#172554] truncate">
                            {txn.beneficiaryName}
                          </div>
                          <div className="text-[10px] font-mono text-[#64748B]">
                            {txn.transactionId} · {txn.status}
                          </div>
                        </div>
                        <span className="font-mono font-semibold text-[#172554] tabular-nums shrink-0">
                          -₹{txn.amountInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {phoneTab === 'receive' && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                  <QrCode className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#172554]">
                    Receive Money — {account.name}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    ABC National Bank Quantum-Verified Account
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-left space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Account</span>
                    <span className="font-mono font-medium text-[#172554]">
                      {account.accountMasked}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">IFSC</span>
                    <span className="font-mono font-medium text-[#172554]">
                      {account.ifsc}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Demo UPI</span>
                    <span className="font-mono font-medium text-[#2563EB]">
                      rahul.kumar@abcn
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#0D9488]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inbound settlement protected via ML-KEM-768</span>
                </div>
              </div>
            )}

            {phoneTab === 'history' && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#E2E8F0]">
                  <span className="text-xs font-semibold text-[#172554]">
                    Transaction Ledger ({transactions.length})
                  </span>
                  <Building2 className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  {transactions.map((txn) => (
                    <div
                      key={txn.transactionId}
                      className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#172554] truncate">
                          {txn.beneficiaryName}
                        </span>
                        <span className="font-mono font-semibold text-[#172554] tabular-nums">
                          ₹{txn.amountInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#64748B]">
                        <span className="font-mono">{txn.transactionId}</span>
                        <span
                          className={`font-semibold ${
                            txn.status === 'COMPLETED'
                              ? 'text-[#16A34A]'
                              : txn.status === 'EXPIRED'
                                ? 'text-[#D97706]'
                                : txn.status === 'REJECTED'
                                  ? 'text-[#DC2626]'
                                  : 'text-[#2563EB]'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#64748B] truncate">
                        {txn.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Phone Home Indicator */}
          <div className="py-2 bg-white border-t border-[#E2E8F0] flex justify-center shrink-0">
            <div className="w-24 h-1 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
};
