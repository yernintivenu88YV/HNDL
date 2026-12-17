import React from 'react';
import {
  CheckCircle2,
  EyeOff,
  FileSignature,
  Key,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type { PqcProtectionTrace } from '../../types/qshield';

interface PqcProtectionModuleProps {
  pqc: PqcProtectionTrace | null;
}

export const PqcProtectionModule: React.FC<PqcProtectionModuleProps> = ({
  pqc,
}) => {
  const isReal = pqc?.mode === 'REAL_NODE_CRYPTO';

  const steps = [
    {
      step: '01',
      title: 'Server ML-KEM-768 Keypair',
      status: pqc?.keypairGenerated ? 'Generated (1,184B PK)' : 'Standby',
      done: Boolean(pqc?.keypairGenerated),
    },
    {
      step: '02',
      title: 'Client Receives Public Key',
      status: pqc ? pqc.serverPublicKeyHexPreview : 'Awaiting transfer',
      done: Boolean(pqc),
    },
    {
      step: '03',
      title: 'ML-KEM Encapsulation',
      status: pqc?.encapsulationStatus ?? 'PENDING',
      done: pqc?.encapsulationStatus === 'ESTABLISHED',
    },
    {
      step: '04',
      title: 'Encapsulated Ciphertext Sent',
      status: pqc ? pqc.encapsulatedCiphertextHexPreview : '1,088B KEM CT',
      done: Boolean(pqc),
    },
    {
      step: '05',
      title: 'Server Decapsulation',
      status: pqc?.decapsulationStatus ?? 'PENDING',
      done: pqc?.decapsulationStatus === 'VERIFIED',
    },
    {
      step: '06',
      title: 'HKDF-SHA256 Key Derivation',
      status: pqc ? `FP: ${pqc.sessionKeyFingerprint}…` : 'PENDING',
      done: pqc?.hkdfStatus === 'DERIVED',
    },
    {
      step: '07',
      title: 'AES-256-GCM Encryption',
      status: pqc?.aesGcmStatus.replace(/_/g, ' ') ?? 'PENDING',
      done: pqc?.aesGcmStatus === 'ENCRYPTED_AND_AUTHENTICATED',
    },
    {
      step: '08',
      title: 'ML-DSA-65 Auth Signature',
      status: pqc
        ? `${pqc.mldsaSignatureStatus.replace(/_/g, ' ')} (${pqc.mldsaSignatureBytes}B)`
        : 'PENDING',
      done: pqc?.mldsaSignatureStatus === 'SIGNED_AND_VERIFIED',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#172554]">
            PQC Protection Engine (FIPS 203 &amp; FIPS 204)
          </h3>
          <p className="text-[11px] text-[#64748B]">
            Real server-side ML-KEM-768 key establishment + HKDF-SHA256 + AES-256-GCM + ML-DSA-65
          </p>
        </div>
        <span
          className={`text-xs font-semibold ${
            isReal ? 'text-[#16A34A]' : 'text-[#2563EB]'
          }`}
        >
          {isReal ? 'REAL CRYPTO EXECUTED' : 'ENGINE READY'}
        </span>
      </div>

      {/* 8-Step Flow Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((item) => (
          <div
            key={item.step}
            className={`p-2.5 rounded-lg border transition-colors ${
              item.done
                ? 'bg-[#FFFFFF] border-[#BFDBFE]'
                : 'bg-[#F8FAFC] border-[#E2E8F0]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold text-[#2563EB] tabular-nums">
                Step {item.step}
              </span>
              {item.done ? (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Key className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
              )}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#172554] leading-snug">
              {item.title}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[#64748B] truncate tabular-nums">
              {item.status}
            </div>
          </div>
        ))}
      </div>

      {/* Cryptographic Telemetry & Ciphertext Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172554]">
            <Lock className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
            <span>AES-256-GCM Authenticated Payload</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="truncate">
              <span className="text-[#64748B]">96-bit IV:</span>{' '}
              <span className="font-mono text-[#172554] tabular-nums">
                {pqc ? `${pqc.aesIvHex.slice(0, 12)}…` : '—'}
              </span>
            </div>
            <div className="truncate">
              <span className="text-[#64748B]">128-bit Tag:</span>{' '}
              <span className="font-mono text-[#172554] tabular-nums">
                {pqc ? `${pqc.aesAuthTagHex.slice(0, 12)}…` : '—'}
              </span>
            </div>
          </div>
          <div className="p-2 rounded bg-white border border-[#E2E8F0] font-mono text-[10.5px] text-[#172554] break-all max-h-14 overflow-y-auto qshield-scroll">
            {pqc
              ? pqc.encryptedPayloadBase64
              : 'Initiate a transfer on the right phone simulator to observe real AES-256-GCM ciphertext.'}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172554]">
            <FileSignature className="w-3.5 h-3.5 text-[#7C3AED]" aria-hidden="true" />
            <span>ML-DSA-65 Receipt &amp; Key Boundary</span>
          </div>
          <div className="text-[11px] text-[#64748B] font-mono truncate">
            Sig Preview: {pqc ? pqc.mldsaSignaturePreviewHex : 'Awaiting transaction'}
          </div>
          <div className="flex items-start gap-2 pt-1 text-[11px] text-[#172554]">
            <EyeOff className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {pqc?.privateKeyExposurePolicy ??
                'Private KEM/DSA keys and derived AES-256 keys are never exposed to the browser or stored in client storage.'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#16A34A]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Receiver AES-GCM Tag Match:{' '}
              {pqc ? (pqc.decryptedVerificationMatch ? 'Verified' : 'Failed') : 'Standby'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
