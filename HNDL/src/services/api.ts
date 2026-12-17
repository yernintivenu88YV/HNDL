import type {
  AiIntelligenceReport,
  CryptographicAsset,
  MigrationStatus,
  PqcMigrationPlan,
  QuantumExperimentResult,
  RiskWeightConfig,
  SystemStateSnapshot,
  TamperSimulationResult,
  TokenValiditySeconds,
  UserRole,
} from '../types/qshield';

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json();
  return data as T;
}

function roleHeaders(role?: UserRole): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (role) {
    headers['x-qshield-role'] = role;
  }
  return headers;
}

export async function fetchSystemState(): Promise<SystemStateSnapshot> {
  const res = await fetch('/api/state');
  if (!res.ok) {
    throw new Error('Failed to fetch Q-SHIELD system state.');
  }
  return parseJson<SystemStateSnapshot>(res);
}

export async function setActiveRole(
  role: UserRole,
): Promise<{ ok: boolean; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/role', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  return parseJson(res);
}

export async function initiateTransfer(payload: {
  amountInr: number;
  beneficiaryName: string;
  beneficiaryAccount: string;
  ifsc: string;
  description: string;
  validitySeconds: TokenValiditySeconds;
  autoAuthorize: boolean;
}): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/transactions/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function authorizePendingTransfer(
  transactionId: string,
  token?: string,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/transactions/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactionId, token }),
  });
  return parseJson(res);
}

export async function expireTokenEarlyDemo(
  tokenId?: string,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/tokens/expire-demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tokenId }),
  });
  return parseJson(res);
}

export async function attemptAttackerReplay(
  captureId?: string,
  targetTransactionId?: string,
): Promise<{
  ok: boolean;
  rejected: boolean;
  reason: string;
  snapshot: SystemStateSnapshot;
}> {
  const res = await fetch('/api/attacker/replay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ captureId, targetTransactionId }),
  });
  return parseJson(res);
}

export async function simulateTampering(
  originalAmountInr: number = 5000,
  tamperedAmountInr: number = 50000,
): Promise<{
  ok: boolean;
  result: TamperSimulationResult;
  snapshot: SystemStateSnapshot;
}> {
  const res = await fetch('/api/attacker/tamper', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ originalAmountInr, tamperedAmountInr }),
  });
  return parseJson(res);
}

export async function runQuantumExperiment(
  baseA: number = 7,
  shots: number = 1024,
): Promise<{ experiment: QuantumExperimentResult; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/quantum/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ baseA, shots }),
  });
  return parseJson(res);
}

export async function addCryptographicAsset(
  asset: Partial<CryptographicAsset>,
  role?: UserRole,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/inventory/assets', {
    method: 'POST',
    headers: roleHeaders(role),
    body: JSON.stringify(asset),
  });
  return parseJson(res);
}

export async function updateCryptographicAsset(
  assetId: string,
  updates: Partial<CryptographicAsset>,
  role?: UserRole,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch(`/api/inventory/assets/${encodeURIComponent(assetId)}`, {
    method: 'PUT',
    headers: roleHeaders(role),
    body: JSON.stringify(updates),
  });
  return parseJson(res);
}

export async function deleteCryptographicAsset(
  assetId: string,
  role?: UserRole,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch(`/api/inventory/assets/${encodeURIComponent(assetId)}`, {
    method: 'DELETE',
    headers: roleHeaders(role),
  });
  return parseJson(res);
}

export async function importInventoryCsv(
  csvText: string,
  role?: UserRole,
): Promise<{
  ok: boolean;
  importedCount: number;
  error?: string;
  snapshot: SystemStateSnapshot;
}> {
  const res = await fetch('/api/inventory/import-csv', {
    method: 'POST',
    headers: roleHeaders(role),
    body: JSON.stringify({ csvText }),
  });
  return parseJson(res);
}

export async function updateRiskWeights(
  weights: RiskWeightConfig,
  role?: UserRole,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch('/api/risk/weights', {
    method: 'PUT',
    headers: roleHeaders(role),
    body: JSON.stringify(weights),
  });
  return parseJson(res);
}

export async function updateMigrationPlan(
  planId: string,
  updates: {
    status?: MigrationStatus;
    testingStatus?: PqcMigrationPlan['testingStatus'];
    approvalStatus?: PqcMigrationPlan['approvalStatus'];
    owner?: string;
    plannedDate?: string;
    migrationReason?: string;
  },
  role?: UserRole,
): Promise<{ ok: boolean; error?: string; snapshot: SystemStateSnapshot }> {
  const res = await fetch(`/api/migration/${encodeURIComponent(planId)}`, {
    method: 'PUT',
    headers: roleHeaders(role),
    body: JSON.stringify(updates),
  });
  return parseJson(res);
}

export async function runAiSecurityAnalysis(): Promise<{
  report: AiIntelligenceReport;
  snapshot: SystemStateSnapshot;
}> {
  const res = await fetch('/api/ai/analyze', {
    method: 'POST',
  });
  return parseJson(res);
}

export async function resetDemoEnvironment(): Promise<{
  ok: boolean;
  snapshot: SystemStateSnapshot;
}> {
  const res = await fetch('/api/demo/reset', {
    method: 'POST',
  });
  return parseJson(res);
}

export async function fetchCollectionRecords(
  name: string,
): Promise<{ collection: string; records: unknown[] }> {
  const res = await fetch(`/api/collections/${encodeURIComponent(name)}`);
  return parseJson(res);
}
