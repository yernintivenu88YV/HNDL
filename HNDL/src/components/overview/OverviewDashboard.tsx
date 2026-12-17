import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  GitBranch,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { NavSectionId, SystemStateSnapshot } from '../../types/qshield';

interface OverviewDashboardProps {
  snapshot: SystemStateSnapshot;
  onNavigate: (section: NavSectionId) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  snapshot,
  onNavigate,
}) => {
  const assets = snapshot.cryptographicAssets;
  const assessments = snapshot.riskAssessments;
  const plans = snapshot.migrationPlans;

  const totalAssets = assets.length;
  const quantumVulnerableCount = assets.filter(
    (a) => a.vulnerabilityClass === 'Quantum-Vulnerable (Shor)',
  ).length;
  const highCriticalCount = assessments.filter(
    (r) => r.riskBand === 'High' || r.riskBand === 'Critical',
  ).length;
  const completedMigrations = plans.filter(
    (p) => p.status === 'Migrated' || p.status === 'Verified',
  ).length;
  const pendingMigrations = Math.max(0, plans.length - completedMigrations);
  const migrationPct =
    plans.length > 0 ? Math.round((completedMigrations / plans.length) * 100) : 0;

  const highestRisk = [...assessments].sort((a, b) => b.score - a.score).slice(0, 4);
  const recentEvents = snapshot.securityEvents.slice(0, 6);

  // Algorithm category breakdown
  const categories = [
    'Key Establishment',
    'Digital Signature',
    'Symmetric Encryption',
    'Hash / KDF',
  ] as const;
  const categoryStats = categories.map((cat) => ({
    label: cat,
    count: assets.filter((a) => a.algorithmCategory === cat).length,
  }));

  // Risk distribution
  const riskBands = [
    { label: 'Critical', color: '#DC2626', count: assessments.filter((r) => r.riskBand === 'Critical').length },
    { label: 'High', color: '#D97706', count: assessments.filter((r) => r.riskBand === 'High').length },
    { label: 'Medium', color: '#2563EB', count: assessments.filter((r) => r.riskBand === 'Medium').length },
    { label: 'Low', color: '#16A34A', count: assessments.filter((r) => r.riskBand === 'Low').length },
  ];

  // Migration stage buckets
  const migrationStages = [
    { label: 'Not Started / Assessment', count: plans.filter((p) => p.status === 'Not Started' || p.status === 'Assessment').length, color: '#64748B' },
    { label: 'Planned / Testing', count: plans.filter((p) => p.status === 'Planned' || p.status === 'Testing').length, color: '#2563EB' },
    { label: 'Approved', count: plans.filter((p) => p.status === 'Approved').length, color: '#7C3AED' },
    { label: 'Migrated / Verified', count: plans.filter((p) => p.status === 'Migrated' || p.status === 'Verified').length, color: '#16A34A' },
  ];

  const kpis = [
    {
      label: 'Total Cryptographic Assets',
      value: String(totalAssets),
      sub: 'Across 4 sectors (Sample Inventory)',
      icon: Database,
      accent: 'text-[#2563EB]',
      target: 'inventory' as NavSectionId,
    },
    {
      label: 'Quantum-Vulnerable Assets',
      value: String(quantumVulnerableCount),
      sub: 'RSA / ECC exposed to Shor’s algorithm',
      icon: ShieldAlert,
      accent: 'text-[#DC2626]',
      target: 'inventory' as NavSectionId,
    },
    {
      label: 'High / Critical Risk Assets',
      value: String(highCriticalCount),
      sub: 'Score ≥ 60 on project risk index',
      icon: AlertTriangle,
      accent: 'text-[#D97706]',
      target: 'risk' as NavSectionId,
    },
    {
      label: 'PQC Migration Completed',
      value: String(completedMigrations),
      sub: 'Migrated or Verified systems',
      icon: CheckCircle2,
      accent: 'text-[#16A34A]',
      target: 'migration' as NavSectionId,
    },
    {
      label: 'Migration Pending',
      value: String(pendingMigrations),
      sub: 'Awaiting testing, approval, or rollout',
      icon: GitBranch,
      accent: 'text-[#7C3AED]',
      target: 'migration' as NavSectionId,
    },
    {
      label: 'HNDL Exposure Status',
      value: snapshot.capturedTraffic.length > 0 ? `${snapshot.capturedTraffic.length} Captured` : 'Protected',
      sub: 'ML-KEM-768 + AES-256-GCM active',
      icon: ShieldCheck,
      accent: 'text-[#0D9488]',
      target: 'attacker' as NavSectionId,
    },
    {
      label: 'Security Events',
      value: String(snapshot.securityEvents.length),
      sub: snapshot.auditChainValid ? 'SHA-256 audit chain verified' : 'Chain alert',
      icon: Activity,
      accent: 'text-[#172554]',
      target: 'agility' as NavSectionId,
    },
    {
      label: 'Migration Progress',
      value: `${migrationPct}%`,
      sub: `${completedMigrations} of ${plans.length} plans completed`,
      icon: Layers,
      accent: 'text-[#2563EB]',
      target: 'migration' as NavSectionId,
    },
  ];

  const topActionItems = highestRisk.slice(0, 3).map((item) => ({
    id: item.assessmentId,
    title: `${item.systemName} (${item.algorithm})`,
    detail: item.recommendedAction,
    score: item.score,
    band: item.riskBand,
  }));

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 lg:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#2563EB]">
            <span>Q-SHIELD AI Organisational Security Overview</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#0D9488]">REAL PQC + DEMO RISK FRAMEWORK</span>
          </div>
          <h1 className="font-display text-lg lg:text-xl font-bold text-[#172554] tracking-tight">
            Harvest-Now-Decrypt-Later Audit &amp; Post-Quantum Migration Posture
          </h1>
          <p className="text-xs text-[#64748B] max-w-3xl">
            Unified view across organisational cryptographic inventory, deterministic quantum risk scoring, PQC migration roadmaps, and real-time ML-KEM-768 transaction protection.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" aria-hidden="true" />
            AI Security Intelligence
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Open Live Transaction Simulator
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 8 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="text-left bg-white border border-[#E2E8F0] hover:border-[#BFDBFE] rounded-xl p-4 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#64748B]">{kpi.label}</span>
                <Icon className={`w-4 h-4 ${kpi.accent} shrink-0`} aria-hidden="true" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-[#172554] tabular-nums">
                {kpi.value}
              </div>
              <div className="mt-1 text-[11px] text-[#64748B] truncate">{kpi.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Charts Row: Algorithm Distribution, Risk Distribution, Migration Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Algorithm Distribution */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              Algorithm Category Distribution
            </h2>
            <span className="text-[11px] text-[#64748B] tabular-nums">{totalAssets} assets</span>
          </div>
          <div className="space-y-2.5">
            {categoryStats.map((item) => {
              const pct = totalAssets > 0 ? Math.round((item.count / totalAssets) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#172554] font-medium">{item.label}</span>
                    <span className="font-mono text-[#64748B] tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              Quantum Risk Distribution
            </h2>
            <span className="text-[11px] text-[#64748B]">Project Risk Index</span>
          </div>
          <div className="space-y-2.5">
            {riskBands.map((band) => {
              const pct = assessments.length > 0 ? Math.round((band.count / assessments.length) * 100) : 0;
              return (
                <div key={band.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#172554] font-medium">{band.label}</span>
                    <span className="font-mono text-[#64748B] tabular-nums">
                      {band.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: band.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Migration Progress */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              PQC Migration Pipeline
            </h2>
            <span className="text-[11px] font-semibold text-[#16A34A] tabular-nums">
              {migrationPct}% Complete
            </span>
          </div>
          <div className="space-y-2.5">
            {migrationStages.map((st) => {
              const pct = plans.length > 0 ? Math.round((st.count / plans.length) * 100) : 0;
              return (
                <div key={st.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#172554] font-medium">{st.label}</span>
                    <span className="font-mono text-[#64748B] tabular-nums">
                      {st.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: st.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Highest-Risk Systems, Recommended Next Actions, Recent Security Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              Highest-Risk Systems
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('risk')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Inspect Risk Model
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {highestRisk.map((r) => (
              <div key={r.assessmentId} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#172554] truncate">
                    {r.systemName}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate">
                    {r.organization} · {r.algorithm}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-bold text-[#172554] tabular-nums">
                    {r.score}/100
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      r.riskBand === 'Critical'
                        ? 'text-[#DC2626]'
                        : r.riskBand === 'High'
                          ? 'text-[#D97706]'
                          : 'text-[#2563EB]'
                    }`}
                  >
                    {r.riskBand}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              Recommended Next Actions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('migration')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Open Roadmap
            </button>
          </div>
          <div className="space-y-2.5">
            {topActionItems.map((action) => (
              <div
                key={action.id}
                className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#172554]">
                  <span className="truncate">{action.title}</span>
                  <span className="font-mono text-[11px] text-[#DC2626] tabular-nums shrink-0">
                    {action.score} pts
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-snug">{action.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              Recent Security Events
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('agility')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Audit Logs
            </button>
          </div>
          <div className="space-y-2">
            {recentEvents.map((ev) => (
              <div key={ev.id} className="text-[11px] border-b border-[#F1F5F9] pb-1.5 last:border-b-0">
                <div className="flex items-center justify-between text-[#64748B] font-mono text-[10px]">
                  <span>{ev.category}</span>
                  <span className="tabular-nums">{ev.timeFormatted}</span>
                </div>
                <div className="text-[#172554] leading-snug mt-0.5 line-clamp-2">
                  {ev.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
