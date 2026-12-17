import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Database,
  Shield,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import type { SystemStateSnapshot, UserRole } from '../../types/qshield';
import { fetchCollectionRecords } from '../../services/api';

interface SettingsResearchModuleProps {
  snapshot: SystemStateSnapshot;
  onChangeRole: (role: UserRole) => void;
}

const TRANSPARENCY_MATRIX = [
  {
    feature: 'ML-KEM-768 Key Establishment & ML-DSA-65 Signatures',
    label: 'REAL IMPLEMENTATION',
    detail: 'Executed server-side via @noble/post-quantum (FIPS 203 & FIPS 204).',
  },
  {
    feature: 'HKDF-SHA256 & AES-256-GCM Payload Encryption + AAD Binding',
    label: 'REAL IMPLEMENTATION',
    detail: 'Executed via Node.js native crypto with ephemeral keys zeroized on close.',
  },
  {
    feature: 'CSPRNG One-Time Token Engine & Server Expiry Enforcement',
    label: 'REAL IMPLEMENTATION',
    detail: 'Cryptographically random tokens stored as SHA-256 hashes; single-use invalidated.',
  },
  {
    feature: 'SHA-256 Hash-Chained Security Audit Logs & RBAC Enforcement',
    label: 'REAL IMPLEMENTATION',
    detail: 'Every state-changing endpoint checks active role and appends hash-linked logs.',
  },
  {
    feature: 'Mobile Banking Client, HNDL Wire Capture & Replay/Tamper Lab',
    label: 'SIMULATION',
    detail: 'Demonstrates Rahul Kumar ABC National Bank transfers and passive attacker capture.',
  },
  {
    feature: 'Shor’s Algorithm (N = 15) Statevector Quantum Lab',
    label: 'SIMULATION',
    detail: 'Educational 4+4 qubit statevector simulator (Qiskit unavailable in runtime).',
  },
  {
    feature: 'Organisational Cryptographic Inventory & Risk Score (0–100)',
    label: 'SIMULATION',
    detail: 'Sample multi-sector inventory + project-defined deterministic HNDL risk index.',
  },
  {
    feature: 'Automated Live Network / TLS Certificate Scanner',
    label: 'PLANNED FEATURE',
    detail: 'Not implemented in this sandbox; inventory relies on sample data, manual entry, and CSV import.',
  },
] as const;

const ROLE_CAPABILITIES: Record<UserRole, string[]> = {
  Admin: [
    'Full access to add, edit, import, and delete cryptographic inventory assets',
    'Modify Quantum Risk Assessment scoring weights',
    'Approve, complete, and verify PQC migration plans',
    'Execute banking simulations, HNDL replay/tamper tests, and reset demo',
  ],
  'Security Analyst': [
    'Add, edit, and CSV-import cryptographic inventory assets (cannot delete)',
    'Advance PQC migration plans through Assessment, Planned, and Testing',
    'Run AI Security Intelligence, HNDL Attacker Lab, and Quantum Lab',
    'Cannot modify scoring weights or approve/verify production migrations',
  ],
  Auditor: [
    'Read-only inspection of Inventory, Quantum Risk, Migration Roadmap, and Audit Logs',
    'Verify SHA-256 tamper-evident audit hash chain and collection records',
    'Blocked from mutating inventory, scoring weights, or migration approvals',
  ],
};

const COLLECTION_NAMES = [
  'cryptographic_assets',
  'quantum_risk_assessments',
  'pqc_migration_plans',
  'crypto_change_history',
  'security_audit_logs',
  'transactions',
  'transaction_tokens',
  'crypto_sessions',
  'captured_demo_traffic',
  'quantum_experiments',
  'security_events',
  'users',
] as const;

export const SettingsResearchModule: React.FC<SettingsResearchModuleProps> = ({
  snapshot,
  onChangeRole,
}) => {
  const [selectedCollection, setSelectedCollection] =
    useState<(typeof COLLECTION_NAMES)[number]>('cryptographic_assets');
  const [records, setRecords] = useState<unknown[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchCollectionRecords(selectedCollection).then((res) => {
      if (!cancelled) setRecords(res.records ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCollection, snapshot.serverTimeMs]);

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* RBAC Role Switcher */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div>
            <div className="text-xs font-semibold text-[#2563EB]">
              Settings, RBAC &amp; Research Transparency
            </div>
            <h1 className="font-display text-lg font-bold text-[#172554]">
              Role-Based Access Control &amp; Scientific Boundaries
            </h1>
          </div>

          <div
            role="group"
            aria-label="Active RBAC Role"
            className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
          >
            {(['Admin', 'Security Analyst', 'Auditor'] as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => onChangeRole(role)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  snapshot.currentRole === role
                    ? 'bg-[#172554] text-white'
                    : 'text-[#64748B] hover:text-[#172554]'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['Admin', 'Security Analyst', 'Auditor'] as UserRole[]).map((role) => {
            const active = snapshot.currentRole === role;
            return (
              <div
                key={role}
                className={`p-3 rounded-xl border ${
                  active
                    ? 'bg-[#EFF6FF]/65 border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#172554]">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCog className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    {role}
                  </span>
                  {active && <span className="text-[#2563EB]">Active Role</span>}
                </div>
                <ul className="mt-2 space-y-1 text-[11px] text-[#475569]">
                  {ROLE_CAPABILITIES[role].map((cap) => (
                    <li key={cap} className="flex items-start gap-1.5">
                      <Shield className="w-3 h-3 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Implementation Transparency Matrix */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-[#172554]">
            System Transparency Matrix (Real Implementation vs. Simulation vs. Planned)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="py-2 px-3 font-medium">Capability</th>
                <th className="py-2 px-3 font-medium">Classification</th>
                <th className="py-2 px-3 font-medium">Technical Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {TRANSPARENCY_MATRIX.map((row) => (
                <tr key={row.feature} className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-3 font-semibold text-[#172554]">{row.feature}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        row.label === 'REAL IMPLEMENTATION'
                          ? 'text-[#16A34A]'
                          : row.label === 'SIMULATION'
                            ? 'text-[#2563EB]'
                            : 'text-[#D97706]'
                      }`}
                    >
                      {row.label}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#64748B]">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Structured 12-Collection Live Data Inspector */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#172554] flex items-center gap-1.5">
            <Database className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            12 Structured Backend Collections
          </h2>
          <span className="text-[11px] text-[#16A34A] font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Private keys excluded from API responses
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COLLECTION_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedCollection(name)}
              className={`px-2.5 py-1 text-[11px] font-mono rounded-lg border cursor-pointer tabular-nums ${
                selectedCollection === name
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] text-[#172554] border-[#E2E8F0]'
              }`}
            >
              {name} ({snapshot.collectionCounts[name]})
            </button>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11px] text-[#172554] max-h-60 overflow-y-auto qshield-scroll">
          <pre className="whitespace-pre-wrap break-all">
            {JSON.stringify(records, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
