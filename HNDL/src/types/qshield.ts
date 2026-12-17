export type TokenValiditySeconds = 15 | 30 | 60 | 120;

export type TokenLifecycleStatus =
  | 'IDLE'
  | 'GENERATED'
  | 'ACTIVE'
  | 'AUTHORIZED'
  | 'EXPIRED'
  | 'INVALIDATED';

export type SessionLifecycleStatus =
  | 'IDLE'
  | 'SESSION_CREATED'
  | 'KEY_ESTABLISHED'
  | 'TRANSACTION_PROTECTED'
  | 'TRANSACTION_COMPLETED'
  | 'SESSION_CLOSED'
  | 'KEY_MATERIAL_ERASED';

export type TransactionStatus =
  | 'INITIATED'
  | 'PENDING_AUTH'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'REJECTED'
  | 'EXPIRED';

export type SecurityEventSeverity =
  | 'info'
  | 'success'
  | 'warning'
  | 'rejected'
  | 'expired'
  | 'failed';

export type UserRole = 'Admin' | 'Security Analyst' | 'Auditor';

export type NavSectionId =
  | 'overview'
  | 'inventory'
  | 'risk'
  | 'migration'
  | 'agility'
  | 'transactions'
  | 'attacker'
  | 'quantum'
  | 'ai'
  | 'settings';

export type SectorType = 'Banking' | 'Government' | 'Healthcare' | 'Utilities';

export type AlgorithmCategory =
  | 'Key Establishment'
  | 'Digital Signature'
  | 'Symmetric Encryption'
  | 'Hash / KDF';

export type QuantumVulnerabilityClass =
  | 'Quantum-Vulnerable (Shor)'
  | 'Symmetric Protection (Grover-Resistant at 256-bit)'
  | 'Symmetric Weakened (Needs 256-bit Upgrade)'
  | 'Post-Quantum Algorithm (NIST Standardized)';

export type DataSensitivityLevel = 'Public' | 'Internal' | 'Confidential' | 'Restricted';

export type MigrationStatus =
  | 'Not Started'
  | 'Assessment'
  | 'Planned'
  | 'Testing'
  | 'Approved'
  | 'Migrated'
  | 'Verified';

export type RiskBand = 'Low' | 'Medium' | 'High' | 'Critical';

export type ImplementationLabel =
  | 'REAL IMPLEMENTATION'
  | 'SIMULATION'
  | 'PLANNED FEATURE';

export interface BankAccountProfile {
  userId: string;
  name: string;
  bankName: string;
  accountMasked: string;
  ifsc: string;
  balanceInr: number;
  defaultBeneficiary: {
    name: string;
    accountMasked: string;
    ifsc: string;
  };
}

export interface TokenBindingInfo {
  transactionId: string;
  amountInr: number;
  beneficiaryName: string;
  beneficiaryAccount: string;
  ifsc: string;
  expiresAtIso: string;
  bindingDigestHex: string;
}

export interface TransactionTokenRecord {
  tokenId: string;
  displayToken: string;
  tokenHashSha256: string;
  transactionId: string;
  createdAtMs: number;
  expiresAtMs: number;
  validitySeconds: TokenValiditySeconds;
  status: TokenLifecycleStatus;
  usedAtMs: number | null;
  binding: TokenBindingInfo;
  isDemoCredential: boolean;
}

export interface PqcProtectionTrace {
  mode: 'REAL_NODE_CRYPTO' | 'DEMO_SIMULATION';
  kemAlgorithm: 'ML-KEM-768';
  dsaAlgorithm: 'ML-DSA-65';
  kdfAlgorithm: 'HKDF-SHA256';
  aeadAlgorithm: 'AES-256-GCM';
  keypairGenerated: boolean;
  serverPublicKeyHexPreview: string;
  serverPublicKeyBytes: number;
  encapsulationStatus: 'ESTABLISHED' | 'PENDING' | 'FAILED';
  encapsulatedCiphertextHexPreview: string;
  encapsulatedCiphertextBytes: number;
  decapsulationStatus: 'VERIFIED' | 'PENDING' | 'FAILED';
  hkdfStatus: 'DERIVED' | 'PENDING' | 'FAILED';
  sessionKeyFingerprint: string;
  aesGcmStatus: 'ENCRYPTED_AND_AUTHENTICATED' | 'PENDING' | 'FAILED';
  aesIvHex: string;
  aesAuthTagHex: string;
  encryptedPayloadBase64: string;
  decryptedVerificationMatch: boolean;
  mldsaSignatureStatus: 'SIGNED_AND_VERIFIED' | 'PENDING' | 'FAILED';
  mldsaSignatureBytes: number;
  mldsaSignaturePreviewHex: string;
  privateKeyExposurePolicy: string;
}

export interface CryptoSessionRecord {
  sessionId: string;
  transactionId: string;
  status: SessionLifecycleStatus;
  createdAtMs: number;
  lifetimeSeconds: number;
  expiresAtMs: number;
  closedAtMs: number | null;
  ephemeralKeysErased: boolean;
  erasureNote: string;
}

export interface TransactionRecord {
  transactionId: string;
  referenceNumber: string;
  customerName: string;
  customerAccount: string;
  beneficiaryName: string;
  beneficiaryAccount: string;
  ifsc: string;
  amountInr: number;
  description: string;
  status: TransactionStatus;
  failureReason?: string;
  createdAtMs: number;
  completedAtMs: number | null;
  tokenId: string;
  sessionId: string;
}

export interface CapturedTrafficRecord {
  captureId: string;
  transactionId: string;
  capturedAtMs: number;
  capturedTokenDisplay: string;
  capturedTokenStatusAtCapture: TokenLifecycleStatus;
  serverPublicKeyPreview: string;
  kemCiphertextPreview: string;
  aesIvHex: string;
  aesAuthTagHex: string;
  capturedCiphertextBase64: string;
  exposedMetadata: {
    senderMasked: string;
    beneficiaryMasked: string;
    amountInr: number;
    timestampIso: string;
  };
  replayAttempts: Array<{
    attemptId: string;
    attemptedAtMs: number;
    outcome: 'REJECTED';
    reason: string;
  }>;
  ciphertextStillRetained: boolean;
}

export interface TamperSimulationResult {
  testId: string;
  testedAtMs: number;
  transactionId: string;
  originalAmountInr: number;
  tamperedAmountInr: number;
  originalBindingDigest: string;
  tamperedBindingDigest: string;
  aesGcmTagVerified: boolean;
  outcome: 'REJECTED';
  reason: string;
}

export interface SecurityEventRecord {
  id: string;
  timestampMs: number;
  timeFormatted: string;
  transactionId: string | null;
  category:
    | 'BANKING'
    | 'TOKEN'
    | 'PQC'
    | 'SESSION'
    | 'ATTACKER'
    | 'QUANTUM'
    | 'INVENTORY'
    | 'MIGRATION'
    | 'AUDIT';
  severity: SecurityEventSeverity;
  message: string;
}

export interface ShorStageInfo {
  stage: number;
  title: string;
  detail: string;
}

export interface QuantumHistogramBin {
  measuredValue: number;
  binaryState: string;
  theoreticalProbability: number;
  measuredCounts: number;
  phaseEstimate: string;
}

export interface QuantumExperimentResult {
  experimentId: string;
  ranAtMs: number;
  backendEngine: 'TYPESCRIPT_STATEVECTOR_SIMULATOR' | 'QISKIT_AER';
  qiskitAvailable: boolean;
  engineNotice: string;
  targetN: number;
  coprimeBaseA: number;
  countingQubits: number;
  workQubits: number;
  shots: number;
  expectedPeriodR: number;
  extractedPeriodR: number | null;
  factors: [number, number] | null;
  stages: ShorStageInfo[];
  histogram: QuantumHistogramBin[];
  circuitGates: Array<{
    qubit: number;
    step: number;
    gate: string;
    label: string;
  }>;
  qiskitEquivalentCode: string;
  scientificDisclaimers: string[];
}

export interface CryptographicAsset {
  assetId: string;
  organization: string;
  sector: SectorType;
  systemName: string;
  applicationName: string;
  algorithm: string;
  algorithmCategory: AlgorithmCategory;
  keySizeOrParams: string;
  usagePurpose: string;
  dataSensitivity: DataSensitivityLevel;
  confidentialityLifetimeYears: number;
  hndlExposureLevel: 'Low' | 'Medium' | 'High';
  systemCriticality: 'Standard' | 'Important' | 'Mission-Critical';
  migrationComplexity: 'Low' | 'Medium' | 'High';
  externalDependencies: boolean;
  owner: string;
  migrationStatus: MigrationStatus;
  vulnerabilityClass: QuantumVulnerabilityClass;
  sourceType: 'SAMPLE_SEED' | 'MANUAL_ENTRY' | 'CSV_IMPORT';
  updatedAtMs: number;
}

export interface RiskWeightConfig {
  algorithmVulnerability: number;
  dataSensitivity: number;
  confidentialityLifetime: number;
  hndlExposure: number;
  systemCriticality: number;
  complexityAndDependency: number;
}

export interface RiskFactorContribution {
  factor: string;
  inputSummary: string;
  weightPct: number;
  pointsContributed: number;
  maxPoints: number;
}

export interface QuantumRiskAssessment {
  assessmentId: string;
  assetId: string;
  systemName: string;
  applicationName: string;
  organization: string;
  algorithm: string;
  score: number;
  riskBand: RiskBand;
  isProjectDefinedScore: true;
  factors: RiskFactorContribution[];
  explanation: string;
  recommendedAction: string;
  assessedAtMs: number;
}

export interface PqcMigrationPlan {
  planId: string;
  assetId: string;
  systemName: string;
  organization: string;
  existingAlgorithm: string;
  algorithmCategory: AlgorithmCategory;
  recommendedDirection: string;
  technicalNote: string;
  priority: RiskBand;
  owner: string;
  plannedDate: string;
  status: MigrationStatus;
  testingStatus: 'Not Tested' | 'In Progress' | 'Passed';
  approvalStatus: 'Pending Approval' | 'Approved' | 'Changes Requested';
  currentWorkflowStep: number;
  updatedAtMs: number;
}

export interface CryptoChangeHistoryRecord {
  changeId: string;
  assetId: string;
  systemName: string;
  previousAlgorithm: string;
  replacementAlgorithm: string;
  changedAtMs: number;
  responsibleUser: string;
  approvalStatus: string;
  migrationReason: string;
  verificationResult: string;
}

export interface TamperEvidentAuditEntry {
  auditId: string;
  sequence: number;
  timestampMs: number;
  action: string;
  actor: string;
  actorRole: UserRole;
  transactionId: string | null;
  assetId: string | null;
  outcome: 'SUCCESS' | 'REJECTED' | 'INFO';
  detail: string;
  prevHashSha256: string;
  entryHashSha256: string;
}

export interface AiFindingItem {
  findingId: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Info';
  category: 'HNDL Exposure' | 'Event Anomaly' | 'Migration Priority' | 'Cryptographic Hygiene';
  title: string;
  summary: string;
  evidence: string;
  recommendation: string;
}

export interface AiIntelligenceReport {
  generatedAtMs: number;
  engineMode: 'DETERMINISTIC_RULES_PLUS_GEMINI' | 'DETERMINISTIC_RULES';
  overallPostureSummary: string;
  anomalyCount: number;
  findings: AiFindingItem[];
  geminiNarrative: string | null;
  separationNotice: string;
}

export interface SystemStateSnapshot {
  account: BankAccountProfile;
  currentRole: UserRole;
  currentTransaction: TransactionRecord | null;
  currentToken: TransactionTokenRecord | null;
  currentPqc: PqcProtectionTrace | null;
  currentSession: CryptoSessionRecord | null;
  transactions: TransactionRecord[];
  capturedTraffic: CapturedTrafficRecord[];
  lastTamperTest: TamperSimulationResult | null;
  securityEvents: SecurityEventRecord[];
  lastQuantumExperiment: QuantumExperimentResult | null;
  cryptographicAssets: CryptographicAsset[];
  riskWeights: RiskWeightConfig;
  riskAssessments: QuantumRiskAssessment[];
  migrationPlans: PqcMigrationPlan[];
  cryptoChangeHistory: CryptoChangeHistoryRecord[];
  auditLogs: TamperEvidentAuditEntry[];
  auditChainValid: boolean;
  lastAiReport: AiIntelligenceReport | null;
  serverTimeMs: number;
  pqcProviderReady: boolean;
  qiskitAvailable: boolean;
  collectionCounts: {
    users: number;
    cryptographic_assets: number;
    quantum_risk_assessments: number;
    pqc_migration_plans: number;
    crypto_change_history: number;
    security_audit_logs: number;
    transactions: number;
    transaction_tokens: number;
    crypto_sessions: number;
    captured_demo_traffic: number;
    quantum_experiments: number;
    security_events: number;
  };
}
