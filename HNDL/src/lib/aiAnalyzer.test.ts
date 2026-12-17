import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDeterministicAiReport } from './aiAnalyzer';
import { assessAssetQuantumRisk, DEFAULT_RISK_WEIGHTS } from './riskEngine';
import type { CryptographicAsset } from '../types/qshield';

test('AI analyzer grounds recommendations strictly in recorded inventory and events', () => {
  const assets: CryptographicAsset[] = [
    {
      assetId: 'AST-10',
      organization: 'ABC National Bank',
      sector: 'Banking',
      systemName: 'Banking API',
      applicationName: 'Core Transfer API',
      algorithm: 'RSA-2048',
      algorithmCategory: 'Key Establishment',
      keySizeOrParams: '2048-bit',
      usagePurpose: 'Session key establishment',
      dataSensitivity: 'Restricted',
      confidentialityLifetimeYears: 15,
      hndlExposureLevel: 'High',
      systemCriticality: 'Mission-Critical',
      migrationComplexity: 'High',
      externalDependencies: true,
      owner: 'Security Ops',
      migrationStatus: 'Not Started',
      vulnerabilityClass: 'Quantum-Vulnerable (Shor)',
      sourceType: 'SAMPLE_SEED',
      updatedAtMs: 1_700_000_000_000,
    },
  ];
  const assessments = assets.map((a) => assessAssetQuantumRisk(a, DEFAULT_RISK_WEIGHTS));
  const report = buildDeterministicAiReport({
    assets,
    assessments,
    plans: [
      {
        planId: 'MIG-10',
        assetId: 'AST-10',
        systemName: 'Banking API',
        organization: 'ABC National Bank',
        existingAlgorithm: 'RSA-2048',
        algorithmCategory: 'Key Establishment',
        recommendedDirection: 'ML-KEM-768 (FIPS 203)',
        technicalNote: 'KEM replacement',
        priority: 'Critical',
        owner: 'Security Ops',
        plannedDate: '2027-03-31',
        status: 'Not Started',
        testingStatus: 'Not Tested',
        approvalStatus: 'Pending Approval',
        currentWorkflowStep: 1,
        updatedAtMs: 1_700_000_000_000,
      },
    ],
    events: [
      {
        id: 'EVT-1',
        timestampMs: 1_700_000_000_000,
        timeFormatted: '10:30:01',
        transactionId: 'TXN-2026-0001',
        category: 'ATTACKER',
        severity: 'rejected',
        message: 'Replay rejected',
      },
    ],
    captures: [],
  });

  assert.equal(report.anomalyCount, 1);
  assert.ok(report.findings.some((f) => f.title.includes('Banking API')));
  assert.ok(report.findings.some((f) => f.category === 'Event Anomaly'));
});
