import type {
  TokenBindingInfo,
  TokenLifecycleStatus,
  TokenValiditySeconds,
  TransactionTokenRecord,
} from '../types/qshield';

export const ALLOWED_TOKEN_VALIDITIES: ReadonlyArray<TokenValiditySeconds> = [
  15, 30, 60, 120,
];

export interface TokenVerificationResult {
  allowed: boolean;
  nextStatus: TokenLifecycleStatus;
  reason: string;
  code:
    | 'AUTHORIZED'
    | 'EXPIRED'
    | 'ALREADY_USED'
    | 'INVALIDATED'
    | 'BINDING_MISMATCH'
    | 'TRANSACTION_MISMATCH';
}

export function isValidTokenValidity(value: number): value is TokenValiditySeconds {
  return (ALLOWED_TOKEN_VALIDITIES as ReadonlyArray<number>).includes(value);
}

/**
 * Computes effective token status against authoritative clock time.
 * Expiration never deletes captured ciphertext; it only invalidates authorization.
 */
export function evaluateTokenStatus(
  token: Pick<TransactionTokenRecord, 'status' | 'expiresAtMs' | 'usedAtMs'>,
  nowMs: number,
): TokenLifecycleStatus {
  if (token.status === 'INVALIDATED' || token.usedAtMs !== null) {
    return 'INVALIDATED';
  }
  if (token.status === 'AUTHORIZED') {
    return 'AUTHORIZED';
  }
  if (token.status === 'EXPIRED' || nowMs >= token.expiresAtMs) {
    return 'EXPIRED';
  }
  if (token.status === 'GENERATED') {
    return 'ACTIVE';
  }
  return token.status;
}

/**
 * Verifies one-time atomic token authorization against server-side time and
 * strict transaction binding parameters.
 */
export function verifyTokenForTransaction(
  token: TransactionTokenRecord,
  request: {
    transactionId: string;
    amountInr: number;
    beneficiaryName: string;
    beneficiaryAccount: string;
    ifsc: string;
  },
  nowMs: number,
): TokenVerificationResult {
  if (token.transactionId !== request.transactionId) {
    return {
      allowed: false,
      nextStatus: evaluateTokenStatus(token, nowMs),
      reason: 'Token belongs to a different transaction and cannot authorize a new transaction.',
      code: 'TRANSACTION_MISMATCH',
    };
  }

  if (
    token.binding.amountInr !== request.amountInr ||
    token.binding.beneficiaryName !== request.beneficiaryName ||
    token.binding.beneficiaryAccount !== request.beneficiaryAccount ||
    token.binding.ifsc !== request.ifsc
  ) {
    return {
      allowed: false,
      nextStatus: 'INVALIDATED',
      reason: 'Transaction parameters do not match the bound token payload.',
      code: 'BINDING_MISMATCH',
    };
  }

  if (token.usedAtMs !== null || token.status === 'INVALIDATED' || token.status === 'AUTHORIZED') {
    return {
      allowed: false,
      nextStatus: 'INVALIDATED',
      reason: 'One-time authorization token has already been consumed and invalidated.',
      code: 'ALREADY_USED',
    };
  }

  if (nowMs >= token.expiresAtMs || token.status === 'EXPIRED') {
    return {
      allowed: false,
      nextStatus: 'EXPIRED',
      reason: `Token expired at ${new Date(token.expiresAtMs).toISOString()}. Server-side expiry check rejected authorization.`,
      code: 'EXPIRED',
    };
  }

  return {
    allowed: true,
    nextStatus: 'AUTHORIZED',
    reason: 'Token verified within server-side validity window and bound payload matched.',
    code: 'AUTHORIZED',
  };
}

/**
 * Validates banking transfer form inputs cleanly without silently substituting defaults.
 */
export function validateTransferInput(input: {
  amountInr: number;
  beneficiaryName: string;
  beneficiaryAccount: string;
  ifsc: string;
  availableBalanceInr: number;
}): { valid: boolean; error?: string } {
  if (!input.beneficiaryName.trim()) {
    return { valid: false, error: 'Beneficiary name is required.' };
  }
  if (!input.beneficiaryAccount.trim()) {
    return { valid: false, error: 'Beneficiary account number is required.' };
  }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(input.ifsc.trim())) {
    return { valid: false, error: 'Enter a valid 11-character IFSC code (e.g. ABCN0001042).' };
  }
  if (!Number.isFinite(input.amountInr) || input.amountInr <= 0) {
    return { valid: false, error: 'Transfer amount must be greater than ₹0.' };
  }
  if (input.amountInr > input.availableBalanceInr) {
    return {
      valid: false,
      error: `Insufficient balance. Available balance is ₹${input.availableBalanceInr.toLocaleString('en-IN')}.`,
    };
  }
  return { valid: true };
}

export function buildCanonicalBindingString(
  binding: Omit<TokenBindingInfo, 'bindingDigestHex'>,
): string {
  return [
    binding.transactionId,
    binding.amountInr.toFixed(2),
    binding.beneficiaryName.trim(),
    binding.beneficiaryAccount.trim(),
    binding.ifsc.trim().toUpperCase(),
    binding.expiresAtIso,
  ].join('|');
}
