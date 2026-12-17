import React from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Info,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { AiIntelligenceReport } from '../../types/qshield';

interface AiIntelligenceModuleProps {
  report: AiIntelligenceReport | null;
  running: boolean;
  onRunAnalysis: () => void;
}

export const AiIntelligenceModule: React.FC<AiIntelligenceModuleProps> = ({
  report,
  running,
  onRunAnalysis,
}) => {
  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#7C3AED]">
              AI Security Intelligence
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#0D9488] font-medium">
              Evidence-Grounded Risk &amp; Event Analyzer
            </span>
          </div>
          <h1 className="font-display text-lg font-bold text-[#172554] mt-0.5">
            AI-Assisted Cryptographic Posture &amp; Anomaly Analysis
          </h1>
          <p className="text-xs text-[#64748B]">
            Analyzes actual inventory records, quantum risk scores, migration plans, and live security events without inventing synthetic metrics.
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={onRunAnalysis}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {running ? 'Analyzing Posture…' : 'Run AI Security Analysis'}
        </button>
      </div>

      {!report ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#7C3AED] mx-auto" aria-hidden="true" />
          <div className="font-display text-sm font-semibold text-[#172554]">
            Ready to Analyze Organisational Posture
          </div>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Click &ldquo;Run AI Security Analysis&rdquo; to evaluate HNDL exposure, pending RSA/ECC migrations, and transaction security anomalies.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172554] flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-[#7C3AED]" aria-hidden="true" />
                  Overall Posture Summary
                </span>
                <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                  {new Date(report.generatedAtMs).toLocaleTimeString()} ·{' '}
                  {report.engineMode === 'DETERMINISTIC_RULES_PLUS_GEMINI'
                    ? 'Deterministic Rules + Gemini'
                    : 'Deterministic Rule Engine'}
                </span>
              </div>
              <p className="text-sm text-[#172554] leading-relaxed">
                {report.overallPostureSummary}
              </p>
              {report.geminiNarrative && (
                <div className="mt-2 p-3 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-xs text-[#4C1D95] space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    Executive Intelligence Brief
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">
                    {report.geminiNarrative}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-xs text-[#64748B]">Detected Attack / Anomaly Signals</div>
                <div className="mt-1 font-display text-3xl font-bold text-[#172554] tabular-nums">
                  {report.anomalyCount}
                </div>
                <div className="text-[11px] text-[#64748B]">
                  Replays, tampering tests, and expired token rejections
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] flex items-start gap-2">
                <Info className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{report.separationNotice}</span>
              </div>
            </div>
          </div>

          {/* Evidence-Backed Findings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {report.findings.map((finding) => {
              const sevColor =
                finding.severity === 'Critical'
                  ? 'border-[#FECACA] bg-[#FEF2F2]/40'
                  : finding.severity === 'High'
                    ? 'border-[#FDE68A] bg-[#FFFBEB]/40'
                    : 'border-[#E2E8F0] bg-white';
              const SevIcon =
                finding.severity === 'Critical'
                  ? ShieldAlert
                  : finding.severity === 'High'
                    ? AlertTriangle
                    : CheckCircle2;
              const iconColor =
                finding.severity === 'Critical'
                  ? 'text-[#DC2626]'
                  : finding.severity === 'High'
                    ? 'text-[#D97706]'
                    : 'text-[#16A34A]';

              return (
                <div
                  key={finding.findingId}
                  className={`border rounded-xl p-4 space-y-2 ${sevColor}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SevIcon className={`w-4 h-4 ${iconColor} shrink-0`} aria-hidden="true" />
                      <h2 className="font-display text-sm font-semibold text-[#172554]">
                        {finding.title}
                      </h2>
                    </div>
                    <span className="text-[11px] font-semibold text-[#64748B] whitespace-nowrap">
                      {finding.severity} · {finding.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#172554] leading-relaxed">{finding.summary}</p>
                  <div className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[11px] font-mono text-[#475569]">
                    Evidence: {finding.evidence}
                  </div>
                  <div className="text-xs text-[#0D9488] font-medium">
                    Action: {finding.recommendation}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
