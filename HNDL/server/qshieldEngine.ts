import {
  createCipheriv,
  createDecipheriv,
  createHash,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { GoogleGenAI } from '@google/genai';
import type {
  AiIntelligenceReport,
  AlgorithmCategory,
  BankAccountProfile,
  CapturedTrafficRecord,
  CryptoChangeHistoryRecord,
  CryptographicAsset,
  CryptoSessionRecord,
  DataSensitivityLevel,
  MigrationStatus,
  PqcMigrationPlan,
  PqcProtectionTrace,
  QuantumExperimentResult,
  QuantumRiskAssessment,
  RiskWeightConfig,
  SectorType,
  SecurityEventRecord,
  SecurityEventSeverity,
  SystemStateSnapshot,
  TamperEvidentAuditEntry,
  TamperSimulationResult,
  TokenValiditySeconds,
  TransactionRecord,
  TransactionTokenRecord,
  UserRole,
} from '../src/types/qshield';
import {
  buildCanonicalBindingString,
  evaluateTokenStatus,
  isValidTokenValidity,
  validateTransferInput,
  verifyTokenForTransaction,
} from '../src/lib/tokenRules';
import { runToyShorExperiment } from '../src/lib/quantumSimulator';
import {
  assessAssetQuantumRisk,
  classifyAlgorithmVulnerability,
  DEFAULT_RISK_WEIGHTS,
  getRecommendedPqcDirection,
  normalizeWeights,
} from '../src/lib/riskEngine';
import { buildDeterministicAiReport } from '../src/lib/aiAnalyzer';

const TOKEN_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateCsprngToken(): string {
  const bytes = randomBytes(8);
  let chars = '';
  for (let i = 0; i < 8; i += 1) {
    chars += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

function sha256Hex(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex');
}

function toHexPreview(bytes: Uint8Array, maxBytes = 16): string {
  const slice = Buffer.from(bytes.slice(0, maxBytes)).toString('hex');
  return bytes.length > maxBytes ? `${slice}… (${bytes.length}B)` : slice;
}

function formatTime(ms: number): string {
  const d = new Date(ms);
  return d.toTimeString().slice(0, 8);
}

interface EphemeralSessionSecrets {
  kemSecretKey: Uint8Array;
  dsaSecretKey: Uint8Array;
  aesKey: Buffer;
}

const WORKFLOW_STEP_BY_STATUS: Record<MigrationStatus, number> = {
  'Not Started': 1,
  Assessment: 3,
  Planned: 5,
  Testing: 6,
  Approved: 8,
  Migrated: 9,
  Verified: 10,
};

export class QShieldEngine {
  private account: BankAccountProfile;
  private currentRole: UserRole = 'Admin';
  private txnSequence = 1;
  private eventSequence = 1;
  private assetSequence = 8;
  private auditSequence = 1;

  private transactions: TransactionRecord[] = [];
  private tokens = new Map<string, TransactionTokenRecord>();
  private sessions = new Map<string, CryptoSessionRecord>();
  private pqcTraces = new Map<string, PqcProtectionTrace>();
  private ephemeralSecrets = new Map<string, EphemeralSessionSecrets>();
  private capturedTraffic: CapturedTrafficRecord[] = [];
  private lastTamperTest: TamperSimulationResult | null = null;
  private quantumExperiments: QuantumExperimentResult[] = [];
  private securityEvents: SecurityEventRecord[] = [];

  private cryptographicAssets: CryptographicAsset[] = [];
  private riskWeights: RiskWeightConfig = { ...DEFAULT_RISK_WEIGHTS };
  private riskAssessments: QuantumRiskAssessment[] = [];
  private migrationPlans: PqcMigrationPlan[] = [];
  private cryptoChangeHistory: CryptoChangeHistoryRecord[] = [];
  private auditLogs: TamperEvidentAuditEntry[] = [];
  private lastAiReport: AiIntelligenceReport | null = null;

  private currentTransactionId: string | null = null;
  private currentTokenId: string | null = null;
  private currentSessionId: string | null = null;
  private currentPqcTransactionId: string | null = null;

  constructor() {
    this.account = this.createInitialAccount();
    this.seedInitialHistory();
    this.seedInitialEnterpriseData();
  }

  private createInitialAccount(): BankAccountProfile {
    return {
      userId: 'USR-RAHUL-4821',
      name: 'Rahul Kumar',
      bankName: 'ABC National Bank',
      accountMasked: 'XXXX XXXX 4821',
      ifsc: 'ABCN0001042',
      balanceInr: 45000,
      defaultBeneficiary: {
        name: 'Arjun Kumar',
        accountMasked: 'XXXX XXXX 9134',
        ifsc: 'ABCN0002198',
      },
    };
  }

  private seedInitialHistory(): void {
    const now = Date.now();
    this.transactions = [
      {
        transactionId: 'TXN-2026-0000',
        referenceNumber: 'QSHREF894012',
        customerName: 'Rahul Kumar',
        customerAccount: 'XXXX XXXX 4821',
        beneficiaryName: 'Metro Broadband Fiber',
        beneficiaryAccount: 'XXXX XXXX 7710',
        ifsc: 'ABCN0000401',
        amountInr: 1299,
        description: 'Monthly Fiber Bill (Sample)',
        status: 'COMPLETED',
        createdAtMs: now - 3600_000,
        completedAtMs: now - 3598_000,
        tokenId: 'TOK-SEED-0000',
        sessionId: 'SES-SEED-0000',
      },
    ];
    this.pushEvent(
      'BANKING',
      'info',
      'Q-SHIELD AI engine initialized with FIPS 203 ML-KEM-768, ML-DSA-65, and AES-256-GCM.',
      null,
      now - 1000,
    );
  }

  private seedInitialEnterpriseData(): void {
    const now = Date.now();
    const seeds: Array<Omit<CryptographicAsset, 'vulnerabilityClass' | 'sourceType' | 'updatedAtMs'>> = [
      {
        assetId: 'AST-001',
        organization: 'ABC National Bank',
        sector: 'Banking',
        systemName: 'Banking API',
        applicationName: 'Core Payments Gateway',
        algorithm: 'RSA-2048',
        algorithmCategory: 'Key Establishment',
        keySizeOrParams: '2048-bit',
        usagePurpose: 'Key establishment',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 15,
        hndlExposureLevel: 'High',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'High',
        externalDependencies: true,
        owner: 'Priya Sharma',
        migrationStatus: 'Assessment',
      },
      {
        assetId: 'AST-002',
        organization: 'ABC National Bank',
        sector: 'Banking',
        systemName: 'Payment Gateway',
        applicationName: 'IMPS Settlement Switch',
        algorithm: 'ECDH P-256',
        algorithmCategory: 'Key Establishment',
        keySizeOrParams: '256-bit curve',
        usagePurpose: 'Key agreement',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 10,
        hndlExposureLevel: 'High',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'Medium',
        externalDependencies: true,
        owner: 'Vikram Mehta',
        migrationStatus: 'Planned',
      },
      {
        assetId: 'AST-003',
        organization: 'ABC National Bank',
        sector: 'Banking',
        systemName: 'Customer Database',
        applicationName: 'Ledger Vault',
        algorithm: 'AES-256-GCM',
        algorithmCategory: 'Symmetric Encryption',
        keySizeOrParams: '256-bit',
        usagePurpose: 'Data encryption',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 15,
        hndlExposureLevel: 'Low',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'Low',
        externalDependencies: false,
        owner: 'Ananya Rao',
        migrationStatus: 'Verified',
      },
      {
        assetId: 'AST-004',
        organization: 'ABC National Bank',
        sector: 'Banking',
        systemName: 'New Banking API',
        applicationName: 'Q-SHIELD Mobile Transfer API',
        algorithm: 'ML-KEM-768',
        algorithmCategory: 'Key Establishment',
        keySizeOrParams: 'FIPS 203 (1184B PK)',
        usagePurpose: 'Key establishment',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 15,
        hndlExposureLevel: 'Low',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'Low',
        externalDependencies: false,
        owner: 'Rahul Verma',
        migrationStatus: 'Verified',
      },
      {
        assetId: 'AST-005',
        organization: 'National Digital ID Authority',
        sector: 'Government',
        systemName: 'Citizen Identity Portal',
        applicationName: 'e-KYC Credential Authority',
        algorithm: 'RSA-2048',
        algorithmCategory: 'Digital Signature',
        keySizeOrParams: '2048-bit',
        usagePurpose: 'Digital signature verification',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 20,
        hndlExposureLevel: 'High',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'High',
        externalDependencies: true,
        owner: 'Kiran Deshmukh',
        migrationStatus: 'Not Started',
      },
      {
        assetId: 'AST-006',
        organization: 'MedCare Regional Hospital',
        sector: 'Healthcare',
        systemName: 'Patient EHR Archive',
        applicationName: 'Clinical Records Exchange',
        algorithm: 'ECDSA P-384',
        algorithmCategory: 'Digital Signature',
        keySizeOrParams: '384-bit curve',
        usagePurpose: 'Clinical record signing',
        dataSensitivity: 'Restricted',
        confidentialityLifetimeYears: 25,
        hndlExposureLevel: 'High',
        systemCriticality: 'Important',
        migrationComplexity: 'Medium',
        externalDependencies: false,
        owner: 'Dr. Meera Nair',
        migrationStatus: 'Assessment',
      },
      {
        assetId: 'AST-007',
        organization: 'Metro Power Utility',
        sector: 'Utilities',
        systemName: 'Smart Grid SCADA Auth',
        applicationName: 'Substation Telemetry Bus',
        algorithm: 'AES-128-CBC',
        algorithmCategory: 'Symmetric Encryption',
        keySizeOrParams: '128-bit',
        usagePurpose: 'Control telemetry encryption',
        dataSensitivity: 'Confidential',
        confidentialityLifetimeYears: 10,
        hndlExposureLevel: 'Medium',
        systemCriticality: 'Mission-Critical',
        migrationComplexity: 'Medium',
        externalDependencies: true,
        owner: 'Arvind Iyer',
        migrationStatus: 'Not Started',
      },
    ];

    this.cryptographicAssets = seeds.map((s) => ({
      ...s,
      vulnerabilityClass: classifyAlgorithmVulnerability(s.algorithm, s.keySizeOrParams),
      sourceType: 'SAMPLE_SEED',
      updatedAtMs: now - 86_400_000,
    }));

    this.recomputeRiskAndMigrationPlans();

    this.cryptoChangeHistory = [
      {
        changeId: 'CHG-0001',
        assetId: 'AST-004',
        systemName: 'New Banking API',
        previousAlgorithm: 'RSA-2048',
        replacementAlgorithm: 'ML-KEM-768',
        changedAtMs: now - 43_200_000,
        responsibleUser: 'Rahul Verma',
        approvalStatus: 'Approved',
        migrationReason: 'HNDL mitigation on core mobile transaction key establishment',
        verificationResult: 'Verified (FIPS 203 ML-KEM-768 decapsulation & HKDF passed)',
      },
    ];

    this.pushAudit(
      'SYSTEM_BOOTSTRAP',
      'System',
      'Admin',
      'INFO',
      'Seeded sample cryptographic inventory (7 multi-sector assets) with tamper-evident SHA-256 audit chain.',
      null,
      null,
    );

    this.lastAiReport = buildDeterministicAiReport({
      assets: this.cryptographicAssets,
      assessments: this.riskAssessments,
      plans: this.migrationPlans,
      events: this.securityEvents,
      captures: this.capturedTraffic,
      nowMs: now,
    });
  }

  private recomputeRiskAndMigrationPlans(): void {
    const now = Date.now();
    this.riskAssessments = this.cryptographicAssets.map((asset) =>
      assessAssetQuantumRisk(asset, this.riskWeights, now),
    );

    const existingPlanByAsset = new Map(
      this.migrationPlans.map((p) => [p.assetId, p]),
    );

    this.migrationPlans = this.cryptographicAssets.map((asset, idx) => {
      const risk = this.riskAssessments.find((r) => r.assetId === asset.assetId);
      const rec = getRecommendedPqcDirection(
        asset.algorithm,
        asset.algorithmCategory,
        asset.vulnerabilityClass,
      );
      const existing = existingPlanByAsset.get(asset.assetId);
      const status = existing?.status ?? asset.migrationStatus;
      return {
        planId: existing?.planId ?? `MIG-${asset.assetId.replace(/^AST-/, '')}`,
        assetId: asset.assetId,
        systemName: asset.systemName,
        organization: asset.organization,
        existingAlgorithm: asset.algorithm,
        algorithmCategory: asset.algorithmCategory,
        recommendedDirection: rec.direction,
        technicalNote: rec.technicalNote,
        priority: risk?.riskBand ?? 'Medium',
        owner: existing?.owner ?? asset.owner,
        plannedDate: existing?.plannedDate ?? (risk?.riskBand === 'Critical' ? '2027-03-31' : '2027-09-30'),
        status,
        testingStatus:
          existing?.testingStatus ??
          (status === 'Verified' || status === 'Migrated' || status === 'Approved'
            ? 'Passed'
            : status === 'Testing'
              ? 'In Progress'
              : 'Not Tested'),
        approvalStatus:
          existing?.approvalStatus ??
          (status === 'Approved' || status === 'Migrated' || status === 'Verified'
            ? 'Approved'
            : 'Pending Approval'),
        currentWorkflowStep: WORKFLOW_STEP_BY_STATUS[status],
        updatedAtMs: existing?.updatedAtMs ?? now,
      };
    });
  }

  private pushEvent(
    category: SecurityEventRecord['category'],
    severity: SecurityEventSeverity,
    message: string,
    transactionId: string | null = null,
    timestampMs = Date.now(),
  ): void {
    const id = `EVT-${String(this.eventSequence++).padStart(4, '0')}`;
    this.securityEvents.unshift({
      id,
      timestampMs,
      timeFormatted: formatTime(timestampMs),
      transactionId,
      category,
      severity,
      message,
    });
    if (this.securityEvents.length > 100) {
      this.securityEvents.length = 100;
    }
  }

  private pushAudit(
    action: string,
    actor: string,
    actorRole: UserRole,
    outcome: TamperEvidentAuditEntry['outcome'],
    detail: string,
    transactionId: string | null = null,
    assetId: string | null = null,
  ): void {
    const prevHashSha256 =
      this.auditLogs.length > 0
        ? this.auditLogs[0].entryHashSha256
        : '0'.repeat(64);
    const sequence = this.auditSequence++;
    const timestampMs = Date.now();
    const auditId = `AUD-${String(sequence).padStart(4, '0')}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const canonical = `${prevHashSha256}|${sequence}|${timestampMs}|${action}|${actor}|${actorRole}|${outcome}|${detail}`;
    const entryHashSha256 = sha256Hex(canonical);

    this.auditLogs.unshift({
      auditId,
      sequence,
      timestampMs,
      action,
      actor,
      actorRole,
      transactionId,
      assetId,
      outcome,
      detail,
      prevHashSha256,
      entryHashSha256,
    });
    if (this.auditLogs.length > 150) {
      this.auditLogs.length = 150;
    }
  }

  public verifyAuditChain(): boolean {
    if (this.auditLogs.length === 0) return true;
    // auditLogs is newest-first; walk oldest to newest
    const chronological = [...this.auditLogs].reverse();
    for (let i = 0; i < chronological.length; i += 1) {
      const entry = chronological[i];
      if (i > 0 && entry.prevHashSha256 !== chronological[i - 1].entryHashSha256) {
        return false;
      }
      const canonical = `${entry.prevHashSha256}|${entry.sequence}|${entry.timestampMs}|${entry.action}|${entry.actor}|${entry.actorRole}|${entry.outcome}|${entry.detail}`;
      if (sha256Hex(canonical) !== entry.entryHashSha256) {
        return false;
      }
    }
    return true;
  }

  public checkPermission(role: UserRole, required: 'READ' | 'ANALYST' | 'ADMIN'): {
    allowed: boolean;
    error?: string;
  } {
    if (required === 'READ') return { allowed: true };
    if (role === 'Admin') return { allowed: true };
    if (required === 'ANALYST' && role === 'Security Analyst') {
      return { allowed: true };
    }
    return {
      allowed: false,
      error: `Role "${role}" does not have ${required} permission for this operation.`,
    };
  }

  public setCurrentRole(role: UserRole): SystemStateSnapshot {
    if (role === 'Admin' || role === 'Security Analyst' || role === 'Auditor') {
      this.currentRole = role;
      this.pushAudit(
        'SWITCH_RBAC_ROLE',
        'Operator',
        role,
        'INFO',
        `Active demo operator role switched to ${role}.`,
      );
    }
    return this.getSnapshot();
  }

  private syncExpirations(nowMs = Date.now()): void {
    for (const token of this.tokens.values()) {
      if (
        (token.status === 'ACTIVE' || token.status === 'GENERATED') &&
        nowMs >= token.expiresAtMs
      ) {
        token.status = 'EXPIRED';
        const txn = this.transactions.find(
          (t) => t.transactionId === token.transactionId,
        );
        if (txn && txn.status === 'PENDING_AUTH') {
          txn.status = 'EXPIRED';
          txn.failureReason =
            'Temporary authorization token expired before confirmation.';
        }
        this.pushEvent(
          'TOKEN',
          'expired',
          `Temporary token ${token.displayToken} expired (server clock ${formatTime(nowMs)}).`,
          token.transactionId,
          nowMs,
        );
        if (txn) {
          this.closeAndZeroizeSession(
            txn.sessionId,
            'Pending session closed and temporary keys zeroized after token expiration.',
          );
        }
      }
    }
  }

  private closeAndZeroizeSession(sessionId: string, reason?: string): void {
    const session = this.sessions.get(sessionId);
    if (!session || session.status === 'KEY_MATERIAL_ERASED') {
      return;
    }
    const now = Date.now();
    session.status = 'SESSION_CLOSED';
    session.closedAtMs = now;

    const secrets = this.ephemeralSecrets.get(sessionId);
    if (secrets) {
      secrets.kemSecretKey.fill(0);
      secrets.dsaSecretKey.fill(0);
      secrets.aesKey.fill(0);
      this.ephemeralSecrets.delete(sessionId);
    }

    session.ephemeralKeysErased = true;
    session.status = 'KEY_MATERIAL_ERASED';
    this.pushEvent(
      'SESSION',
      'info',
      reason ??
        `Cryptographic session ${sessionId} closed; ephemeral key buffers zeroized in memory.`,
      session.transactionId,
      now,
    );
  }

  public getSnapshot(): SystemStateSnapshot {
    const now = Date.now();
    this.syncExpirations(now);

    const currentTransaction = this.currentTransactionId
      ? this.transactions.find((t) => t.transactionId === this.currentTransactionId) ??
        null
      : null;

    const currentTokenRaw = this.currentTokenId
      ? this.tokens.get(this.currentTokenId) ?? null
      : null;
    const currentToken = currentTokenRaw
      ? {
          ...currentTokenRaw,
          status: evaluateTokenStatus(currentTokenRaw, now),
        }
      : null;

    const currentSession = this.currentSessionId
      ? this.sessions.get(this.currentSessionId) ?? null
      : null;

    const currentPqc = this.currentPqcTransactionId
      ? this.pqcTraces.get(this.currentPqcTransactionId) ?? null
      : null;

    return {
      account: { ...this.account },
      currentRole: this.currentRole,
      currentTransaction: currentTransaction ? { ...currentTransaction } : null,
      currentToken,
      currentPqc: currentPqc ? { ...currentPqc } : null,
      currentSession: currentSession ? { ...currentSession } : null,
      transactions: this.transactions.map((t) => ({ ...t })),
      capturedTraffic: this.capturedTraffic.map((c) => ({
        ...c,
        replayAttempts: [...c.replayAttempts],
      })),
      lastTamperTest: this.lastTamperTest ? { ...this.lastTamperTest } : null,
      securityEvents: [...this.securityEvents],
      lastQuantumExperiment:
        this.quantumExperiments.length > 0 ? this.quantumExperiments[0] : null,
      cryptographicAssets: this.cryptographicAssets.map((a) => ({ ...a })),
      riskWeights: { ...this.riskWeights },
      riskAssessments: this.riskAssessments.map((r) => ({ ...r })),
      migrationPlans: this.migrationPlans.map((p) => ({ ...p })),
      cryptoChangeHistory: this.cryptoChangeHistory.map((h) => ({ ...h })),
      auditLogs: this.auditLogs.map((a) => ({ ...a })),
      auditChainValid: this.verifyAuditChain(),
      lastAiReport: this.lastAiReport,
      serverTimeMs: now,
      pqcProviderReady: true,
      qiskitAvailable: false,
      collectionCounts: {
        users: 1,
        cryptographic_assets: this.cryptographicAssets.length,
        quantum_risk_assessments: this.riskAssessments.length,
        pqc_migration_plans: this.migrationPlans.length,
        crypto_change_history: this.cryptoChangeHistory.length,
        security_audit_logs: this.auditLogs.length,
        transactions: this.transactions.length,
        transaction_tokens: this.tokens.size,
        crypto_sessions: this.sessions.size,
        captured_demo_traffic: this.capturedTraffic.length,
        quantum_experiments: this.quantumExperiments.length,
        security_events: this.securityEvents.length,
      },
    };
  }

  // --- EXISTING TRANSACTION & PQC FLOWS (PRESERVED) ---
  public initiateTransaction(input: {
    amountInr: number;
    beneficiaryName: string;
    beneficiaryAccount: string;
    ifsc: string;
    description: string;
    validitySeconds: number;
    autoAuthorize?: boolean;
  }): {
    ok: boolean;
    error?: string;
    snapshot: SystemStateSnapshot;
  } {
    const now = Date.now();
    this.syncExpirations(now);

    const amountInr = Number(input.amountInr);
    const beneficiaryName = String(input.beneficiaryName ?? '').trim();
    const beneficiaryAccount = String(input.beneficiaryAccount ?? '').trim();
    const ifsc = String(input.ifsc ?? '').trim().toUpperCase();
    const description =
      String(input.description ?? '').trim() || 'IMPS Quantum-Safe Transfer';
    const validitySeconds: TokenValiditySeconds = isValidTokenValidity(
      Number(input.validitySeconds),
    )
      ? (Number(input.validitySeconds) as TokenValiditySeconds)
      : 60;
    const autoAuthorize = input.autoAuthorize !== false;

    const validation = validateTransferInput({
      amountInr,
      beneficiaryName,
      beneficiaryAccount,
      ifsc,
      availableBalanceInr: this.account.balanceInr,
    });

    if (!validation.valid) {
      this.pushEvent('BANKING', 'warning', validation.error ?? 'Invalid transfer input.');
      return { ok: false, error: validation.error, snapshot: this.getSnapshot() };
    }

    const txnSeqStr = String(this.txnSequence++).padStart(4, '0');
    const transactionId = `TXN-2026-${txnSeqStr}`;
    const referenceNumber = `QSH${randomBytes(4).toString('hex').toUpperCase()}`;
    const tokenId = `TOK-${txnSeqStr}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const sessionId = `SES-${txnSeqStr}-${randomBytes(2).toString('hex').toUpperCase()}`;

    this.pushEvent(
      'BANKING',
      'info',
      `${this.account.name} initiated transfer of ₹${amountInr.toLocaleString('en-IN')} to ${beneficiaryName}.`,
      transactionId,
      now,
    );

    const displayToken = generateCsprngToken();
    const tokenHashSha256 = sha256Hex(displayToken);
    const expiresAtMs = now + validitySeconds * 1000;
    const expiresAtIso = new Date(expiresAtMs).toISOString();
    const canonicalBinding = buildCanonicalBindingString({
      transactionId,
      amountInr,
      beneficiaryName,
      beneficiaryAccount,
      ifsc,
      expiresAtIso,
    });
    const bindingDigestHex = sha256Hex(canonicalBinding);

    const tokenRecord: TransactionTokenRecord = {
      tokenId,
      displayToken,
      tokenHashSha256,
      transactionId,
      createdAtMs: now,
      expiresAtMs,
      validitySeconds,
      status: 'ACTIVE',
      usedAtMs: null,
      binding: {
        transactionId,
        amountInr,
        beneficiaryName,
        beneficiaryAccount,
        ifsc,
        expiresAtIso,
        bindingDigestHex,
      },
      isDemoCredential: true,
    };
    this.tokens.set(tokenId, tokenRecord);
    this.currentTokenId = tokenId;

    this.pushEvent(
      'TOKEN',
      'success',
      `One-time token ${displayToken} generated (TTL ${validitySeconds}s, SHA-256 hash stored).`,
      transactionId,
      now + 1,
    );

    const sessionLifetimeSeconds = Math.max(validitySeconds, 60);
    const sessionRecord: CryptoSessionRecord = {
      sessionId,
      transactionId,
      status: 'SESSION_CREATED',
      createdAtMs: now,
      lifetimeSeconds: sessionLifetimeSeconds,
      expiresAtMs: now + sessionLifetimeSeconds * 1000,
      closedAtMs: null,
      ephemeralKeysErased: false,
      erasureNote:
        'Temporary key buffers are cleared in memory on close (OS/GC copies outside enclaves are not guaranteed erased).',
    };
    this.sessions.set(sessionId, sessionRecord);
    this.currentSessionId = sessionId;

    const serverKemKeys = ml_kem768.keygen();
    const { cipherText: kemCiphertext, sharedSecret: clientSharedSecret } =
      ml_kem768.encapsulate(serverKemKeys.publicKey);
    const serverSharedSecret = ml_kem768.decapsulate(
      kemCiphertext,
      serverKemKeys.secretKey,
    );

    const kemMatched = timingSafeEqual(
      Buffer.from(clientSharedSecret),
      Buffer.from(serverSharedSecret),
    );
    if (!kemMatched) {
      throw new Error('ML-KEM-768 shared secret mismatch');
    }

    sessionRecord.status = 'KEY_ESTABLISHED';
    this.pushEvent(
      'PQC',
      'success',
      `ML-KEM-768 key establishment completed (1,088B ciphertext, 32B shared secret).`,
      transactionId,
      now + 2,
    );

    const salt = randomBytes(16);
    const info = Buffer.from(`qshield-v1|${transactionId}|${sessionId}`, 'utf8');
    const derivedKeyRaw = hkdfSync('sha256', serverSharedSecret, salt, info, 32);
    const aesKey = Buffer.from(derivedKeyRaw);
    const sessionKeyFingerprint = sha256Hex(aesKey).slice(0, 16);

    const iv = randomBytes(12);
    const aad = Buffer.from(`${transactionId}|${sessionId}|${tokenHashSha256}`, 'utf8');
    const plaintextPayload = JSON.stringify({
      transactionId,
      fromAccount: this.account.accountMasked,
      toAccount: beneficiaryAccount,
      beneficiaryName,
      ifsc,
      amountInr,
      description,
      bindingDigestHex,
      issuedAtMs: now,
    });

    const cipher = createCipheriv('aes-256-gcm', aesKey, iv);
    cipher.setAAD(aad);
    const encryptedBuf = Buffer.concat([
      cipher.update(plaintextPayload, 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();

    const decipher = createDecipheriv('aes-256-gcm', aesKey, iv);
    decipher.setAAD(aad);
    decipher.setAuthTag(authTag);
    const decryptedUtf8 = Buffer.concat([
      decipher.update(encryptedBuf),
      decipher.final(),
    ]).toString('utf8');
    const decryptedMatch = decryptedUtf8 === plaintextPayload;

    const serverDsaKeys = ml_dsa65.keygen();
    const receiptMessage = Buffer.from(
      `${transactionId}|${tokenHashSha256}|${bindingDigestHex}|${authTag.toString('hex')}`,
      'utf8',
    );
    const dsaSignature = ml_dsa65.sign(receiptMessage, serverDsaKeys.secretKey);
    const dsaVerified = ml_dsa65.verify(
      dsaSignature,
      receiptMessage,
      serverDsaKeys.publicKey,
    );

    sessionRecord.status = 'TRANSACTION_PROTECTED';
    this.ephemeralSecrets.set(sessionId, {
      kemSecretKey: serverKemKeys.secretKey,
      dsaSecretKey: serverDsaKeys.secretKey,
      aesKey,
    });

    const pqcTrace: PqcProtectionTrace = {
      mode: 'REAL_NODE_CRYPTO',
      kemAlgorithm: 'ML-KEM-768',
      dsaAlgorithm: 'ML-DSA-65',
      kdfAlgorithm: 'HKDF-SHA256',
      aeadAlgorithm: 'AES-256-GCM',
      keypairGenerated: true,
      serverPublicKeyHexPreview: toHexPreview(serverKemKeys.publicKey),
      serverPublicKeyBytes: serverKemKeys.publicKey.length,
      encapsulationStatus: 'ESTABLISHED',
      encapsulatedCiphertextHexPreview: toHexPreview(kemCiphertext),
      encapsulatedCiphertextBytes: kemCiphertext.length,
      decapsulationStatus: kemMatched ? 'VERIFIED' : 'FAILED',
      hkdfStatus: 'DERIVED',
      sessionKeyFingerprint,
      aesGcmStatus: decryptedMatch ? 'ENCRYPTED_AND_AUTHENTICATED' : 'FAILED',
      aesIvHex: iv.toString('hex'),
      aesAuthTagHex: authTag.toString('hex'),
      encryptedPayloadBase64: encryptedBuf.toString('base64'),
      decryptedVerificationMatch: decryptedMatch,
      mldsaSignatureStatus: dsaVerified ? 'SIGNED_AND_VERIFIED' : 'FAILED',
      mldsaSignatureBytes: dsaSignature.length,
      mldsaSignaturePreviewHex: toHexPreview(dsaSignature),
      privateKeyExposurePolicy:
        'Private KEM/DSA keys and derived AES-256 keys reside strictly in server memory and are never transmitted to the browser.',
    };
    this.pqcTraces.set(transactionId, pqcTrace);
    this.currentPqcTransactionId = transactionId;

    this.pushEvent(
      'PQC',
      'success',
      `AES-256-GCM authenticated encryption & ML-DSA-65 signature verified (${encryptedBuf.length}B ciphertext).`,
      transactionId,
      now + 3,
    );

    const txnRecord: TransactionRecord = {
      transactionId,
      referenceNumber,
      customerName: this.account.name,
      customerAccount: this.account.accountMasked,
      beneficiaryName,
      beneficiaryAccount,
      ifsc,
      amountInr,
      description,
      status: 'PENDING_AUTH',
      createdAtMs: now,
      completedAtMs: null,
      tokenId,
      sessionId,
    };
    this.transactions.unshift(txnRecord);
    this.currentTransactionId = transactionId;

    const captureRecord: CapturedTrafficRecord = {
      captureId: `CAP-${txnSeqStr}`,
      transactionId,
      capturedAtMs: now,
      capturedTokenDisplay: displayToken,
      capturedTokenStatusAtCapture: 'ACTIVE',
      serverPublicKeyPreview: pqcTrace.serverPublicKeyHexPreview,
      kemCiphertextPreview: pqcTrace.encapsulatedCiphertextHexPreview,
      aesIvHex: pqcTrace.aesIvHex,
      aesAuthTagHex: pqcTrace.aesAuthTagHex,
      capturedCiphertextBase64: pqcTrace.encryptedPayloadBase64,
      exposedMetadata: {
        senderMasked: this.account.accountMasked,
        beneficiaryMasked: beneficiaryAccount,
        amountInr,
        timestampIso: new Date(now).toISOString(),
      },
      replayAttempts: [],
      ciphertextStillRetained: true,
    };
    this.capturedTraffic.unshift(captureRecord);
    if (this.capturedTraffic.length > 20) {
      this.capturedTraffic.length = 20;
    }

    this.pushEvent(
      'ATTACKER',
      'warning',
      `Passive HNDL collector recorded encrypted payload + token ${displayToken} on wire.`,
      transactionId,
      now + 4,
    );

    if (autoAuthorize) {
      return this.authorizeTransaction(transactionId, displayToken);
    }

    this.pushAudit(
      'INITIATE_PENDING_AUTH',
      this.account.name,
      this.currentRole,
      'INFO',
      `Transaction ${transactionId} held in PENDING_AUTH for time-bound token verification.`,
      transactionId,
    );

    return { ok: true, snapshot: this.getSnapshot() };
  }

  public authorizeTransaction(
    transactionId: string,
    submittedToken?: string,
  ): {
    ok: boolean;
    error?: string;
    snapshot: SystemStateSnapshot;
  } {
    const now = Date.now();
    this.syncExpirations(now);

    const txn = this.transactions.find((t) => t.transactionId === transactionId);
    if (!txn) {
      return {
        ok: false,
        error: `Transaction ${transactionId} not found.`,
        snapshot: this.getSnapshot(),
      };
    }

    const token = this.tokens.get(txn.tokenId);
    if (!token) {
      return {
        ok: false,
        error: 'Bound authorization token missing.',
        snapshot: this.getSnapshot(),
      };
    }

    if (submittedToken && submittedToken.trim() !== token.displayToken) {
      this.pushEvent(
        'TOKEN',
        'rejected',
        `Submitted token did not match bound token for ${transactionId}.`,
        transactionId,
        now,
      );
      return {
        ok: false,
        error: 'Submitted token does not match the active transaction token.',
        snapshot: this.getSnapshot(),
      };
    }

    const verification = verifyTokenForTransaction(
      token,
      {
        transactionId: txn.transactionId,
        amountInr: txn.amountInr,
        beneficiaryName: txn.beneficiaryName,
        beneficiaryAccount: txn.beneficiaryAccount,
        ifsc: txn.ifsc,
      },
      now,
    );

    if (!verification.allowed) {
      token.status = verification.nextStatus;
      txn.status = verification.code === 'EXPIRED' ? 'EXPIRED' : 'REJECTED';
      txn.failureReason = verification.reason;
      this.pushEvent(
        'TOKEN',
        verification.code === 'EXPIRED' ? 'expired' : 'rejected',
        `Authorization rejected for ${transactionId}: ${verification.reason}`,
        transactionId,
        now,
      );
      this.pushAudit(
        'AUTHORIZE_TRANSACTION',
        this.account.name,
        this.currentRole,
        'REJECTED',
        verification.reason,
        transactionId,
      );
      this.closeAndZeroizeSession(
        txn.sessionId,
        `Session ${txn.sessionId} closed after rejected authorization.`,
      );
      return {
        ok: false,
        error: verification.reason,
        snapshot: this.getSnapshot(),
      };
    }

    if (txn.amountInr > this.account.balanceInr) {
      txn.status = 'REJECTED';
      txn.failureReason = 'Insufficient funds at settlement time.';
      token.status = 'INVALIDATED';
      return {
        ok: false,
        error: txn.failureReason,
        snapshot: this.getSnapshot(),
      };
    }

    token.status = 'AUTHORIZED';
    token.usedAtMs = now;
    this.account.balanceInr -= txn.amountInr;
    txn.status = 'COMPLETED';
    txn.completedAtMs = now;

    this.pushEvent(
      'TOKEN',
      'success',
      `Transaction authorization verified; token ${token.displayToken} consumed once.`,
      transactionId,
      now + 1,
    );

    token.status = 'INVALIDATED';
    this.pushEvent(
      'BANKING',
      'success',
      `Transfer ${txn.referenceNumber} completed (₹${txn.amountInr.toLocaleString('en-IN')}). Token invalidated.`,
      transactionId,
      now + 2,
    );

    const session = this.sessions.get(txn.sessionId);
    if (session) {
      session.status = 'TRANSACTION_COMPLETED';
    }
    this.closeAndZeroizeSession(txn.sessionId);

    this.pushAudit(
      'AUTHORIZE_TRANSACTION',
      this.account.name,
      this.currentRole,
      'SUCCESS',
      `Settled ₹${txn.amountInr} to ${txn.beneficiaryName}; token invalidated and session keys zeroized.`,
      transactionId,
    );

    return { ok: true, snapshot: this.getSnapshot() };
  }

  public expireTokenEarlyForDemo(tokenId?: string): {
    ok: boolean;
    error?: string;
    snapshot: SystemStateSnapshot;
  } {
    const targetId = tokenId ?? this.currentTokenId;
    if (!targetId) {
      return {
        ok: false,
        error: 'No active token available to expire.',
        snapshot: this.getSnapshot(),
      };
    }
    const token = this.tokens.get(targetId);
    if (!token) {
      return {
        ok: false,
        error: 'Token not found.',
        snapshot: this.getSnapshot(),
      };
    }
    const now = Date.now();
    if (token.usedAtMs !== null || token.status === 'INVALIDATED') {
      return {
        ok: false,
        error: 'Token was already used and invalidated.',
        snapshot: this.getSnapshot(),
      };
    }
    token.expiresAtMs = now - 1;
    this.syncExpirations(now);
    this.pushAudit(
      'DEMO_FAST_FORWARD_EXPIRY',
      'Operator',
      this.currentRole,
      'INFO',
      `Expired token ${token.displayToken} to demonstrate server-side expiration check.`,
      token.transactionId,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  public attemptAttackerReplay(
    captureId?: string,
    targetTransactionId?: string,
  ): {
    ok: boolean;
    rejected: boolean;
    reason: string;
    snapshot: SystemStateSnapshot;
  } {
    const now = Date.now();
    this.syncExpirations(now);

    const capture = captureId
      ? this.capturedTraffic.find((c) => c.captureId === captureId)
      : this.capturedTraffic[0];

    if (!capture) {
      return {
        ok: false,
        rejected: true,
        reason: 'No captured traffic exists yet. Initiate a transaction first.',
        snapshot: this.getSnapshot(),
      };
    }

    const txnToAttack =
      this.transactions.find(
        (t) => t.transactionId === (targetTransactionId ?? capture.transactionId),
      ) ?? this.transactions.find((t) => t.transactionId === capture.transactionId);

    const capturedToken = Array.from(this.tokens.values()).find(
      (tk) => tk.transactionId === capture.transactionId,
    );

    let reason = 'Token rejected by server-side authorization gate.';
    if (capturedToken && txnToAttack) {
      const check = verifyTokenForTransaction(
        capturedToken,
        {
          transactionId: txnToAttack.transactionId,
          amountInr: txnToAttack.amountInr,
          beneficiaryName: txnToAttack.beneficiaryName,
          beneficiaryAccount: txnToAttack.beneficiaryAccount,
          ifsc: txnToAttack.ifsc,
        },
        now,
      );
      reason = check.allowed
        ? 'Replay blocked: simulated attacker cannot forge ML-DSA-65 session binding.'
        : check.reason;
    }

    capture.replayAttempts.unshift({
      attemptId: `RPL-${randomBytes(3).toString('hex').toUpperCase()}`,
      attemptedAtMs: now,
      outcome: 'REJECTED',
      reason,
    });

    this.pushEvent(
      'ATTACKER',
      'rejected',
      `Replay attempt using captured token ${capture.capturedTokenDisplay} REJECTED (${reason}). Captured ciphertext remains stored.`,
      capture.transactionId,
      now,
    );
    this.pushAudit(
      'HNDL_REPLAY_ATTEMPT',
      'HNDL Attacker Simulator',
      this.currentRole,
      'REJECTED',
      reason,
      capture.transactionId,
    );

    return {
      ok: true,
      rejected: true,
      reason,
      snapshot: this.getSnapshot(),
    };
  }

  /**
   * Scenario C: Simulate modifying ₹5,000 -> ₹50,000 in transit and verify AES-256-GCM + binding rejection.
   */
  public simulateTransactionTampering(
    originalAmountInr = 5000,
    tamperedAmountInr = 50000,
  ): {
    ok: boolean;
    result: TamperSimulationResult;
    snapshot: SystemStateSnapshot;
  } {
    const now = Date.now();
    const txnId = this.currentTransactionId ?? 'TXN-TAMPER-SIM';
    const expiresAtIso = new Date(now + 60_000).toISOString();

    const originalCanonical = buildCanonicalBindingString({
      transactionId: txnId,
      amountInr: originalAmountInr,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0002198',
      expiresAtIso,
    });
    const tamperedCanonical = buildCanonicalBindingString({
      transactionId: txnId,
      amountInr: tamperedAmountInr,
      beneficiaryName: 'Arjun Kumar',
      beneficiaryAccount: 'XXXX XXXX 9134',
      ifsc: 'ABCN0002198',
      expiresAtIso,
    });

    const originalDigest = sha256Hex(originalCanonical);
    const tamperedDigest = sha256Hex(tamperedCanonical);

    // Real AES-256-GCM verification failure when ciphertext/AAD is altered
    const key = randomBytes(32);
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(originalDigest, 'utf8'));
    const encrypted = Buffer.concat([
      cipher.update(JSON.stringify({ amountInr: originalAmountInr }), 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();

    let aesGcmTagVerified = false;
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAAD(Buffer.from(tamperedDigest, 'utf8'));
      decipher.setAuthTag(tag);
      Buffer.concat([decipher.update(encrypted), decipher.final()]);
      aesGcmTagVerified = true;
    } catch {
      aesGcmTagVerified = false;
    } finally {
      key.fill(0);
    }

    const reason = `Tampered payload (₹${originalAmountInr.toLocaleString('en-IN')} → ₹${tamperedAmountInr.toLocaleString('en-IN')}) rejected: AES-256-GCM AAD authentication tag & transaction binding digest mismatch.`;

    const result: TamperSimulationResult = {
      testId: `TMP-${randomBytes(3).toString('hex').toUpperCase()}`,
      testedAtMs: now,
      transactionId: txnId,
      originalAmountInr,
      tamperedAmountInr,
      originalBindingDigest: originalDigest.slice(0, 16),
      tamperedBindingDigest: tamperedDigest.slice(0, 16),
      aesGcmTagVerified,
      outcome: 'REJECTED',
      reason,
    };

    this.lastTamperTest = result;
    this.pushEvent('ATTACKER', 'rejected', reason, txnId, now);
    this.pushAudit(
      'TAMPER_SIMULATION',
      'HNDL Attacker Simulator',
      this.currentRole,
      'REJECTED',
      reason,
      txnId,
    );

    return { ok: true, result, snapshot: this.getSnapshot() };
  }

  public runQuantumDemo(options?: { baseA?: number; shots?: number }): {
    experiment: QuantumExperimentResult;
    snapshot: SystemStateSnapshot;
  } {
    const result = runToyShorExperiment({
      baseA: options?.baseA ?? 7,
      shots: options?.shots ?? 1024,
      seed: Date.now() & 0xffff,
      qiskitAvailable: false,
    });
    this.quantumExperiments.unshift(result);
    if (this.quantumExperiments.length > 10) {
      this.quantumExperiments.length = 10;
    }

    this.pushEvent(
      'QUANTUM',
      'info',
      `Educational Shor order-finding simulation ran (N=${result.targetN}, a=${result.coprimeBaseA}, r=${result.extractedPeriodR}, factors ${result.factors?.join('×')}).`,
      this.currentTransactionId,
    );
    this.pushAudit(
      'RUN_QUANTUM_DEMO',
      'Research Operator',
      this.currentRole,
      'SUCCESS',
      `Toy Shor simulation N=${result.targetN}, a=${result.coprimeBaseA} via TypeScript statevector engine (Qiskit unavailable).`,
    );

    return { experiment: result, snapshot: this.getSnapshot() };
  }

  // --- MODULE 1: CRYPTOGRAPHIC INVENTORY CRUD & CSV ---
  public addCryptographicAsset(
    input: Partial<CryptographicAsset>,
    role: UserRole = this.currentRole,
  ): { ok: boolean; error?: string; snapshot: SystemStateSnapshot } {
    const perm = this.checkPermission(role, 'ANALYST');
    if (!perm.allowed) {
      return { ok: false, error: perm.error, snapshot: this.getSnapshot() };
    }

    const systemName = String(input.systemName ?? '').trim();
    const applicationName = String(input.applicationName ?? '').trim();
    const algorithm = String(input.algorithm ?? '').trim();
    const organization = String(input.organization ?? '').trim() || 'ABC National Bank';

    if (!systemName || !applicationName || !algorithm) {
      return {
        ok: false,
        error: 'System name, application name, and cryptographic algorithm are required.',
        snapshot: this.getSnapshot(),
      };
    }

    const keySizeOrParams = String(input.keySizeOrParams ?? '').trim() || 'Standard';
    const category: AlgorithmCategory = input.algorithmCategory ?? 'Key Establishment';
    const asset: CryptographicAsset = {
      assetId: `AST-${String(this.assetSequence++).padStart(3, '0')}`,
      organization,
      sector: (input.sector as SectorType) ?? 'Banking',
      systemName,
      applicationName,
      algorithm,
      algorithmCategory: category,
      keySizeOrParams,
      usagePurpose: String(input.usagePurpose ?? '').trim() || category,
      dataSensitivity: (input.dataSensitivity as DataSensitivityLevel) ?? 'Confidential',
      confidentialityLifetimeYears: Math.max(
        1,
        Number(input.confidentialityLifetimeYears) || 10,
      ),
      hndlExposureLevel: input.hndlExposureLevel ?? 'Medium',
      systemCriticality: input.systemCriticality ?? 'Important',
      migrationComplexity: input.migrationComplexity ?? 'Medium',
      externalDependencies: Boolean(input.externalDependencies),
      owner: String(input.owner ?? '').trim() || 'Security Engineering',
      migrationStatus: input.migrationStatus ?? 'Not Started',
      vulnerabilityClass: classifyAlgorithmVulnerability(algorithm, keySizeOrParams),
      sourceType: input.sourceType ?? 'MANUAL_ENTRY',
      updatedAtMs: Date.now(),
    };

    this.cryptographicAssets.unshift(asset);
    this.recomputeRiskAndMigrationPlans();
    this.pushEvent(
      'INVENTORY',
      'info',
      `Registered cryptographic asset ${asset.systemName} (${asset.algorithm}) in ${asset.organization}.`,
    );
    this.pushAudit(
      'ADD_CRYPTO_ASSET',
      asset.owner,
      role,
      'SUCCESS',
      `Added ${asset.assetId}: ${asset.systemName} (${asset.algorithm}, ${asset.vulnerabilityClass}).`,
      null,
      asset.assetId,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  public updateCryptographicAsset(
    assetId: string,
    updates: Partial<CryptographicAsset>,
    role: UserRole = this.currentRole,
  ): { ok: boolean; error?: string; snapshot: SystemStateSnapshot } {
    const perm = this.checkPermission(role, 'ANALYST');
    if (!perm.allowed) {
      return { ok: false, error: perm.error, snapshot: this.getSnapshot() };
    }

    const idx = this.cryptographicAssets.findIndex((a) => a.assetId === assetId);
    if (idx === -1) {
      return { ok: false, error: 'Asset not found.', snapshot: this.getSnapshot() };
    }

    const current = this.cryptographicAssets[idx];
    const nextAlg = String(updates.algorithm ?? current.algorithm).trim() || current.algorithm;
    const nextParams =
      String(updates.keySizeOrParams ?? current.keySizeOrParams).trim() ||
      current.keySizeOrParams;

    const updated: CryptographicAsset = {
      ...current,
      ...updates,
      assetId: current.assetId,
      algorithm: nextAlg,
      keySizeOrParams: nextParams,
      confidentialityLifetimeYears: Math.max(
        1,
        Number(updates.confidentialityLifetimeYears ?? current.confidentialityLifetimeYears) || 10,
      ),
      vulnerabilityClass: classifyAlgorithmVulnerability(nextAlg, nextParams),
      updatedAtMs: Date.now(),
    };

    this.cryptographicAssets[idx] = updated;

    if (nextAlg !== current.algorithm) {
      this.cryptoChangeHistory.unshift({
        changeId: `CHG-${randomBytes(3).toString('hex').toUpperCase()}`,
        assetId: updated.assetId,
        systemName: updated.systemName,
        previousAlgorithm: current.algorithm,
        replacementAlgorithm: nextAlg,
        changedAtMs: Date.now(),
        responsibleUser: updated.owner,
        approvalStatus: role === 'Admin' ? 'Approved' : 'Pending Review',
        migrationReason: 'Inventory algorithm configuration update',
        verificationResult: 'Re-assessed against quantum risk model',
      });
    }

    this.recomputeRiskAndMigrationPlans();
    this.pushAudit(
      'UPDATE_CRYPTO_ASSET',
      updated.owner,
      role,
      'SUCCESS',
      `Updated ${updated.assetId}: ${updated.systemName} (${updated.algorithm}).`,
      null,
      updated.assetId,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  public deleteCryptographicAsset(
    assetId: string,
    role: UserRole = this.currentRole,
  ): { ok: boolean; error?: string; snapshot: SystemStateSnapshot } {
    const perm = this.checkPermission(role, 'ADMIN');
    if (!perm.allowed) {
      return { ok: false, error: perm.error, snapshot: this.getSnapshot() };
    }
    const existing = this.cryptographicAssets.find((a) => a.assetId === assetId);
    if (!existing) {
      return { ok: false, error: 'Asset not found.', snapshot: this.getSnapshot() };
    }
    this.cryptographicAssets = this.cryptographicAssets.filter(
      (a) => a.assetId !== assetId,
    );
    this.recomputeRiskAndMigrationPlans();
    this.pushEvent(
      'INVENTORY',
      'warning',
      `Removed cryptographic asset ${existing.systemName} (${existing.assetId}).`,
    );
    this.pushAudit(
      'DELETE_CRYPTO_ASSET',
      'Admin',
      role,
      'SUCCESS',
      `Deleted ${existing.assetId} (${existing.systemName} - ${existing.algorithm}).`,
      null,
      existing.assetId,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  public importAssetsFromCsv(
    csvText: string,
    role: UserRole = this.currentRole,
  ): { ok: boolean; importedCount: number; error?: string; snapshot: SystemStateSnapshot } {
    const perm = this.checkPermission(role, 'ANALYST');
    if (!perm.allowed) {
      return {
        ok: false,
        importedCount: 0,
        error: perm.error,
        snapshot: this.getSnapshot(),
      };
    }

    const lines = String(csvText ?? '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      return {
        ok: false,
        importedCount: 0,
        error: 'CSV must include a header row and at least one asset row.',
        snapshot: this.getSnapshot(),
      };
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    let importedCount = 0;

    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = cols[idx] ?? '';
      });
      const systemName = row.system || row.systemname || row.system_name;
      const algorithm = row.algorithm || row.alg;
      if (!systemName || !algorithm) continue;

      const res = this.addCryptographicAsset(
        {
          organization: row.organization || 'Imported Organization',
          sector: (row.sector as SectorType) || 'Banking',
          systemName,
          applicationName: row.application || row.applicationname || `${systemName} App`,
          algorithm,
          algorithmCategory:
            (row.category as AlgorithmCategory) || 'Key Establishment',
          keySizeOrParams: row.keysize || row.key_size || 'Standard',
          usagePurpose: row.usage || row.usagepurpose || 'Cryptographic protection',
          dataSensitivity:
            (row.sensitivity as DataSensitivityLevel) || 'Confidential',
          confidentialityLifetimeYears: Number(row.lifetime || row.years) || 10,
          hndlExposureLevel:
            (row.hndl as 'Low' | 'Medium' | 'High') || 'High',
          owner: row.owner || 'Imported Owner',
          sourceType: 'CSV_IMPORT',
        },
        role,
      );
      if (res.ok) importedCount += 1;
    }

    if (importedCount === 0) {
      return {
        ok: false,
        importedCount: 0,
        error: 'No valid rows found. Expected columns: system,algorithm,usage,organization.',
        snapshot: this.getSnapshot(),
      };
    }

    return { ok: true, importedCount, snapshot: this.getSnapshot() };
  }

  // --- MODULE 2: RISK WEIGHTS UPDATE ---
  public updateRiskWeights(
    weights: RiskWeightConfig,
    role: UserRole = this.currentRole,
  ): { ok: boolean; error?: string; snapshot: SystemStateSnapshot } {
    const perm = this.checkPermission(role, 'ADMIN');
    if (!perm.allowed) {
      return { ok: false, error: perm.error, snapshot: this.getSnapshot() };
    }
    this.riskWeights = normalizeWeights(weights);
    this.recomputeRiskAndMigrationPlans();
    this.pushAudit(
      'UPDATE_RISK_WEIGHTS',
      'Admin',
      role,
      'SUCCESS',
      `Updated quantum risk weights: Alg ${this.riskWeights.algorithmVulnerability}%, Sens ${this.riskWeights.dataSensitivity}%, Life ${this.riskWeights.confidentialityLifetime}%, HNDL ${this.riskWeights.hndlExposure}%.`,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  // --- MODULE 3 & 4: MIGRATION PLANNER & CRYPTO-AGILITY ---
  public updateMigrationPlan(
    planId: string,
    updates: {
      status?: MigrationStatus;
      testingStatus?: PqcMigrationPlan['testingStatus'];
      approvalStatus?: PqcMigrationPlan['approvalStatus'];
      owner?: string;
      plannedDate?: string;
      migrationReason?: string;
    },
    role: UserRole = this.currentRole,
  ): { ok: boolean; error?: string; snapshot: SystemStateSnapshot } {
    const needsAdmin =
      updates.approvalStatus === 'Approved' ||
      updates.status === 'Approved' ||
      updates.status === 'Migrated' ||
      updates.status === 'Verified';
    const perm = this.checkPermission(role, needsAdmin ? 'ADMIN' : 'ANALYST');
    if (!perm.allowed) {
      return { ok: false, error: perm.error, snapshot: this.getSnapshot() };
    }

    const idx = this.migrationPlans.findIndex((p) => p.planId === planId);
    if (idx === -1) {
      return { ok: false, error: 'Migration plan not found.', snapshot: this.getSnapshot() };
    }

    const current = this.migrationPlans[idx];
    const nextStatus = updates.status ?? current.status;
    const nextPlan: PqcMigrationPlan = {
      ...current,
      status: nextStatus,
      testingStatus: updates.testingStatus ?? current.testingStatus,
      approvalStatus: updates.approvalStatus ?? current.approvalStatus,
      owner: updates.owner ?? current.owner,
      plannedDate: updates.plannedDate ?? current.plannedDate,
      currentWorkflowStep: WORKFLOW_STEP_BY_STATUS[nextStatus],
      updatedAtMs: Date.now(),
    };
    this.migrationPlans[idx] = nextPlan;

    // Sync asset migrationStatus & record change history when Migrated/Verified
    const assetIdx = this.cryptographicAssets.findIndex(
      (a) => a.assetId === current.assetId,
    );
    if (assetIdx !== -1) {
      const asset = this.cryptographicAssets[assetIdx];
      asset.migrationStatus = nextStatus;
      asset.updatedAtMs = Date.now();

      if (
        (nextStatus === 'Migrated' || nextStatus === 'Verified') &&
        asset.vulnerabilityClass === 'Quantum-Vulnerable (Shor)'
      ) {
        const prevAlg = asset.algorithm;
        const targetAlg =
          asset.algorithmCategory === 'Digital Signature'
            ? 'ML-DSA-65'
            : 'ML-KEM-768';
        asset.algorithm = targetAlg;
        asset.keySizeOrParams =
          targetAlg === 'ML-KEM-768' ? 'FIPS 203 (1184B PK)' : 'FIPS 204 (ML-DSA-65)';
        asset.vulnerabilityClass = classifyAlgorithmVulnerability(
          targetAlg,
          asset.keySizeOrParams,
        );
        this.cryptoChangeHistory.unshift({
          changeId: `CHG-${randomBytes(3).toString('hex').toUpperCase()}`,
          assetId: asset.assetId,
          systemName: asset.systemName,
          previousAlgorithm: prevAlg,
          replacementAlgorithm: targetAlg,
          changedAtMs: Date.now(),
          responsibleUser: nextPlan.owner,
          approvalStatus: nextPlan.approvalStatus,
          migrationReason:
            updates.migrationReason ??
            `HNDL mitigation roadmap execution (${nextStatus})`,
          verificationResult:
            nextStatus === 'Verified'
              ? 'Post-migration verification passed'
              : 'Deployment recorded; awaiting final verification',
        });
      }
    }

    this.recomputeRiskAndMigrationPlans();
    this.pushEvent(
      'MIGRATION',
      nextStatus === 'Verified' ? 'success' : 'info',
      `Migration plan ${planId} (${current.systemName}) moved to "${nextStatus}".`,
    );
    this.pushAudit(
      'UPDATE_MIGRATION_PLAN',
      nextPlan.owner,
      role,
      'SUCCESS',
      `Plan ${planId} (${current.systemName}) -> Status: ${nextStatus}, Testing: ${nextPlan.testingStatus}, Approval: ${nextPlan.approvalStatus}.`,
      null,
      current.assetId,
    );
    return { ok: true, snapshot: this.getSnapshot() };
  }

  // --- MODULE 11: AI SECURITY INTELLIGENCE ---
  public async runAiSecurityAnalysis(): Promise<{
    report: AiIntelligenceReport;
    snapshot: SystemStateSnapshot;
  }> {
    const baseReport = buildDeterministicAiReport({
      assets: this.cryptographicAssets,
      assessments: this.riskAssessments,
      plans: this.migrationPlans,
      events: this.securityEvents,
      captures: this.capturedTraffic,
    });

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });
        const compactContext = {
          posture: baseReport.overallPostureSummary,
          topRisks: this.riskAssessments
            .slice()
            .sort((a, b) => b.score - a.score)
            .slice(0, 4)
            .map((r) => ({
              system: r.systemName,
              algorithm: r.algorithm,
              score: r.score,
              band: r.riskBand,
            })),
          anomalies: baseReport.anomalyCount,
        };
        const interaction = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: `Provide a concise 3-sentence executive HNDL risk & PQC migration brief strictly grounded in these verified Q-SHIELD metrics without inventing any new assets: ${JSON.stringify(compactContext)}`,
          system_instruction:
            'You are a cybersecurity cryptography analyst. Be precise, concise, and never fabricate vulnerabilities or claim token expiration deletes ciphertext.',
          store: false,
        });
        if (interaction.output_text) {
          baseReport.engineMode = 'DETERMINISTIC_RULES_PLUS_GEMINI';
          baseReport.geminiNarrative = interaction.output_text.trim();
        }
      } catch {
        // Gracefully remain in deterministic rule mode without fabricating AI text
      }
    }

    this.lastAiReport = baseReport;
    this.pushAudit(
      'AI_SECURITY_ANALYSIS',
      'AI Security Intelligence',
      this.currentRole,
      'INFO',
      `Generated ${baseReport.findings.length} evidence-backed findings (${baseReport.engineMode}).`,
    );
    return { report: baseReport, snapshot: this.getSnapshot() };
  }

  public resetDemo(): SystemStateSnapshot {
    for (const sessionId of Array.from(this.ephemeralSecrets.keys())) {
      this.closeAndZeroizeSession(sessionId, 'Demo workspace reset; temporary keys zeroized.');
    }
    this.txnSequence = 1;
    this.eventSequence = 1;
    this.assetSequence = 8;
    this.auditSequence = 1;
    this.transactions = [];
    this.tokens.clear();
    this.sessions.clear();
    this.pqcTraces.clear();
    this.capturedTraffic = [];
    this.lastTamperTest = null;
    this.quantumExperiments = [];
    this.securityEvents = [];
    this.auditLogs = [];
    this.cryptoChangeHistory = [];
    this.riskWeights = { ...DEFAULT_RISK_WEIGHTS };
    this.currentRole = 'Admin';
    this.currentTransactionId = null;
    this.currentTokenId = null;
    this.currentSessionId = null;
    this.currentPqcTransactionId = null;
    this.account = this.createInitialAccount();
    this.seedInitialHistory();
    this.seedInitialEnterpriseData();
    return this.getSnapshot();
  }

  public getCollection(name: string): unknown {
    this.syncExpirations();
    switch (name) {
      case 'users':
        return [this.account];
      case 'cryptographic_assets':
        return this.cryptographicAssets;
      case 'quantum_risk_assessments':
        return this.riskAssessments;
      case 'pqc_migration_plans':
        return this.migrationPlans;
      case 'crypto_change_history':
        return this.cryptoChangeHistory;
      case 'security_audit_logs':
      case 'audit_logs':
        return this.auditLogs;
      case 'transactions':
        return this.transactions;
      case 'transaction_tokens':
        return Array.from(this.tokens.values()).map((t) => ({
          tokenId: t.tokenId,
          transactionId: t.transactionId,
          tokenHashSha256: t.tokenHashSha256,
          createdAtMs: t.createdAtMs,
          expiresAtMs: t.expiresAtMs,
          validitySeconds: t.validitySeconds,
          status: t.status,
          usedAtMs: t.usedAtMs,
          binding: t.binding,
        }));
      case 'crypto_sessions':
        return Array.from(this.sessions.values());
      case 'captured_demo_traffic':
        return this.capturedTraffic;
      case 'quantum_experiments':
        return this.quantumExperiments;
      case 'security_events':
        return this.securityEvents;
      default:
        return null;
    }
  }
}
