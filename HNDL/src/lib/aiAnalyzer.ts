import type {
  AiFindingItem,
  AiIntelligenceReport,
  CapturedTrafficRecord,
  CryptographicAsset,
  PqcMigrationPlan,
  QuantumRiskAssessment,
  SecurityEventRecord,
} from '../types/qshield';

/**
 * Deterministic rule-grounded AI Security Intelligence analyzer.
 * Every finding cites real inventory, assessment, or event evidence without fabricating vulnerabilities.
 */
export function buildDeterministicAiReport(input: {
  assets: CryptographicAsset[];
  assessments: QuantumRiskAssessment[];
  plans: PqcMigrationPlan[];
  events: SecurityEventRecord[];
  captures: CapturedTrafficRecord[];
  nowMs?: number;
}): AiIntelligenceReport {
  const nowMs = input.nowMs ?? Date.now();
  const findings: AiFindingItem[] = [];

  const sortedAssessments = [...input.assessments].sort(
    (a, b) => b.score - a.score,
  );

  // 1. Flag top Quantum-Vulnerable / Critical-High HNDL exposure assets
  for (const risk of sortedAssessments) {
    const asset = input.assets.find((a) => a.assetId === risk.assetId);
    if (!asset) continue;
    if (
      asset.vulnerabilityClass === 'Quantum-Vulnerable (Shor)' &&
      (risk.riskBand === 'Critical' || risk.riskBand === 'High')
    ) {
      const targetDir =
        asset.algorithmCategory === 'Digital Signature'
          ? 'ML-DSA-65'
          : 'ML-KEM-768';
      findings.push({
        findingId: `AI-HNDL-${asset.assetId}`,
        severity: risk.riskBand === 'Critical' ? 'Critical' : 'High',
        category: 'HNDL Exposure',
        title: `${asset.systemName} (${asset.algorithm}) Elevated HNDL Exposure`,
        summary: `This asset has elevated HNDL exposure because its ${asset.algorithmCategory.toLowerCase()} mechanism (${asset.algorithm}) is vulnerable to a sufficiently capable quantum computer and protects ${asset.dataSensitivity.toLowerCase()} data requiring ${asset.confidentialityLifetimeYears}-year confidentiality.`,
        evidence: `Score ${risk.score}/100 (${risk.riskBand}) · ${asset.organization} · Migration status: ${asset.migrationStatus}`,
        recommendation: `Prioritize cryptographic migration assessment and evaluate ${targetDir}-based ${asset.algorithmCategory.toLowerCase()}.`,
      });
    }
  }

  // 2. Detect unusual replay attempts or tampering detections in live events
  const replayEvents = input.events.filter(
    (e) => e.category === 'ATTACKER' && e.severity === 'rejected',
  );
  const expiredEvents = input.events.filter((e) => e.severity === 'expired');

  if (replayEvents.length > 0) {
    findings.push({
      findingId: 'AI-EVT-REPLAY',
      severity: replayEvents.length >= 2 ? 'High' : 'Medium',
      category: 'Event Anomaly',
      title: `${replayEvents.length} Blocked Replay / Tampering Attempt${replayEvents.length > 1 ? 's' : ''} Detected`,
      summary:
        'Live telemetry shows captured credential replay or payload tampering attempts against the transaction authorization gate. One-time token invalidation and AES-256-GCM authentication tags blocked settlement, though captured ciphertext remains retained by passive collectors.',
      evidence: `Latest alert: "${replayEvents[0].message}"`,
      recommendation:
        'Maintain strict single-use token invalidation and ensure ML-KEM-768 protects all external transit key establishment.',
    });
  }

  if (expiredEvents.length >= 2) {
    findings.push({
      findingId: 'AI-EVT-EXPIRED',
      severity: 'Medium',
      category: 'Event Anomaly',
      title: `Repeated Token Expiration Pattern (${expiredEvents.length} events)`,
      summary:
        'Multiple transactions expired before user authorization. Server-side clock enforcement prevented stale token reuse.',
      evidence: `Latest expiration at ${expiredEvents[0].timeFormatted}`,
      recommendation:
        'Review client authorization UX latency or adjust default token validity window where operationally appropriate.',
    });
  }

  // 3. Migration readiness gaps
  const pendingCriticalPlans = input.plans.filter(
    (p) =>
      (p.priority === 'Critical' || p.priority === 'High') &&
      p.status === 'Not Started',
  );
  if (pendingCriticalPlans.length > 0) {
    findings.push({
      findingId: 'AI-MIG-GAP',
      severity: 'High',
      category: 'Migration Priority',
      title: `${pendingCriticalPlans.length} High/Critical Systems Have Not Started Migration`,
      summary: `Systems ${pendingCriticalPlans.map((p) => p.systemName).join(', ')} are rated High or Critical risk but remain at "Not Started" in the migration roadmap.`,
      evidence: `Plans: ${pendingCriticalPlans.map((p) => `${p.planId} (${p.existingAlgorithm} → ${p.recommendedDirection})`).join('; ')}`,
      recommendation:
        'Assign owners to transition these assets into Assessment and Compatibility Testing phases.',
    });
  }

  // 4. Symmetric encryption verification summary
  const symmetricAssets = input.assets.filter(
    (a) =>
      a.vulnerabilityClass ===
      'Symmetric Protection (Grover-Resistant at 256-bit)',
  );
  if (symmetricAssets.length > 0) {
    findings.push({
      findingId: 'AI-HYGIENE-SYM',
      severity: 'Info',
      category: 'Cryptographic Hygiene',
      title: `${symmetricAssets.length} Symmetric Asset${symmetricAssets.length > 1 ? 's' : ''} Aligned with AES-256`,
      summary:
        'Symmetric encryption assets using AES-256-GCM retain strong post-quantum confidentiality margins against Grover’s algorithm when paired with quantum-safe key establishment.',
      evidence: symmetricAssets.map((a) => `${a.systemName} (${a.algorithm})`).join(', '),
      recommendation:
        'Retain AES-256-GCM and audit key rotation / ephemeral session key zeroization practices.',
    });
  }

  const vulnerableCount = input.assets.filter(
    (a) => a.vulnerabilityClass === 'Quantum-Vulnerable (Shor)',
  ).length;
  const criticalOrHighCount = input.assessments.filter(
    (r) => r.riskBand === 'Critical' || r.riskBand === 'High',
  ).length;

  return {
    generatedAtMs: nowMs,
    engineMode: 'DETERMINISTIC_RULES',
    overallPostureSummary: `Analyzed ${input.assets.length} cryptographic assets (${vulnerableCount} quantum-vulnerable, ${criticalOrHighCount} High/Critical priority), ${input.events.length} security events, and ${input.captures.length} captured traffic traces.`,
    anomalyCount: replayEvents.length + expiredEvents.length,
    findings,
    geminiNarrative: null,
    separationNotice:
      'AI Security Intelligence recommendations are advisory analyses grounded in recorded inventory and telemetry rules, separate from verified cryptographic execution logs.',
  };
}
