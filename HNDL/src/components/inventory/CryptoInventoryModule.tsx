import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AlgorithmCategory,
  CryptographicAsset,
  DataSensitivityLevel,
  MigrationStatus,
  QuantumRiskAssessment,
  SectorType,
  UserRole,
} from '../../types/qshield';

interface CryptoInventoryModuleProps {
  assets: CryptographicAsset[];
  assessments: QuantumRiskAssessment[];
  currentRole: UserRole;
  onAddAsset: (asset: Partial<CryptographicAsset>) => Promise<{ ok: boolean; error?: string }>;
  onUpdateAsset: (
    assetId: string,
    updates: Partial<CryptographicAsset>,
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteAsset: (assetId: string) => Promise<{ ok: boolean; error?: string }>;
  onImportCsv: (csvText: string) => Promise<{ ok: boolean; importedCount: number; error?: string }>;
}

const SAMPLE_CSV = `organization,sector,systemName,applicationName,algorithm,algorithmCategory,keySizeOrParams,usagePurpose,dataSensitivity,confidentialityLifetimeYears,owner,migrationStatus
Metro Health Network,Healthcare,Radiology PACS Gateway,DICOM Secure Transfer,RSA-2048,Key Establishment,2048-bit,Medical imaging key transport,Restricted,30,Dr. Kavita Rao,Not Started
National Power Grid,Utilities,Substation Telemetry VPN,SCADA Control Link,ECDH P-256,Key Establishment,256-bit curve,Grid control key exchange,Restricted,15,R. Deshmukh,Assessment`;

function csvSafeCell(value: string | number): string {
  const s = String(value ?? '');
  const trimmed = s.trimStart();
  const safe =
    trimmed.startsWith('=') ||
    trimmed.startsWith('+') ||
    trimmed.startsWith('-') ||
    trimmed.startsWith('@')
      ? `'${s}`
      : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const CryptoInventoryModule: React.FC<CryptoInventoryModuleProps> = ({
  assets,
  assessments,
  currentRole,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onImportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<CryptographicAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CryptographicAsset | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);

  const [formState, setFormState] = useState<{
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
  }>({
    organization: 'ABC National Bank',
    sector: 'Banking',
    systemName: '',
    applicationName: '',
    algorithm: 'RSA-2048',
    algorithmCategory: 'Key Establishment',
    keySizeOrParams: '2048-bit',
    usagePurpose: 'TLS key exchange / API authentication',
    dataSensitivity: 'Restricted',
    confidentialityLifetimeYears: 15,
    hndlExposureLevel: 'High',
    systemCriticality: 'Mission-Critical',
    migrationComplexity: 'Medium',
    externalDependencies: true,
    owner: 'Security Architecture Team',
    migrationStatus: 'Not Started',
  });

  const canModify = currentRole === 'Admin' || currentRole === 'Security Analyst';
  const canDelete = currentRole === 'Admin';

  const riskByAssetId = useMemo(() => {
    const map = new Map<string, QuantumRiskAssessment>();
    for (const r of assessments) {
      map.set(r.assetId, r);
    }
    return map;
  }, [assessments]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      const risk = riskByAssetId.get(a.assetId);
      if (sectorFilter !== 'ALL' && a.sector !== sectorFilter) return false;
      if (riskFilter !== 'ALL' && risk?.riskBand !== riskFilter) return false;
      if (!q) return true;
      return (
        a.systemName.toLowerCase().includes(q) ||
        a.applicationName.toLowerCase().includes(q) ||
        a.organization.toLowerCase().includes(q) ||
        a.algorithm.toLowerCase().includes(q) ||
        a.owner.toLowerCase().includes(q)
      );
    });
  }, [assets, search, sectorFilter, riskFilter, riskByAssetId]);

  const vulnCounts = useMemo(() => {
    return {
      shorVulnerable: assets.filter(
        (a) => a.vulnerabilityClass === 'Quantum-Vulnerable (Shor)',
      ).length,
      pqcStandard: assets.filter(
        (a) => a.vulnerabilityClass === 'Post-Quantum Algorithm (NIST Standardized)',
      ).length,
      symmetricStrong: assets.filter(
        (a) =>
          a.vulnerabilityClass === 'Symmetric Protection (Grover-Resistant at 256-bit)',
      ).length,
    };
  }, [assets]);

  function openAddModal() {
    setEditingAsset(null);
    setFormState({
      organization: 'ABC National Bank',
      sector: 'Banking',
      systemName: '',
      applicationName: '',
      algorithm: 'RSA-2048',
      algorithmCategory: 'Key Establishment',
      keySizeOrParams: '2048-bit',
      usagePurpose: 'Key transport / session setup',
      dataSensitivity: 'Restricted',
      confidentialityLifetimeYears: 15,
      hndlExposureLevel: 'High',
      systemCriticality: 'Mission-Critical',
      migrationComplexity: 'Medium',
      externalDependencies: true,
      owner: 'Platform Security Lead',
      migrationStatus: 'Not Started',
    });
    setFormOpen(true);
  }

  function openEditModal(asset: CryptographicAsset) {
    setEditingAsset(asset);
    setFormState({
      organization: asset.organization,
      sector: asset.sector,
      systemName: asset.systemName,
      applicationName: asset.applicationName,
      algorithm: asset.algorithm,
      algorithmCategory: asset.algorithmCategory,
      keySizeOrParams: asset.keySizeOrParams,
      usagePurpose: asset.usagePurpose,
      dataSensitivity: asset.dataSensitivity,
      confidentialityLifetimeYears: asset.confidentialityLifetimeYears,
      hndlExposureLevel: asset.hndlExposureLevel,
      systemCriticality: asset.systemCriticality,
      migrationComplexity: asset.migrationComplexity,
      externalDependencies: asset.externalDependencies,
      owner: asset.owner,
      migrationStatus: asset.migrationStatus,
    });
    setFormOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = editingAsset
      ? await onUpdateAsset(editingAsset.assetId, formState)
      : await onAddAsset(formState);
    if (res.ok) {
      setFormOpen(false);
      setFeedback({
        type: 'ok',
        text: editingAsset
          ? `Updated ${formState.systemName} and recalculated quantum risk score.`
          : `Added ${formState.systemName} to cryptographic inventory.`,
      });
    } else {
      setFeedback({ type: 'err', text: res.error ?? 'Operation failed.' });
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const res = await onDeleteAsset(deleteTarget.assetId);
    setDeleteTarget(null);
    if (res.ok) {
      setFeedback({ type: 'ok', text: `Deleted asset ${deleteTarget.systemName}.` });
    } else {
      setFeedback({ type: 'err', text: res.error ?? 'Delete rejected.' });
    }
  }

  async function handleImportCsvSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await onImportCsv(csvText);
    if (res.ok) {
      setCsvModalOpen(false);
      setFeedback({
        type: 'ok',
        text: `Imported ${res.importedCount} cryptographic assets from CSV.`,
      });
    } else {
      setFeedback({ type: 'err', text: res.error ?? 'CSV import failed.' });
    }
  }

  function handleExportCsv() {
    const headers = [
      'assetId',
      'organization',
      'sector',
      'systemName',
      'applicationName',
      'algorithm',
      'algorithmCategory',
      'keySizeOrParams',
      'usagePurpose',
      'dataSensitivity',
      'confidentialityLifetimeYears',
      'owner',
      'migrationStatus',
      'vulnerabilityClass',
    ];
    const rows = filteredAssets.map((a) =>
      [
        a.assetId,
        a.organization,
        a.sector,
        a.systemName,
        a.applicationName,
        a.algorithm,
        a.algorithmCategory,
        a.keySizeOrParams,
        a.usagePurpose,
        a.dataSensitivity,
        a.confidentialityLifetimeYears,
        a.owner,
        a.migrationStatus,
        a.vulnerabilityClass,
      ]
        .map(csvSafeCell)
        .join(','),
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qshield-cryptographic-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header & Controls */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#2563EB]">Module 1 · Cryptographic Inventory</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="text-[#D97706] font-medium">
              Sample Inventory Data + Manual / CSV Input (No automated live network scanner)
            </span>
          </div>
          <h1 className="font-display text-lg font-bold text-[#172554] mt-0.5">
            Crypto Inventory &amp; Discovery
          </h1>
          <p className="text-xs text-[#64748B]">
            Catalogue algorithms across banking, government, healthcare, and utilities to identify Shor-vulnerable dependencies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canModify}
            onClick={() => setCsvModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] disabled:opacity-50 border border-[#E2E8F0] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172554] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            disabled={!canModify}
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Asset
          </button>
        </div>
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
            aria-label="Dismiss message"
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Usage Stats + Shor Vulnerability Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
            <div className="text-[11px] text-[#64748B]">Shor-Vulnerable</div>
            <div className="mt-1 font-display text-xl font-bold text-[#DC2626] tabular-nums">
              {vulnCounts.shorVulnerable}
            </div>
            <div className="text-[11px] text-[#64748B]">RSA / ECC / DH</div>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
            <div className="text-[11px] text-[#64748B]">NIST PQC Adopted</div>
            <div className="mt-1 font-display text-xl font-bold text-[#16A34A] tabular-nums">
              {vulnCounts.pqcStandard}
            </div>
            <div className="text-[11px] text-[#64748B]">ML-KEM / ML-DSA</div>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
            <div className="text-[11px] text-[#64748B]">Symmetric 256-bit</div>
            <div className="mt-1 font-display text-xl font-bold text-[#0D9488] tabular-nums">
              {vulnCounts.symmetricStrong}
            </div>
            <div className="text-[11px] text-[#64748B]">AES-256 / SHA-256</div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#EFF6FF]/65 border border-[#BFDBFE] rounded-xl p-3.5 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-[#172554] leading-relaxed">
            <span className="font-semibold">Why RSA &amp; ECC require inventory priority: </span>
            Shor&apos;s algorithm solves integer factorization (RSA) and discrete logarithms (ECDH/ECDSA) in polynomial time on a fault-tolerant quantum computer, enabling retroactive decryption of archived traffic. AES-256-GCM remains viable against known quantum attacks (Grover halves key strength to ~128-bit effective security).
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search system, application, organization, algorithm, or owner…"
            aria-label="Search cryptographic inventory"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172554] focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <select
          aria-label="Filter by sector"
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172554]"
        >
          <option value="ALL">All Sectors</option>
          <option value="Banking">Banking</option>
          <option value="Government">Government</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Utilities">Utilities</option>
        </select>

        <select
          aria-label="Filter by risk band"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172554]"
        >
          <option value="ALL">All Risk Bands</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="py-2.5 px-3 font-medium">System &amp; Application</th>
                <th className="py-2.5 px-3 font-medium">Org / Sector</th>
                <th className="py-2.5 px-3 font-medium">Algorithm &amp; Params</th>
                <th className="py-2.5 px-3 font-medium">Usage &amp; Classification</th>
                <th className="py-2.5 px-3 font-medium">Sensitivity / Life</th>
                <th className="py-2.5 px-3 font-medium">Risk</th>
                <th className="py-2.5 px-3 font-medium">Migration</th>
                <th className="py-2.5 px-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredAssets.map((asset) => {
                const risk = riskByAssetId.get(asset.assetId);
                return (
                  <tr key={asset.assetId} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#172554]">{asset.systemName}</div>
                      <div className="text-[11px] text-[#64748B]">{asset.applicationName}</div>
                      <div className="text-[10px] font-mono text-[#94A3B8]">
                        {asset.assetId} · {asset.owner}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="text-[#172554] font-medium">{asset.organization}</div>
                      <div className="text-[11px] text-[#64748B]">{asset.sector}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-semibold text-[#172554]">{asset.algorithm}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {asset.algorithmCategory} · {asset.keySizeOrParams}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 max-w-[230px]">
                      <div className="text-[#172554] truncate" title={asset.usagePurpose}>
                        {asset.usagePurpose}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          asset.vulnerabilityClass.includes('Vulnerable')
                            ? 'text-[#DC2626]'
                            : asset.vulnerabilityClass.includes('Post-Quantum')
                              ? 'text-[#16A34A]'
                              : 'text-[#0D9488]'
                        }`}
                      >
                        {asset.vulnerabilityClass}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      <div className="text-[#172554] font-medium">{asset.dataSensitivity}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {asset.confidentialityLifetimeYears} yrs retention
                      </div>
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      <div className="font-mono font-bold text-[#172554]">
                        {risk ? `${risk.score}/100` : '—'}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          risk?.riskBand === 'Critical'
                            ? 'text-[#DC2626]'
                            : risk?.riskBand === 'High'
                              ? 'text-[#D97706]'
                              : risk?.riskBand === 'Medium'
                                ? 'text-[#2563EB]'
                                : 'text-[#16A34A]'
                        }`}
                      >
                        {risk?.riskBand ?? '—'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[#172554] font-medium whitespace-nowrap">
                      {asset.migrationStatus}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!canModify}
                          onClick={() => openEditModal(asset)}
                          aria-label={`Edit ${asset.systemName}`}
                          className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#172554] hover:bg-[#EFF6FF] disabled:opacity-40 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={!canDelete}
                          onClick={() => setDeleteTarget(asset)}
                          aria-label={`Delete ${asset.systemName}`}
                          className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredAssets.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#64748B]">
                    No cryptographic assets match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Asset Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingAsset ? 'Edit Cryptographic Asset' : 'Add Cryptographic Asset'}
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleFormSubmit}
            className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-display text-base font-bold text-[#172554]">
                {editingAsset ? `Edit Asset (${editingAsset.assetId})` : 'Add Cryptographic Asset'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close dialog"
                className="p-1 text-[#64748B] hover:text-[#172554] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Organization</span>
                <input
                  required
                  value={formState.organization}
                  onChange={(e) => setFormState({ ...formState, organization: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Sector</span>
                <select
                  value={formState.sector}
                  onChange={(e) =>
                    setFormState({ ...formState, sector: e.target.value as SectorType })
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                >
                  <option value="Banking">Banking</option>
                  <option value="Government">Government</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Utilities">Utilities</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">System Name</span>
                <input
                  required
                  placeholder="e.g. Core Banking Gateway"
                  value={formState.systemName}
                  onChange={(e) => setFormState({ ...formState, systemName: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Application Name</span>
                <input
                  required
                  placeholder="e.g. Mobile Payments API"
                  value={formState.applicationName}
                  onChange={(e) => setFormState({ ...formState, applicationName: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Cryptographic Algorithm</span>
                <input
                  required
                  placeholder="e.g. RSA-2048, ECDH P-256, ML-KEM-768, AES-256-GCM"
                  value={formState.algorithm}
                  onChange={(e) => setFormState({ ...formState, algorithm: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Algorithm Category</span>
                <select
                  value={formState.algorithmCategory}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      algorithmCategory: e.target.value as AlgorithmCategory,
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                >
                  <option value="Key Establishment">Key Establishment</option>
                  <option value="Digital Signature">Digital Signature</option>
                  <option value="Symmetric Encryption">Symmetric Encryption</option>
                  <option value="Hash / KDF">Hash / KDF</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Key Size / Parameter Set</span>
                <input
                  value={formState.keySizeOrParams}
                  onChange={(e) => setFormState({ ...formState, keySizeOrParams: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">Data Sensitivity</span>
                <select
                  value={formState.dataSensitivity}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      dataSensitivity: e.target.value as DataSensitivityLevel,
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                >
                  <option value="Restricted">Restricted</option>
                  <option value="Confidential">Confidential</option>
                  <option value="Internal">Internal</option>
                  <option value="Public">Public</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">
                  Confidentiality Lifetime (Years)
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formState.confidentialityLifetimeYears}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      confidentialityLifetimeYears: Number(e.target.value) || 5,
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg tabular-nums"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium text-[#172554]">System Owner</span>
                <input
                  value={formState.owner}
                  onChange={(e) => setFormState({ ...formState, owner: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#172554]">Usage Purpose</span>
                <input
                  value={formState.usagePurpose}
                  onChange={(e) => setFormState({ ...formState, usagePurpose: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-[#64748B] border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                {editingAsset ? 'Save Changes' : 'Add to Inventory'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Asset Deletion"
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-5 space-y-4 shadow-xl">
            <h2 className="font-display text-base font-bold text-[#172554]">
              Confirm Asset Removal
            </h2>
            <p className="text-xs text-[#64748B]">
              Remove <span className="font-semibold text-[#172554]">{deleteTarget.systemName}</span> ({deleteTarget.algorithm}) from the organisational cryptographic inventory? This action will be recorded in the hash-chained audit log.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 text-xs font-medium text-[#64748B] border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {csvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import Inventory CSV"
          className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleImportCsvSubmit}
            className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h2 className="font-display text-base font-bold text-[#172554]">
                Import Cryptographic Inventory CSV
              </h2>
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                aria-label="Close CSV dialog"
                className="p-1 text-[#64748B] hover:text-[#172554] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#64748B]">
              Paste CSV rows or load a local CSV file. Each imported system is automatically evaluated by the Quantum Risk Assessment Engine.
            </p>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then((txt) => setCsvText(txt));
              }}
              className="text-xs text-[#64748B]"
            />
            <textarea
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-2.5 text-[11px] font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-[#64748B] border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                Import Assets
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
