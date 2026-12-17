import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assessAssetQuantumRisk,
  classifyAlgorithmVulnerability,
  DEFAULT_RISK_WEIGHTS,
  getRecommendedPqcDirection,
} from './riskEngine';
import type { CryptographicAsset } from '../types/qshield';

function makeAsset(overrides?: Partial<CryptographicAsset>): CryptographicAsset {
  return {
    assetId: 'AST-001',
    organization: 'ABC National Bank',
    sector: 'Banking',
    systemName: 'Banking API',
    applicationName: 'Core Payments Gateway',
    algorithm: 'RSA-2048',
    algorithmCategory: 'Key Establishment',
    keySizeOrParams: '2048-bit',
    usagePurpose: 'TLS / Key establishment',
    dataSensitivity: 'Restricted',
    confidentialityLifetimeYears: 15,
    hndlExposureLevel: 'High',
    systemCriticality: 'Mission-Critical',
    migrationComplexity: 'High',
    externalDependencies: true,
    owner: 'Priya Sharma',
    migrationStatus: 'Assessment',
    vulnerabilityClass: 'Quantum-Vulnerable (Shor)',
    sourceType: 'SAMPLE_SEED',
    updatedAtMs: 1_700_000_000_000,
    ...overrides,
  };
}

test('RSA-2048 banking key establishment with high HNDL exposure scores Critical risk deterministically', () => {
  const rsaAsset = makeAsset();
  const assessment = assessAssetQuantumRisk(rsaAsset, DEFAULT_RISK_WEIGHTS);
  assert.ok(assessment.score >= 80);
  assert.equal(assessment.riskBand, 'Critical');
  assert.equal(assessment.isProjectDefinedScore, true);
  assert.equal(assessment.factors.length, 6);
});

test('AES-256-GCM symmetric protection scores lower than RSA-2048 and recommends retention', () => {
  const aesAsset = makeAsset({
    assetId: 'AST-002',
    systemName: 'Customer Database',
    algorithm: 'AES-256-GCM',
    algorithmCategory: 'Symmetric Encryption',
    keySizeOrParams: '256-bit',
    hndlExposureLevel: 'Low',
    migrationComplexity: 'Low',
    externalDependencies: false,
    vulnerabilityClass: classifyAlgorithmVulnerability('AES-256-GCM', '256-bit'),
  });
  const assessment = assessAssetQuantumRisk(aesAsset, DEFAULT_RISK_WEIGHTS);
  assert.ok(assessment.score < 60);
  const rec = getRecommendedPqcDirection(
    aesAsset.algorithm,
    aesAsset.algorithmCategory,
    aesAsset.vulnerabilityClass,
  );
  assert.ok(rec.direction.includes('Retain AES-256-GCM'));
});

test('ML-KEM is mapped only to Key Establishment and ML-DSA to Digital Signatures', () => {
  const kemRec = getRecommendedPqcDirection(
    'ECDH P-256',
    'Key Establishment',
    'Quantum-Vulnerable (Shor)',
  );
  const dsaRec = getRecommendedPqcDirection(
    'RSA-2048',
    'Digital Signature',
    'Quantum-Vulnerable (Shor)',
  );
  assert.ok(kemRec.direction.includes('ML-KEM-768'));
  assert.ok(dsaRec.direction.includes('ML-DSA-65'));
});
