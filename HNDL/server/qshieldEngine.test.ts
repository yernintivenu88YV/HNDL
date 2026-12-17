import test from 'node:test';
import assert from 'node:assert/strict';
import { QShieldEngine } from './qshieldEngine';

test('QShieldEngine executes real ML-KEM-768 + AES-256-GCM transfer and invalidates one-time token', () => {
  const engine = new QShieldEngine();
  const res = engine.initiateTransaction({
    amountInr: 5000,
    beneficiaryName: 'Arjun Kumar',
    beneficiaryAccount: 'XXXX XXXX 9134',
    ifsc: 'ABCN0002198',
    description: 'Rent payment',
    validitySeconds: 60,
    autoAuthorize: true,
  });

  assert.equal(res.ok, true);
  assert.equal(res.snapshot.account.balanceInr, 40000);
  assert.equal(res.snapshot.currentTransaction?.status, 'COMPLETED');
  assert.equal(res.snapshot.currentToken?.status, 'INVALIDATED');
  assert.equal(res.snapshot.currentSession?.status, 'KEY_MATERIAL_ERASED');
  assert.equal(res.snapshot.currentPqc?.mode, 'REAL_NODE_CRYPTO');
  assert.equal(res.snapshot.auditChainValid, true);
});

test('QShieldEngine rejects expired pending token and retains captured ciphertext', () => {
  const engine = new QShieldEngine();
  const initRes = engine.initiateTransaction({
    amountInr: 2500,
    beneficiaryName: 'Arjun Kumar',
    beneficiaryAccount: 'XXXX XXXX 9134',
    ifsc: 'ABCN0002198',
    description: 'Held transfer test',
    validitySeconds: 15,
    autoAuthorize: false,
  });

  assert.equal(initRes.ok, true);
  const expRes = engine.expireTokenEarlyForDemo();
  assert.equal(expRes.ok, true);
  assert.equal(expRes.snapshot.currentToken?.status, 'EXPIRED');

  const txnId = expRes.snapshot.currentTransaction!.transactionId;
  const authAfterExpiry = engine.authorizeTransaction(txnId);
  assert.equal(authAfterExpiry.ok, false);
  assert.equal(authAfterExpiry.snapshot.capturedTraffic[0].ciphertextStillRetained, true);
});

test('Scenario C transaction tampering (5000 -> 50000) is rejected by AES-256-GCM AAD verification', () => {
  const engine = new QShieldEngine();
  const tamper = engine.simulateTransactionTampering(5000, 50000);
  assert.equal(tamper.result.outcome, 'REJECTED');
  assert.equal(tamper.result.aesGcmTagVerified, false);
  assert.notEqual(tamper.result.originalBindingDigest, tamper.result.tamperedBindingDigest);
  assert.equal(tamper.snapshot.auditChainValid, true);
});

test('Inventory CRUD, RBAC enforcement, migration roadmap, and hash-chained audit logs work end-to-end', () => {
  const engine = new QShieldEngine();
  const initialCount = engine.getSnapshot().cryptographicAssets.length;

  // Auditor cannot add or delete assets
  const denied = engine.addCryptographicAsset(
    { systemName: 'Test Sys', applicationName: 'Test App', algorithm: 'RSA-2048' },
    'Auditor',
  );
  assert.equal(denied.ok, false);

  // Analyst can add asset
  const added = engine.addCryptographicAsset(
    {
      systemName: 'Treasury API',
      applicationName: 'FX Settlement',
      algorithm: 'RSA-2048',
      algorithmCategory: 'Key Establishment',
      dataSensitivity: 'Restricted',
      confidentialityLifetimeYears: 15,
      hndlExposureLevel: 'High',
    },
    'Security Analyst',
  );
  assert.equal(added.ok, true);
  assert.equal(added.snapshot.cryptographicAssets.length, initialCount + 1);
  assert.equal(added.snapshot.auditChainValid, true);

  // Admin can approve and verify migration
  const newAsset = added.snapshot.cryptographicAssets[0];
  const plan = added.snapshot.migrationPlans.find((p) => p.assetId === newAsset.assetId)!;
  const migrated = engine.updateMigrationPlan(
    plan.planId,
    { status: 'Verified', testingStatus: 'Passed', approvalStatus: 'Approved' },
    'Admin',
  );
  assert.equal(migrated.ok, true);
  const updatedAsset = migrated.snapshot.cryptographicAssets.find(
    (a) => a.assetId === newAsset.assetId,
  )!;
  assert.equal(updatedAsset.algorithm, 'ML-KEM-768');
  assert.equal(migrated.snapshot.auditChainValid, true);
});
