import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  CryptographicAsset,
  QuantumRiskAssessment,
  RiskWeightConfig,
  UserRole,
} from '../../types/qshield';

interface QuantumRiskModuleProps {
  assets: CryptographicAsset[];
  assessments: QuantumRiskAssessment[];
  weights: RiskWeightConfig;
  currentRole: UserRole;
  onUpdateWeights: (weights: RiskWeightConfig) => Promise<{ ok: boolean; error?: string }>;
}

export const QuantumRiskModule: React.FC<QuantumRiskModuleProps> = ({
  assets,
  assessments,
  weights,
  currentRole,
  onUpdateWeights,
}) => {
  const sorted = [...assessments].sort((a, b) => b.score - a.score);
  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.assessmentId ?? '');
  const [draftWeights, setDraftWeights] = useState<RiskWeightConfig>(weights);
  const [weightMessage, setWeightMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraftWeights(weights);
  }, [weights]);

  useEffect(() => {
    if (!sorted.some((s) => s.assessmentId === selectedId) && sorted[0]) {
      setSelectedId(sorted[0].assessmentId);
    }
  }, [assessments, selectedId, sorted]);

  const selected = sorted.find((s) => s.assessmentId === selectedId) ?? sorted[0] ?? null;

  const avgScore =
    sorted.length > 0
      ? Math.round(sorted.reduce((sum, r) => sum + r.score, 0) / sorted.length)
      : 0;
  const criticalCount = sorted.filter((r) => r.riskBand === 'Critical').length;
  const highCount = sorted.filter((r) => r.riskBand === 'High').length;
  const mediumLowCount = sorted.filter(
    (r) => r.riskBand === 'Medium' || r.riskBand === 'Low',
  ).length;

  const sectors = ['Banking', 'Government', 'Healthcare', 'Utilities'] as const;
  const sensitivities = ['Restricted', 'Confidential', 'Internal', 'Public'] as const;

  const weightSum =
    draftWeights.algorithmVulnerability +
    draftWeights.dataSensitivity +
    draftWeights.confidentialityLifetime +
    draftWeights.hndlExposure +
    draftWeights.systemCriticality +
    draftWeights.complexityAndDependency;

  async function handleSaveWeights(e: React.FormEvent) {
    e.preventDefault();
    setWeightMessage(null);
    const res = await onUpdateWeights(draftWeights);
    setWeightMessage(
      res.ok
        ? 'Updated risk model weights and recalculated all system scores.'
        : (res.error ?? 'Only Admin role can modify scoring weights.'),
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#2563EB]">
              Module 2 · Quantum Risk Assessment Engine
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#0D9488] font-medium">
              Project-Defined Assessment Score (0–100, Not NIST/ISO Certified)
            </span>
          </div>
          <h1 className="font-display text-lg font-bold text-[#172554] mt-0.5">
            Deterministic HNDL &amp; Cryptographic Exposure Scoring
          </h1>
          <p className="text-xs text-[#64748B]">
            Evaluates algorithm vulnerability, sensitivity, confidentiality lifetime, HNDL exposure, criticality, and migration complexity.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] font-semibold tabular-nums">
            Critical (80–100): {criticalCount}
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] font-semibold tabular-nums">
            High (60–79): {highCount}
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#172554] font-semibold tabular-nums">
            Avg Score: {avgScore}/100
          </div>
        </div>
      </div>

      {/* Distribution + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Risk Band Distribution
            </h2>
            <span className="text-[11px] text-[#64748B] tabular-nums">
              {sorted.length} systems evaluated
            </span>
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'Critical (80–100)', count: criticalCount, color: '#DC2626' },
              { label: 'High (60–79)', count: highCount, color: '#D97706' },
              {
                label: 'Medium / Low (0–59)',
                count: mediumLowCount,
                color: '#16A34A',
              },
            ].map((row) => {
              const pct = sorted.length > 0 ? Math.round((row.count / sorted.length) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#172554]">{row.label}</span>
                    <span className="font-mono text-[#64748B] tabular-nums">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#64748B] flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Low (0–29) · Medium (30–59) · High (60–79) · Critical (80–100). Weights are normalized automatically to 100%.
            </span>
          </div>
        </div>

        {/* Sector × Sensitivity Heatmap */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            Sector × Data Sensitivity Risk Heatmap
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-[#64748B]">
                  <th className="py-1.5 px-2 text-left font-medium">Sector</th>
                  {sensitivities.map((s) => (
                    <th key={s} className="py-1.5 px-2 text-center font-medium">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sectors.map((sec) => (
                  <tr key={sec} className="border-t border-[#E2E8F0]">
                    <td className="py-2 px-2 font-medium text-[#172554]">{sec}</td>
                    {sensitivities.map((sens) => {
                      const matchedAssets = assets.filter(
                        (a) => a.sector === sec && a.dataSensitivity === sens,
                      );
                      const matchedScores = matchedAssets
                        .map((a) => sorted.find((r) => r.assetId === a.assetId)?.score ?? 0)
                        .filter((n) => n > 0);
                      const maxScore =
                        matchedScores.length > 0 ? Math.max(...matchedScores) : null;
                      const cellStyle =
                        maxScore === null
                          ? 'bg-[#F8FAFC] text-[#94A3B8]'
                          : maxScore >= 80
                            ? 'bg-[#FEF2F2] text-[#991B1B] font-semibold'
                            : maxScore >= 60
                              ? 'bg-[#FFFBEB] text-[#92400E] font-semibold'
                              : maxScore >= 30
                                ? 'bg-[#EFF6FF] text-[#1E40AF] font-medium'
                                : 'bg-[#F0FDF4] text-[#166534] font-medium';
                      return (
                        <td key={sens} className="p-1.5">
                          <div
                            className={`rounded-lg py-2 px-2 text-center tabular-nums border border-[#E2E8F0] ${cellStyle}`}
                          >
                            {maxScore !== null
                              ? `${maxScore} (${matchedAssets.length})`
                              : '—'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* System Ranking + Selected Factor Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#172554]">
              System Priority Ranking
            </h2>
            <span className="text-[11px] text-[#64748B]">Click a row to inspect factor weights</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2 px-3 font-medium">Rank</th>
                  <th className="py-2 px-3 font-medium">System</th>
                  <th className="py-2 px-3 font-medium">Algorithm</th>
                  <th className="py-2 px-3 font-medium">Score</th>
                  <th className="py-2 px-3 font-medium">Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {sorted.map((item, idx) => (
                  <tr
                    key={item.assessmentId}
                    onClick={() => setSelectedId(item.assessmentId)}
                    className={`cursor-pointer transition-colors ${
                      selected?.assessmentId === item.assessmentId
                        ? 'bg-[#EFF6FF]'
                        : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono text-[#64748B] tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#172554]">{item.systemName}</div>
                      <div className="text-[11px] text-[#64748B]">{item.organization}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#172554]">{item.algorithm}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#172554] tabular-nums">
                      {item.score}/100
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-semibold ${
                          item.riskBand === 'Critical'
                            ? 'text-[#DC2626]'
                            : item.riskBand === 'High'
                              ? 'text-[#D97706]'
                              : item.riskBand === 'Medium'
                                ? 'text-[#2563EB]'
                                : 'text-[#16A34A]'
                        }`}
                      >
                        {item.riskBand}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Factor Contribution Breakdown + Configurable Weights */}
        <div className="lg:col-span-5 space-y-4">
          {selected && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#172554]">
                    {selected.systemName}
                  </h2>
                  <div className="text-[11px] text-[#64748B]">
                    {selected.algorithm} · {selected.organization}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-bold text-[#172554] tabular-nums">
                    {selected.score}/100
                  </div>
                  <div className="text-[11px] font-semibold text-[#DC2626]">
                    {selected.riskBand} Risk
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {selected.factors.map((f) => (
                  <div key={f.factor} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#172554]">
                        {f.factor} <span className="text-[#64748B]">({f.inputSummary})</span>
                      </span>
                      <span className="font-mono text-[#172554] tabular-nums">
                        +{f.pointsContributed} / {f.maxPoints}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full bg-[#2563EB] rounded-full"
                        style={{
                          width: `${
                            f.maxPoints > 0
                              ? Math.min(100, Math.round((f.pointsContributed / f.maxPoints) * 100))
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#172554] space-y-1">
                <div className="font-semibold">Assessment Explanation</div>
                <p className="text-[11px] text-[#64748B]">{selected.explanation}</p>
                <div className="font-semibold pt-1">Recommended Next Action</div>
                <p className="text-[11px] text-[#0D9488] font-medium">
                  {selected.recommendedAction}
                </p>
              </div>
            </div>
          )}

          {/* Configurable Weights (Admin Only) */}
          <form
            onSubmit={handleSaveWeights}
            className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[#7C3AED]" aria-hidden="true" />
                Configurable Scoring Weights
              </h2>
              <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
                Sum: {weightSum}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {(
                [
                  ['algorithmVulnerability', 'Algorithm Vuln (%)'],
                  ['dataSensitivity', 'Data Sensitivity (%)'],
                  ['confidentialityLifetime', 'Lifetime (%)'],
                  ['hndlExposure', 'HNDL Exposure (%)'],
                  ['systemCriticality', 'Criticality (%)'],
                  ['complexityAndDependency', 'Complexity (%)'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="space-y-1">
                  <span className="text-[11px] text-[#64748B]">{label}</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    disabled={currentRole !== 'Admin'}
                    value={draftWeights[key]}
                    onChange={(e) =>
                      setDraftWeights({
                        ...draftWeights,
                        [key]: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-2 py-1 border border-[#E2E8F0] rounded-lg font-mono tabular-nums disabled:bg-[#F8FAFC]"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#64748B] flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-[#D97706]" aria-hidden="true" />
                {currentRole === 'Admin'
                  ? 'Admin access active'
                  : 'Switch to Admin in Settings to edit weights'}
              </span>
              <button
                type="submit"
                disabled={currentRole !== 'Admin'}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#172554] hover:bg-[#1E3A8A] disabled:opacity-45 rounded-lg cursor-pointer whitespace-nowrap"
              >
                Apply Weights
              </button>
            </div>
            {weightMessage && (
              <div className="text-[11px] text-[#2563EB] font-medium">{weightMessage}</div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
