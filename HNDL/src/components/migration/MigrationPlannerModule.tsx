import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  GitBranch,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  MigrationStatus,
  PqcMigrationPlan,
  UserRole,
} from '../../types/qshield';

interface MigrationPlannerModuleProps {
  plans: PqcMigrationPlan[];
  currentRole: UserRole;
  onUpdatePlan: (
    planId: string,
    updates: {
      status?: MigrationStatus;
      testingStatus?: PqcMigrationPlan['testingStatus'];
      approvalStatus?: PqcMigrationPlan['approvalStatus'];
      owner?: string;
      plannedDate?: string;
      migrationReason?: string;
    },
  ) => Promise<{ ok: boolean; error?: string }>;
}

const TEN_STEP_WORKFLOW = [
  '1. Identify crypto assets',
  '2. Classify sensitivity & lifetime',
  '3. Assess quantum & HNDL risk',
  '4. Prioritize critical systems',
  '5. Select PQC replacement',
  '6. Plan hybrid / staged transition',
  '7. Test compatibility & perf',
  '8. Approve migration change',
  '9. Deploy & verify crypto',
  '10. Monitor & audit continuously',
];

const STATUS_OPTIONS: MigrationStatus[] = [
  'Not Started',
  'Assessment',
  'Planned',
  'Testing',
  'Approved',
  'Migrated',
  'Verified',
];

export const MigrationPlannerModule: React.FC<MigrationPlannerModuleProps> = ({
  plans,
  currentRole,
  onUpdatePlan,
}) => {
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const completed = plans.filter(
    (p) => p.status === 'Migrated' || p.status === 'Verified',
  ).length;
  const inProgress = plans.filter(
    (p) =>
      p.status === 'Assessment' ||
      p.status === 'Planned' ||
      p.status === 'Testing' ||
      p.status === 'Approved',
  ).length;
  const pct = plans.length > 0 ? Math.round((completed / plans.length) * 100) : 0;

  async function handleChange(
    planId: string,
    updates: {
      status?: MigrationStatus;
      testingStatus?: PqcMigrationPlan['testingStatus'];
      approvalStatus?: PqcMigrationPlan['approvalStatus'];
    },
  ) {
    setFeedback(null);
    const res = await onUpdatePlan(planId, updates);
    if (res.ok) {
      setFeedback({ type: 'ok', text: `Updated migration plan ${planId}.` });
    } else {
      setFeedback({ type: 'err', text: res.error ?? 'Action blocked by RBAC policy.' });
    }
  }

  function handleDownloadReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      framework: 'Q-SHIELD AI PQC Migration Planner',
      summary: {
        totalSystems: plans.length,
        completedOrVerified: completed,
        inProgress,
        notStarted: Math.max(0, plans.length - completed - inProgress),
        completionPercentage: pct,
      },
      plans,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qshield-pqc-migration-report.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#2563EB]">
              Module 3 · PQC Migration Planner
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#0D9488] font-medium">
              10-Step Post-Quantum Transition Workflow
            </span>
          </div>
          <h1 className="font-display text-lg font-bold text-[#172554] mt-0.5">
            Post-Quantum Cryptography Migration Roadmap
          </h1>
          <p className="text-xs text-[#64748B]">
            Track testing, approval, and rollout status across prioritised systems. Approval and completion require Admin role.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#172554] hover:bg-[#1E3A8A] rounded-lg cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Download Migration Report
        </button>
      </div>

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Algorithm Role Clarification + Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-[#EFF6FF]/65 border border-[#BFDBFE] rounded-xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-[#172554] space-y-1">
            <div className="font-semibold">Correct PQC Algorithm Mapping</div>
            <p className="text-[#475569] leading-relaxed">
              <strong className="text-[#172554]">ML-KEM (FIPS 203)</strong> replaces RSA/ECDH for quantum-resistant key establishment.{' '}
              <strong className="text-[#172554]">ML-DSA (FIPS 204)</strong> replaces RSA/ECDSA for digital signatures and authentication receipts.{' '}
              <strong className="text-[#172554]">AES-256-GCM</strong> remains the symmetric authenticated encryption layer and is NOT replaced by ML-KEM.
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#172554] flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              Overall Rollout Progress
            </span>
            <span className="font-mono font-bold text-[#16A34A] tabular-nums">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden my-2">
            <div
              className="h-full bg-[#16A34A] rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-[11px] text-[#64748B] tabular-nums">
            {completed} Migrated/Verified · {inProgress} Active ·{' '}
            {Math.max(0, plans.length - completed - inProgress)} Not Started
          </div>
        </div>
      </div>

      {/* 10-Step Workflow Reference */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
        <div className="text-xs font-semibold text-[#172554]">
          10-Step Organisational Migration Lifecycle
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TEN_STEP_WORKFLOW.map((step, i) => {
            const reachedCount = plans.filter((p) => p.currentWorkflowStep >= i + 1).length;
            return (
              <div
                key={step}
                className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px]"
              >
                <div className="font-medium text-[#172554] leading-tight">{step}</div>
                <div className="mt-1 font-mono text-[10px] text-[#2563EB] tabular-nums">
                  {reachedCount}/{plans.length} systems
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Roadmap Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="py-2.5 px-3 font-medium">System</th>
                <th className="py-2.5 px-3 font-medium">Existing → Recommended PQC</th>
                <th className="py-2.5 px-3 font-medium">Priority</th>
                <th className="py-2.5 px-3 font-medium">Owner / Target Date</th>
                <th className="py-2.5 px-3 font-medium">Testing</th>
                <th className="py-2.5 px-3 font-medium">Approval</th>
                <th className="py-2.5 px-3 font-medium">Workflow Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {plans.map((plan) => {
                const isAuditor = currentRole === 'Auditor';
                const isAnalyst = currentRole === 'Security Analyst';
                return (
                  <tr key={plan.planId} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#172554]">{plan.systemName}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {plan.organization} · Step {plan.currentWorkflowStep}/10
                      </div>
                    </td>
                    <td className="py-2.5 px-3 max-w-[260px]">
                      <div className="font-mono text-[#DC2626] text-[11px]">
                        {plan.existingAlgorithm}
                      </div>
                      <div className="font-semibold text-[#0D9488] text-[11px] mt-0.5">
                        → {plan.recommendedDirection}
                      </div>
                      <div className="text-[10.5px] text-[#64748B] truncate" title={plan.technicalNote}>
                        {plan.technicalNote}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-semibold ${
                          plan.priority === 'Critical'
                            ? 'text-[#DC2626]'
                            : plan.priority === 'High'
                              ? 'text-[#D97706]'
                              : plan.priority === 'Medium'
                                ? 'text-[#2563EB]'
                                : 'text-[#16A34A]'
                        }`}
                      >
                        {plan.priority}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-[#172554]">{plan.owner}</div>
                      <div className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {plan.plannedDate}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Testing status for ${plan.systemName}`}
                        disabled={isAuditor}
                        value={plan.testingStatus}
                        onChange={(e) =>
                          handleChange(plan.planId, {
                            testingStatus: e.target.value as PqcMigrationPlan['testingStatus'],
                          })
                        }
                        className="px-2 py-1 text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md disabled:opacity-50"
                      >
                        <option value="Not Tested">Not Tested</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Passed">Passed</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Approval status for ${plan.systemName}`}
                        disabled={currentRole !== 'Admin'}
                        value={plan.approvalStatus}
                        onChange={(e) =>
                          handleChange(plan.planId, {
                            approvalStatus: e.target.value as PqcMigrationPlan['approvalStatus'],
                          })
                        }
                        className="px-2 py-1 text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md disabled:opacity-50"
                      >
                        <option value="Pending Approval">Pending Approval</option>
                        <option value="Approved">Approved</option>
                        <option value="Changes Requested">Changes Requested</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label={`Migration status for ${plan.systemName}`}
                          disabled={isAuditor}
                          value={plan.status}
                          onChange={(e) =>
                            handleChange(plan.planId, {
                              status: e.target.value as MigrationStatus,
                            })
                          }
                          className="px-2 py-1 text-[11px] font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-md disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((st) => {
                            const adminOnly =
                              st === 'Approved' || st === 'Migrated' || st === 'Verified';
                            return (
                              <option key={st} value={st} disabled={isAnalyst && adminOnly}>
                                {st}
                              </option>
                            );
                          })}
                        </select>
                        {(plan.status === 'Migrated' || plan.status === 'Verified') && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#16A34A] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
