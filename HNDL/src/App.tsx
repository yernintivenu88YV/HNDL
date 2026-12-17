import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Atom,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  GitBranch,
  History,
  LayoutDashboard,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Swords,
} from 'lucide-react';
import type {
  CryptographicAsset,
  MigrationStatus,
  NavSectionId,
  PqcMigrationPlan,
  RiskWeightConfig,
  SystemStateSnapshot,
  TokenValiditySeconds,
  UserRole,
} from './types/qshield';
import {
  addCryptographicAsset,
  attemptAttackerReplay,
  authorizePendingTransfer,
  deleteCryptographicAsset,
  expireTokenEarlyDemo,
  fetchSystemState,
  importInventoryCsv,
  initiateTransfer,
  resetDemoEnvironment,
  runAiSecurityAnalysis,
  runQuantumExperiment,
  setActiveRole,
  simulateTampering,
  updateCryptographicAsset,
  updateMigrationPlan,
  updateRiskWeights,
} from './services/api';
import { TopHeader } from './components/layout/TopHeader';
import { LiveTransactionMonitor } from './components/security/LiveTransactionMonitor';
import { TokenEngineModule } from './components/security/TokenEngineModule';
import { SessionLifecycleBar } from './components/security/SessionLifecycleBar';
import { PqcProtectionModule } from './components/security/PqcProtectionModule';
import { QuantumCircuitLab } from './components/quantum/QuantumCircuitLab';
import { HndlAttackerLab } from './components/attacker/HndlAttackerLab';
import { LiveEventMonitor } from './components/security/LiveEventMonitor';
import { MobileBankingPhone } from './components/banking/MobileBankingPhone';
import { CollectionsDocsModal } from './components/security/CollectionsDocsModal';
import { OverviewDashboard } from './components/overview/OverviewDashboard';
import { CryptoInventoryModule } from './components/inventory/CryptoInventoryModule';
import { QuantumRiskModule } from './components/risk/QuantumRiskModule';
import { MigrationPlannerModule } from './components/migration/MigrationPlannerModule';
import { CryptoAgilityAuditModule } from './components/agility/CryptoAgilityAuditModule';
import { AiIntelligenceModule } from './components/ai/AiIntelligenceModule';
import { SettingsResearchModule } from './components/settings/SettingsResearchModule';

type WorkbenchTab = 'pqc' | 'quantum' | 'attacker';
type MobileViewportTab = 'security' | 'banking';

const NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'Crypto Inventory', icon: Database },
  { id: 'risk', label: 'Quantum Risk Assessment', icon: ShieldAlert },
  { id: 'migration', label: 'PQC Migration Planner', icon: GitBranch },
  { id: 'agility', label: 'Crypto-Agility & Audit', icon: History },
  { id: 'transactions', label: 'Transaction Security', icon: Activity },
  { id: 'attacker', label: 'HNDL Attacker Lab', icon: Swords },
  { id: 'quantum', label: 'Quantum Lab', icon: Atom },
  { id: 'ai', label: 'AI Security Intelligence', icon: Sparkles },
  { id: 'settings', label: 'Settings & Research', icon: Settings2 },
];

export default function App() {
  const [snapshot, setSnapshot] = useState<SystemStateSnapshot | null>(null);
  const [activeNav, setActiveNav] = useState<NavSectionId>('transactions');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [validitySeconds, setValiditySeconds] =
    useState<TokenValiditySeconds>(60);
  const [activeWorkbenchTab, setActiveWorkbenchTab] =
    useState<WorkbenchTab>('pqc');
  const [mobileTab, setMobileTab] = useState<MobileViewportTab>('security');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [quantumRunning, setQuantumRunning] = useState(false);
  const [aiRunning, setAiRunning] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const loadState = useCallback(async () => {
    try {
      const data = await fetchSystemState();
      setSnapshot(data);
    } catch (err) {
      console.error('Failed to sync state:', err);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    const ticker = setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    if (
      snapshot?.currentToken &&
      (snapshot.currentToken.status === 'ACTIVE' ||
        snapshot.currentToken.status === 'GENERATED')
    ) {
      const syncTimer = setInterval(() => {
        loadState();
      }, 2000);
      return () => clearInterval(syncTimer);
    }
  }, [snapshot?.currentToken?.tokenId, snapshot?.currentToken?.status, loadState]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  async function handleToggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframe contexts
    }
  }

  async function handleSubmitTransfer(payload: {
    amountInr: number;
    beneficiaryName: string;
    beneficiaryAccount: string;
    ifsc: string;
    description: string;
    autoAuthorize: boolean;
  }): Promise<boolean> {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await initiateTransfer({
        ...payload,
        validitySeconds,
      });
      setSnapshot(res.snapshot);
      if (!res.ok) {
        setServerError(res.error ?? 'Transaction rejected.');
        return false;
      }
      return true;
    } catch {
      setServerError('Network error communicating with Q-SHIELD server.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAuthorizePending(
    transactionId: string,
    token?: string,
  ): Promise<boolean> {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await authorizePendingTransfer(transactionId, token);
      setSnapshot(res.snapshot);
      if (!res.ok) {
        setServerError(res.error ?? 'Authorization rejected.');
        return false;
      }
      return true;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFastForwardExpiry() {
    const res = await expireTokenEarlyDemo(snapshot?.currentToken?.tokenId);
    setSnapshot(res.snapshot);
  }

  async function handleAttemptReplay(captureId?: string) {
    const res = await attemptAttackerReplay(captureId);
    setSnapshot(res.snapshot);
  }

  async function handleSimulateTampering(orig = 5000, tampered = 50000) {
    const res = await simulateTampering(orig, tampered);
    setSnapshot(res.snapshot);
  }

  async function handleRunQuantum(baseA: number) {
    setQuantumRunning(true);
    try {
      const res = await runQuantumExperiment(baseA, 1024);
      setSnapshot(res.snapshot);
    } finally {
      setQuantumRunning(false);
    }
  }

  async function handleResetDemo() {
    setServerError(null);
    const res = await resetDemoEnvironment();
    setSnapshot(res.snapshot);
  }

  async function handleChangeRole(role: UserRole) {
    const res = await setActiveRole(role);
    setSnapshot(res.snapshot);
  }

  async function handleAddAsset(asset: Partial<CryptographicAsset>) {
    const res = await addCryptographicAsset(asset, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, error: res.error };
  }

  async function handleUpdateAsset(
    assetId: string,
    updates: Partial<CryptographicAsset>,
  ) {
    const res = await updateCryptographicAsset(assetId, updates, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, error: res.error };
  }

  async function handleDeleteAsset(assetId: string) {
    const res = await deleteCryptographicAsset(assetId, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, error: res.error };
  }

  async function handleImportCsv(csvText: string) {
    const res = await importInventoryCsv(csvText, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, importedCount: res.importedCount, error: res.error };
  }

  async function handleUpdateWeights(weights: RiskWeightConfig) {
    const res = await updateRiskWeights(weights, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, error: res.error };
  }

  async function handleUpdateMigrationPlan(
    planId: string,
    updates: {
      status?: MigrationStatus;
      testingStatus?: PqcMigrationPlan['testingStatus'];
      approvalStatus?: PqcMigrationPlan['approvalStatus'];
      owner?: string;
      plannedDate?: string;
      migrationReason?: string;
    },
  ) {
    const res = await updateMigrationPlan(planId, updates, snapshot?.currentRole);
    setSnapshot(res.snapshot);
    return { ok: res.ok, error: res.error };
  }

  async function handleRunAiAnalysis() {
    setAiRunning(true);
    try {
      const res = await runAiSecurityAnalysis();
      setSnapshot(res.snapshot);
    } finally {
      setAiRunning(false);
    }
  }

  if (!snapshot) {
    return (
      <div className="h-screen w-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-2">
          <ShieldCheck className="w-8 h-8 text-[#2563EB] mx-auto" aria-hidden="true" />
          <div className="font-display text-sm font-semibold text-[#172554]">
            Initializing Q-SHIELD AI Platform…
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F8FAFC] flex flex-col">
      <TopHeader
        pqcReady={snapshot.pqcProviderReady}
        qiskitAvailable={snapshot.qiskitAvailable}
        eventCount={snapshot.securityEvents.length}
        currentRole={snapshot.currentRole}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenDocs={() => setDocsOpen(true)}
        onResetDemo={handleResetDemo}
        onFocusEvents={() => {
          setActiveNav('transactions');
          setMobileTab('security');
        }}
        onOpenRoleSettings={() => setActiveNav('settings')}
      />

      {/* Mobile Horizontal Navigation (< 1024px) */}
      <nav
        aria-label="Primary sections mobile"
        className="lg:hidden bg-white border-b border-[#E2E8F0] px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0 qshield-scroll"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#172554] text-white'
                  : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Body: Left Navigation Rail + Active Workspace */}
      <div className="flex-1 min-h-0 flex">
        {/* Desktop 10-Item Left Navigation Rail */}
        <aside
          aria-label="Q-SHIELD Platform Navigation"
          className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E2E8F0] transition-all duration-150 ${
            navCollapsed ? 'w-14' : 'w-56'
          }`}
        >
          <div className="flex-1 overflow-y-auto p-2 space-y-1 qshield-scroll">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#172554] text-white'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#172554]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {!navCollapsed && (
                    <span className="truncate text-left">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setNavCollapsed((c) => !c)}
              aria-label={navCollapsed ? 'Expand navigation rail' : 'Collapse navigation rail'}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs text-[#64748B] hover:text-[#172554] bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] cursor-pointer"
            >
              {navCollapsed ? (
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Active View Content */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          {activeNav === 'transactions' ? (
            <>
              {/* Mobile Split Switcher on Transaction Security */}
              <div className="md:hidden bg-white border-b border-[#E2E8F0] px-3 py-2 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileTab('security')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                    mobileTab === 'security'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F8FAFC] text-[#172554] border border-[#E2E8F0]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Quantum Security
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('banking')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                    mobileTab === 'banking'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F8FAFC] text-[#172554] border border-[#E2E8F0]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  Banking Simulator
                </button>
              </div>

              {/* Preserved 72% / 28% Split-Screen Transaction Security + Mobile Banking Phone */}
              <main className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[minmax(0,62fr)_minmax(330px,38fr)] xl:grid-cols-[minmax(0,72fr)_minmax(340px,28fr)]">
                <section
                  aria-label="Q-SHIELD Quantum Security Engine"
                  className={`${
                    mobileTab === 'security' ? 'flex' : 'hidden md:flex'
                  } flex-col min-h-0 overflow-y-auto p-3.5 lg:p-4 gap-3 qshield-scroll`}
                >
                  {/* Row 1: Module A + Module B */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 shrink-0">
                    <div className="xl:col-span-7 flex flex-col gap-3">
                      <LiveTransactionMonitor
                        transaction={snapshot.currentTransaction}
                        token={snapshot.currentToken}
                        session={snapshot.currentSession}
                        pqc={snapshot.currentPqc}
                      />
                      <SessionLifecycleBar session={snapshot.currentSession} />
                    </div>

                    <div className="xl:col-span-5 flex">
                      <div className="w-full">
                        <TokenEngineModule
                          token={snapshot.currentToken}
                          validitySeconds={validitySeconds}
                          nowMs={nowMs}
                          onChangeValidity={setValiditySeconds}
                          onFastForwardExpiry={handleFastForwardExpiry}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Tabbed PQC / Quantum / HNDL Workbench + Live Event Monitor */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 flex-1 min-h-[380px]">
                    <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-col min-h-0">
                      <div
                        role="tablist"
                        aria-label="Security Engine Modules"
                        className="flex flex-wrap items-center gap-1.5 pb-2.5 mb-2.5 border-b border-[#E2E8F0] shrink-0"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeWorkbenchTab === 'pqc'}
                          onClick={() => setActiveWorkbenchTab('pqc')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            activeWorkbenchTab === 'pqc'
                              ? 'bg-[#172554] text-white'
                              : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#172554] border border-[#E2E8F0]'
                          }`}
                        >
                          <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                          PQC Protection Engine
                        </button>

                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeWorkbenchTab === 'quantum'}
                          onClick={() => setActiveWorkbenchTab('quantum')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            activeWorkbenchTab === 'quantum'
                              ? 'bg-[#7C3AED] text-white'
                              : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#172554] border border-[#E2E8F0]'
                          }`}
                        >
                          <Atom className="w-3.5 h-3.5" aria-hidden="true" />
                          Quantum Lab (Shor)
                        </button>

                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeWorkbenchTab === 'attacker'}
                          onClick={() => setActiveWorkbenchTab('attacker')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                            activeWorkbenchTab === 'attacker'
                              ? 'bg-[#DC2626] text-white'
                              : 'bg-[#F8FAFC] text-[#64748B] hover:text-[#172554] border border-[#E2E8F0]'
                          }`}
                        >
                          <Swords className="w-3.5 h-3.5" aria-hidden="true" />
                          HNDL Attacker Lab ({snapshot.capturedTraffic.length})
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto pr-1 qshield-scroll">
                        {activeWorkbenchTab === 'pqc' && (
                          <PqcProtectionModule pqc={snapshot.currentPqc} />
                        )}
                        {activeWorkbenchTab === 'quantum' && (
                          <QuantumCircuitLab
                            experiment={snapshot.lastQuantumExperiment}
                            running={quantumRunning}
                            onRunExperiment={handleRunQuantum}
                          />
                        )}
                        {activeWorkbenchTab === 'attacker' && (
                          <HndlAttackerLab
                            capturedTraffic={snapshot.capturedTraffic}
                            lastTamperTest={snapshot.lastTamperTest}
                            onAttemptReplay={handleAttemptReplay}
                            onSimulateTampering={handleSimulateTampering}
                          />
                        )}
                      </div>
                    </div>

                    <div className="xl:col-span-4 min-h-0">
                      <LiveEventMonitor events={snapshot.securityEvents} />
                    </div>
                  </div>
                </section>

                {/* RIGHT PANEL: Preserved Rahul's Mobile Banking Transaction Simulator */}
                <aside
                  aria-label="Mobile Banking Simulator Panel"
                  className={`${
                    mobileTab === 'banking' ? 'flex' : 'hidden md:flex'
                  } bg-[#EFF6FF]/65 border-l border-[#E2E8F0] p-3 lg:p-4 items-center justify-center min-h-0 overflow-hidden`}
                >
                  <MobileBankingPhone
                    account={snapshot.account}
                    currentTransaction={snapshot.currentTransaction}
                    currentToken={snapshot.currentToken}
                    currentSession={snapshot.currentSession}
                    currentPqc={snapshot.currentPqc}
                    transactions={snapshot.transactions}
                    validitySeconds={validitySeconds}
                    nowMs={nowMs}
                    submitting={submitting}
                    serverError={serverError}
                    onClearError={() => setServerError(null)}
                    onSubmitTransfer={handleSubmitTransfer}
                    onAuthorizePending={handleAuthorizePending}
                  />
                </aside>
              </main>
            </>
          ) : (
            <main className="flex-1 min-h-0 overflow-y-auto qshield-scroll">
              {activeNav === 'overview' && (
                <OverviewDashboard snapshot={snapshot} onNavigate={setActiveNav} />
              )}
              {activeNav === 'inventory' && (
                <CryptoInventoryModule
                  assets={snapshot.cryptographicAssets}
                  assessments={snapshot.riskAssessments}
                  currentRole={snapshot.currentRole}
                  onAddAsset={handleAddAsset}
                  onUpdateAsset={handleUpdateAsset}
                  onDeleteAsset={handleDeleteAsset}
                  onImportCsv={handleImportCsv}
                />
              )}
              {activeNav === 'risk' && (
                <QuantumRiskModule
                  assets={snapshot.cryptographicAssets}
                  assessments={snapshot.riskAssessments}
                  weights={snapshot.riskWeights}
                  currentRole={snapshot.currentRole}
                  onUpdateWeights={handleUpdateWeights}
                />
              )}
              {activeNav === 'migration' && (
                <MigrationPlannerModule
                  plans={snapshot.migrationPlans}
                  currentRole={snapshot.currentRole}
                  onUpdatePlan={handleUpdateMigrationPlan}
                />
              )}
              {activeNav === 'agility' && (
                <CryptoAgilityAuditModule
                  changeHistory={snapshot.cryptoChangeHistory}
                  auditLogs={snapshot.auditLogs}
                  auditChainValid={snapshot.auditChainValid}
                />
              )}
              {activeNav === 'attacker' && (
                <div className="p-4 lg:p-6 max-w-[1440px] mx-auto">
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 lg:p-5">
                    <HndlAttackerLab
                      capturedTraffic={snapshot.capturedTraffic}
                      lastTamperTest={snapshot.lastTamperTest}
                      onAttemptReplay={handleAttemptReplay}
                      onSimulateTampering={handleSimulateTampering}
                    />
                  </div>
                </div>
              )}
              {activeNav === 'quantum' && (
                <div className="p-4 lg:p-6 max-w-[1440px] mx-auto">
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 lg:p-5">
                    <QuantumCircuitLab
                      experiment={snapshot.lastQuantumExperiment}
                      running={quantumRunning}
                      onRunExperiment={handleRunQuantum}
                    />
                  </div>
                </div>
              )}
              {activeNav === 'ai' && (
                <AiIntelligenceModule
                  report={snapshot.lastAiReport}
                  running={aiRunning}
                  onRunAnalysis={handleRunAiAnalysis}
                />
              )}
              {activeNav === 'settings' && (
                <SettingsResearchModule
                  snapshot={snapshot}
                  onChangeRole={handleChangeRole}
                />
              )}
            </main>
          )}
        </div>
      </div>

      <CollectionsDocsModal
        open={docsOpen}
        snapshot={snapshot}
        onClose={() => setDocsOpen(false)}
      />
    </div>
  );
}
