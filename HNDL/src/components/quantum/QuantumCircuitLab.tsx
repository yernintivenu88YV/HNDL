import React, { useState } from 'react';
import { Atom, Code2, Play, Sparkles, Info } from 'lucide-react';
import type { QuantumExperimentResult } from '../../types/qshield';
import { ALLOWED_BASES_FOR_15 } from '../../lib/quantumSimulator';

interface QuantumCircuitLabProps {
  experiment: QuantumExperimentResult | null;
  running: boolean;
  onRunExperiment: (baseA: number) => void;
}

export const QuantumCircuitLab: React.FC<QuantumCircuitLabProps> = ({
  experiment,
  running,
  onRunExperiment,
}) => {
  const [selectedBaseA, setSelectedBaseA] = useState<number>(
    experiment?.coprimeBaseA ?? 7,
  );
  const [showQiskitCode, setShowQiskitCode] = useState(false);

  const maxCount = experiment
    ? Math.max(...experiment.histogram.map((h) => h.measuredCounts), 1)
    : 1;

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#172554]">
            Quantum Computing Visualization — Toy Shor&apos;s Algorithm (N = 15)
          </h3>
          <p className="text-xs text-[#64748B]">
            Educational order-finding circuit · demonstrates why RSA/ECC face future quantum risk
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="shor-base-select" className="text-xs text-[#64748B]">
            Coprime base a:
          </label>
          <select
            id="shor-base-select"
            value={selectedBaseA}
            onChange={(e) => setSelectedBaseA(Number(e.target.value))}
            className="px-2 py-1.5 text-xs font-mono font-medium bg-white border border-[#E2E8F0] rounded-lg text-[#172554]"
          >
            {ALLOWED_BASES_FOR_15.map((a) => (
              <option key={a} value={a}>
                a = {a}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={running}
            onClick={() => onRunExperiment(selectedBaseA)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            {running ? 'Simulating…' : 'Run Quantum Demonstration'}
          </button>
        </div>
      </div>

      {/* Honest Runtime Notice */}
      <div className="p-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-start gap-2 text-xs text-[#172554]">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold">Educational Statevector Simulator:</span>{' '}
          {experiment?.engineNotice ??
            'Qiskit / Qiskit Aer is not installed in this container runtime. Clicking Run Quantum Demonstration executes a mathematically exact TypeScript complex-amplitude statevector simulation (4 counting qubits + QFT†) instead of fabricating Qiskit hardware output.'}
        </div>
      </div>

      {!experiment ? (
        <div className="p-6 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-center space-y-2">
          <Atom className="w-8 h-8 text-[#7C3AED] mx-auto" aria-hidden="true" />
          <div className="text-sm font-semibold text-[#172554]">
            Ready to simulate Shor&apos;s order-finding on N = 15
          </div>
          <p className="text-xs text-[#64748B] max-w-lg mx-auto">
            Select a coprime base a ∈ &#123;2, 4, 7, 8, 11, 13&#125; and run the circuit to observe Hadamard superposition, modular exponentiation entanglement, inverse QFT interference peaks, and factoring into 3 × 5.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B]">Target Integer</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[#172554] tabular-nums">
                N = {experiment.targetN} (a = {experiment.coprimeBaseA})
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B]">Qubit Register</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[#172554] tabular-nums">
                {experiment.countingQubits} counting + {experiment.workQubits} work
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B]">Extracted Order</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[#7C3AED] tabular-nums">
                r = {experiment.extractedPeriodR} ({experiment.shots} shots)
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[11px] text-[#64748B]">Toy Factors</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[#16A34A] tabular-nums">
                {experiment.factors ? `${experiment.factors[0]} × ${experiment.factors[1]} = 15` : 'Retry'}
              </div>
            </div>
          </div>

          {/* Quantum Circuit SVG + Measurement Histogram */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {/* Animated Circuit SVG */}
            <div className="p-3 rounded-lg bg-white border border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#172554]">
                  Shor Order-Finding Quantum Circuit
                </span>
                <button
                  type="button"
                  onClick={() => setShowQiskitCode((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  <Code2 className="w-3 h-3" aria-hidden="true" />
                  {showQiskitCode ? 'View Circuit SVG' : 'View Qiskit Code'}
                </button>
              </div>

              {showQiskitCode ? (
                <pre className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[10.5px] leading-relaxed text-[#172554] overflow-x-auto qshield-scroll">
                  {experiment.qiskitEquivalentCode}
                </pre>
              ) : (
                <svg
                  viewBox="0 0 420 175"
                  className="w-full h-44"
                  role="img"
                  aria-label="Quantum circuit diagram with Hadamard gates, controlled modular exponentiation, inverse QFT, and measurement"
                >
                  {[0, 1, 2, 3, 4].map((q) => {
                    const y = 24 + q * 30;
                    const label = q < 4 ? `q${q} |0⟩` : `work |1⟩`;
                    return (
                      <g key={q}>
                        <text
                          x="6"
                          y={y + 4}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                          fill="#64748B"
                        >
                          {label}
                        </text>
                        <line
                          x1="64"
                          y1={y}
                          x2="405"
                          y2={y}
                          stroke={q === 4 ? '#94A3B8' : '#CBD5E1'}
                          strokeWidth={q === 4 ? '2' : '1.5'}
                        />
                      </g>
                    );
                  })}

                  {/* Step 0: Hadamard & X init */}
                  {[0, 1, 2, 3].map((q) => {
                    const y = 24 + q * 30;
                    return (
                      <g key={`h-${q}`}>
                        <rect
                          x="76"
                          y={y - 10}
                          width="22"
                          height="20"
                          rx="4"
                          fill="#EFF6FF"
                          stroke="#2563EB"
                        />
                        <text
                          x="87"
                          y={y + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#2563EB"
                        >
                          H
                        </text>
                      </g>
                    );
                  })}
                  <rect
                    x="76"
                    y={144 - 10}
                    width="22"
                    height="20"
                    rx="4"
                    fill="#F3E8FF"
                    stroke="#7C3AED"
                  />
                  <text
                    x="87"
                    y={144 + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#7C3AED"
                  >
                    X
                  </text>

                  {/* Steps 1..4: Controlled U^{2^k} */}
                  {[0, 1, 2, 3].map((q) => {
                    const cx = 130 + q * 36;
                    const cy = 24 + q * 30;
                    return (
                      <g key={`ctrl-${q}`}>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={cx}
                          y2={144}
                          stroke="#7C3AED"
                          strokeWidth="1.5"
                        />
                        <circle cx={cx} cy={cy} r="4" fill="#7C3AED" />
                        <rect
                          x={cx - 14}
                          y={132}
                          width="28"
                          height="24"
                          rx="4"
                          fill="#F5F3FF"
                          stroke="#7C3AED"
                        />
                        <text
                          x={cx}
                          y={148}
                          textAnchor="middle"
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                          fill="#5B21B6"
                        >
                          U^{1 << q}
                        </text>
                      </g>
                    );
                  })}

                  {/* Step 5: QFT† Block */}
                  <rect
                    x="284"
                    y="12"
                    width="54"
                    height="114"
                    rx="6"
                    fill="#F0FDFA"
                    stroke="#0D9488"
                    strokeWidth="1.5"
                  />
                  <text
                    x="311"
                    y="72"
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    fill="#0F766E"
                  >
                    QFT†
                  </text>

                  {/* Step 6: Measurements */}
                  {[0, 1, 2, 3].map((q) => {
                    const y = 24 + q * 30;
                    return (
                      <g key={`m-${q}`}>
                        <rect
                          x="356"
                          y={y - 10}
                          width="24"
                          height="20"
                          rx="4"
                          fill="#FFFFFF"
                          stroke="#172554"
                        />
                        <text
                          x="368"
                          y={y + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill="#172554"
                        >
                          M
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            {/* Measurement Histogram */}
            <div className="p-3 rounded-lg bg-white border border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#172554]">
                  Statevector Measurement Counts (16 Basis States)
                </span>
                <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
                  Peaks at m·(16/{experiment.expectedPeriodR})
                </span>
              </div>

              <div className="h-36 flex items-end gap-1 pt-4">
                {experiment.histogram.map((bin) => {
                  const pct = Math.round((bin.measuredCounts / maxCount) * 100);
                  const isPeak = bin.measuredCounts > experiment.shots * 0.08;
                  return (
                    <div
                      key={bin.measuredValue}
                      className="flex-1 flex flex-col items-center justify-end h-full group"
                      title={`State |${bin.binaryState}⟩ (${bin.measuredValue}): ${bin.measuredCounts} counts (${Math.round(bin.theoreticalProbability * 100)}%)`}
                    >
                      <span className="text-[9px] font-mono text-[#64748B] tabular-nums mb-0.5">
                        {bin.measuredCounts > 0 ? bin.measuredCounts : ''}
                      </span>
                      <div
                        className={`w-full rounded-t transition-all ${
                          isPeak ? 'bg-[#7C3AED]' : 'bg-[#CBD5E1]'
                        }`}
                        style={{ height: `${Math.max(pct, bin.measuredCounts > 0 ? 4 : 2)}%` }}
                      />
                      <span className="mt-1 text-[9px] font-mono text-[#64748B] tabular-nums">
                        {bin.measuredValue}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7 Conceptual Stages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {experiment.stages.map((st) => (
              <div
                key={st.stage}
                className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="text-[10px] font-mono font-semibold text-[#7C3AED]">
                  Stage 0{st.stage}
                </div>
                <div className="text-xs font-semibold text-[#172554] mt-0.5">
                  {st.title}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  {st.detail}
                </div>
              </div>
            ))}
          </div>

          {/* Scientific Accuracy Guardrails */}
          <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-[11px] text-[#64748B]">
            {experiment.scientificDisclaimers.map((d, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <Sparkles className="w-3 h-3 text-[#7C3AED] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{d}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
