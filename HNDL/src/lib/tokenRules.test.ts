import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTokenStatus,
  verifyTokenForTransaction,
  validateTransferInput,
} from './tokenRules';
import type { TransactionTokenRecord } from '../types/qshield';

function makeToken(overrides?: Partial<TransactionTokenRecord>): TransactionTokenRecord {
  const created = 1_700_000_000_000;
  return {
    tokenId: 'TOK-1',
    displayToken: 'Q7K9-X2P4',
    tokenHashSha256: 'abc123',
    transactionId: 'TXN-2026-0001',
    createdAtMs: created,
    expiresAtMs: created + 60_000,
    validitySeconds: 60,
    status: 'ACTIVE',
    usedAtMs: null,
    binding: {
      transactionId: 'TXN-2026-0001',
      amountInr: 5000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
      expiresAtIso: new Date(created + 60_000).toISOString(),
      bindingDigestHex: 'digest',
    },
    isDemoCredential: true,
    ...overrides,
  };
}

test('token transitions to EXPIRED when server clock passes expiresAtMs', () => {
  const token = makeToken();
  assert.equal(evaluateTokenStatus(token, token.createdAtMs + 10_000), 'ACTIVE');
  assert.equal(evaluateTokenStatus(token, token.expiresAtMs), 'EXPIRED');
  assert.equal(evaluateTokenStatus(token, token.expiresAtMs + 5000), 'EXPIRED');
});

test('one-time token cannot be reused once consumed or invalidated', () => {
  const token = makeToken({ status: 'INVALIDATED', usedAtMs: 1_700_000_005_000 });
  const result = verifyTokenForTransaction(
    token,
    {
      transactionId: 'TXN-2026-0001',
      amountInr: 5000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
    },
    token.createdAtMs + 10_000,
  );
  assert.equal(result.allowed, false);
  assert.equal(result.code, 'ALREADY_USED');
});

test('expired token is rejected by server-side verification', () => {
  const token = makeToken();
  const result = verifyTokenForTransaction(
    token,
    {
      transactionId: 'TXN-2026-0001',
      amountInr: 5000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
    },
    token.expiresAtMs + 1,
  );
  assert.equal(result.allowed, false);
  assert.equal(result.code, 'EXPIRED');
  assert.equal(result.nextStatus, 'EXPIRED');
});

test('token bound to transaction cannot authorize a tampered amount or different transaction', () => {
  const token = makeToken();
  const tampered = verifyTokenForTransaction(
    token,
    {
      transactionId: 'TXN-2026-0001',
      amountInr: 25000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
    },
    token.createdAtMs + 1_000,
  );
  assert.equal(tampered.allowed, false);
  assert.equal(tampered.code, 'BINDING_MISMATCH');

  const wrongTxn = verifyTokenForTransaction(
    token,
    {
      transactionId: 'TXN-2026-0002',
      amountInr: 5000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
    },
    token.createdAtMs + 1_000,
  );
  assert.equal(wrongTxn.allowed, false);
  assert.equal(wrongTxn.code, 'TRANSACTION_MISMATCH');
});

test('transfer validation enforces balance and IFSC format', () => {
  assert.equal(
    validateTransferInput({
      amountInr: 5000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
      availableBalanceInr: 45000,
    }).valid,
    true,
  );

  assert.equal(
    validateTransferInput({
      amountInr: 50000,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0001042',
      availableBalanceInr: 45000,
    }).valid,
    false,
  );
});
