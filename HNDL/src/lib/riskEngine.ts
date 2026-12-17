import type {
  AlgorithmCategory,
  CryptographicAsset,
  QuantumRiskAssessment,
  QuantumVulnerabilityClass,
  RiskBand,
  RiskFactorContribution,
  RiskWeightConfig,
} from '../types/qshield';

export const DEFAULT_RISK_WEIGHTS: RiskWeightConfig = {
  algorithmVulnerability: 35,
  dataSensitivity: 20,
  confidentialityLifetime: 15,
  hndlExposure: 15,
  systemCriticality: 10,
  complexityAndDependency: 5,
};

export function classifyAlgorithmVulnerability(
  algorithm: string,
  keySizeOrParams: string,
): QuantumVulnerabilityClass {
  const norm = `${algorithm} ${keySizeOrParams}`.toUpperCase();
  if (
    norm.includes('ML-KEM') ||
    norm.includes('ML-DSA') ||
    norm.includes('SLH-DSA') ||
    norm.includes('KYBER') ||
    norm.includes('DILITHIUM')
  ) {
    return 'Post-Quantum Algorithm (NIST Standardized)';
  }
  if (
    norm.includes('RSA') ||
    norm.includes('ECDH') ||
    norm.includes('ECDSA') ||
    norm.includes('ECC') ||
    norm.includes('DSA') ||
    norm.includes('DH') ||
    norm.includes('X25519') ||
    norm.includes('ED25519')
  ) {
    return 'Quantum-Vulnerable (Shor)';
  }
  if (norm.includes('AES-256') || norm.includes('CHACHA20') || norm.includes('SHA-256') || norm.includes('SHA-384') || norm.includes('SHA-512')) {
    return 'Symmetric Protection (Grover-Resistant at 256-bit)';
  }
  return 'Symmetric Weakened (Needs 256-bit Upgrade)';
}

export function getRecommendedPqcDirection(
  algorithm: string,
  category: AlgorithmCategory,
  vulnerability: QuantumVulnerabilityClass,
): { direction: string; technicalNote: string } {
  if (vulnerability === 'Post-Quantum Algorithm (NIST Standardized)') {
    return {
      direction: `Retain ${algorithm} (Monitor NIST updates)`,
      technicalNote:
        'Algorithm is already aligned with NIST post-quantum standards; maintain crypto-agility readiness.',
    };
  }
  if (category === 'Key Establishment') {
    return {
      direction: 'ML-KEM-768 (FIPS 203)',
      technicalNote:
        'ML-KEM is a post-quantum Key Encapsulation Mechanism (KEM) for shared-secret establishment, replacing RSA/ECDH key exchange.',
    };
  }
  if (category === 'Digital Signature') {
    return {
      direction: 'ML-DSA-65 (FIPS 204)',
      technicalNote:
        'ML-DSA is a post-quantum digital signature standard for authentication and integrity, replacing RSA/ECDSA signatures.',
    };
  }
  if (vulnerability === 'Symmetric Protection (Grover-Resistant at 256-bit)') {
    return {
      direction: 'Retain AES-256-GCM and review implementation',
      technicalNote:
        'AES-256-GCM remains a symmetric authenticated encryption option; Grover’s algorithm halves effective search space to ~128-bit security.',
    };
  }
  return {
    direction: 'Upgrade to AES-256-GCM',
    technicalNote:
      '128-bit symmetric keys have reduced margin under Grover’s algorithm; upgrade to 256-bit authenticated encryption.',
  };
}

export function scoreToRiskBand(score: number): RiskBand {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 30) return 'Medium';
  return 'Low';
}

export function normalizeWeights(weights: RiskWeightConfig): RiskWeightConfig {
  const sum =
    weights.algorithmVulnerability +
    weights.dataSensitivity +
    weights.confidentialityLifetime +
    weights.hndlExposure +
    weights.systemCriticality +
    weights.complexityAndDependency;
  if (sum <= 0) return DEFAULT_RISK_WEIGHTS;
  const scale = 100 / sum;
  return {
    algorithmVulnerability: Math.round(weights.algorithmVulnerability * scale),
    dataSensitivity: Math.round(weights.dataSensitivity * scale),
    confidentialityLifetime: Math.round(weights.confidentialityLifetime * scale),
    hndlExposure: Math.round(weights.hndlExposure * scale),
    systemCriticality: Math.round(weights.systemCriticality * scale),
    complexityAndDependency: Math.round(weights.complexityAndDependency * scale),
  };
}

export function assessAssetQuantumRisk(
  asset: CryptographicAsset,
  weights: RiskWeightConfig = DEFAULT_RISK_WEIGHTS,
  nowMs = Date.now(),
): QuantumRiskAssessment {
  const w = normalizeWeights(weights);

  // 1. Algorithm vulnerability ratio [0..1]
  let vulnRatio = 0.25;
  if (asset.vulnerabilityClass === 'Quantum-Vulnerable (Shor)') {
    vulnRatio = asset.algorithmCategory === 'Key Establishment' ? 1.0 : 0.9;
  } else if (asset.vulnerabilityClass === 'Symmetric Weakened (Needs 256-bit Upgrade)') {
    vulnRatio = 0.65;
  } else if (asset.vulnerabilityClass === 'Symmetric Protection (Grover-Resistant at 256-bit)') {
    vulnRatio = 0.2;
  } else {
    vulnRatio = 0.05;
  }

  // 2. Data sensitivity ratio [0..1]
  const sensitivityMap: Record<CryptographicAsset['dataSensitivity'], number> = {
    Public: 0.1,
    Internal: 0.35,
    Confidential: 0.75,
    Restricted: 1.0,
  };
  const sensRatio = sensitivityMap[asset.dataSensitivity];

  // 3. Required confidentiality lifetime ratio [0..1] (capped at 15+ years)
  const lifetimeRatio = Math.min(1, Math.max(0.1, asset.confidentialityLifetimeYears / 15));

  // 4. HNDL exposure ratio [0..1]
  const hndlMap: Record<CryptographicAsset['hndlExposureLevel'], number> = {
    Low: 0.2,
    Medium: 0.6,
    High: 1.0,
  };
  const hndlRatio = hndlMap[asset.hndlExposureLevel];

  // 5. System criticality ratio [0..1]
  const critMap: Record<CryptographicAsset['systemCriticality'], number> = {
    Standard: 0.3,
    Important: 0.65,
    'Mission-Critical': 1.0,
  };
  const critRatio = critMap[asset.systemCriticality];

  // 6. Migration complexity & external dependency ratio [0..1]
  const compMap: Record<CryptographicAsset['migrationComplexity'], number> = {
    Low: 0.25,
    Medium: 0.6,
    High: 0.9,
  };
  const compRatio = Math.min(
    1,
    compMap[asset.migrationComplexity] + (asset.externalDependencies ? 0.15 : 0),
  );

  // If already migrated & verified on PQC, cap exposure score cleanly
  const pqcMitigationFactor =
    asset.vulnerabilityClass === 'Post-Quantum Algorithm (NIST Standardized)' &&
    (asset.migrationStatus === 'Migrated' || asset.migrationStatus === 'Verified')
      ? 0.35
      : 1;

  const factors: RiskFactorContribution[] = [
    {
      factor: 'Cryptographic Vulnerability',
      inputSummary: `${asset.algorithm} (${asset.vulnerabilityClass})`,
      weightPct: w.algorithmVulnerability,
      pointsContributed: Number((w.algorithmVulnerability * vulnRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.algorithmVulnerability,
    },
    {
      factor: 'Data Sensitivity',
      inputSummary: asset.dataSensitivity,
      weightPct: w.dataSensitivity,
      pointsContributed: Number((w.dataSensitivity * sensRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.dataSensitivity,
    },
    {
      factor: 'Confidentiality Lifetime',
      inputSummary: `${asset.confidentialityLifetimeYears} years`,
      weightPct: w.confidentialityLifetime,
      pointsContributed: Number((w.confidentialityLifetime * lifetimeRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.confidentialityLifetime,
    },
    {
      factor: 'HNDL Exposure',
      inputSummary: `${asset.hndlExposureLevel} wire capture risk`,
      weightPct: w.hndlExposure,
      pointsContributed: Number((w.hndlExposure * hndlRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.hndlExposure,
    },
    {
      factor: 'System Criticality',
      inputSummary: asset.systemCriticality,
      weightPct: w.systemCriticality,
      pointsContributed: Number((w.systemCriticality * critRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.systemCriticality,
    },
    {
      factor: 'Complexity & External Deps',
      inputSummary: `${asset.migrationComplexity} complexity${asset.externalDependencies ? ' · External deps' : ''}`,
      weightPct: w.complexityAndDependency,
      pointsContributed: Number((w.complexityAndDependency * compRatio * pqcMitigationFactor).toFixed(1)),
      maxPoints: w.complexityAndDependency,
    },
  ];

  const rawScore = factors.reduce((acc, f) => acc + f.pointsContributed, 0);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const riskBand = scoreToRiskBand(score);
  const rec = getRecommendedPqcDirection(
    asset.algorithm,
    asset.algorithmCategory,
    asset.vulnerabilityClass,
  );

  const explanation =
    asset.vulnerabilityClass === 'Quantum-Vulnerable (Shor)'
      ? `${asset.systemName} uses ${asset.algorithm} for ${asset.algorithmCategory.toLowerCase()} protecting ${asset.dataSensitivity.toLowerCase()} data (${asset.confidentialityLifetimeYears}y lifetime), exposing it to Shor's algorithm and Harvest-Now-Decrypt-Later harvesting.`
      : asset.vulnerabilityClass === 'Symmetric Protection (Grover-Resistant at 256-bit)'
        ? `${asset.systemName} uses ${asset.algorithm} symmetric authenticated encryption, retaining strong Grover resistance while still requiring key-lifecycle hygiene.`
        : `${asset.systemName} is configured with ${asset.algorithm} (${asset.vulnerabilityClass}).`;

  return {
    assessmentId: `RSK-${asset.assetId}`,
    assetId: asset.assetId,
    systemName: asset.systemName,
    applicationName: asset.applicationName,
    organization: asset.organization,
    algorithm: asset.algorithm,
    score,
    riskBand,
    isProjectDefinedScore: true,
    factors,
    explanation,
    recommendedAction:
      riskBand === 'Critical' || riskBand === 'High'
        ? `Prioritize ${rec.direction} migration planning and compatibility testing.`
        : `Schedule standard review: ${rec.direction}.`,
    assessedAtMs: nowMs,
  };
}
