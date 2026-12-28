import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { ASSETS, CI_CD_STAGES, CourseUnit, PIPELINE_SNIPPETS } from '../data/curriculum';

type LabId = CourseUnit['id'];
type CloudModel = 'on-prem' | 'iaas' | 'paas' | 'saas';

const STACK_LAYERS = [
  'Data & IAM Access',
  'Application Code',
  'Runtime & Middleware',
  'Operating System',
  'Virtualization / Hypervisor',
  'Physical Servers & Storage',
  'Data Center Networking & Power',
];

const MANAGED_BY_PROVIDER: Record<CloudModel, number> = {
  'on-prem': 0,
  iaas: 3,
  paas: 5,
  saas: 7,
};

interface InteractiveLabsViewProps {
  initialLab?: LabId;
}

export function InteractiveLabsView({ initialLab = 'unit-1' }: InteractiveLabsViewProps) {
  const [activeLab, setActiveLab] = useState<LabId>(initialLab);

  // Lab 1: Cloud Model & Privacy Simulator
  const [cloudModel, setCloudModel] = useState<CloudModel>('paas');
  const [privacyLevel, setPrivacyLevel] = useState<number>(65);

  // Lab 2: K8s Replica Scaling
  const [replicas, setReplicas] = useState<number>(3);
  const [trafficRps, setTrafficRps] = useState<number>(1800);

  // Lab 3: CI/CD Stepper
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [isPlayingPipeline, setIsPlayingPipeline] = useState<boolean>(false);
  const [simulateTestFailure, setSimulateTestFailure] = useState<boolean>(false);
  const [snippetTab, setSnippetTab] = useState<'github' | 'terraform'>('github');

  // Lab 4: Monitoring & Auto-Scaling
  const [loadPct, setLoadPct] = useState<number>(62);
  const [alertThreshold, setAlertThreshold] = useState<number>(75);

  useEffect(() => {
    setActiveLab(initialLab);
  }, [initialLab]);

  useEffect(() => {
    if (!isPlayingPipeline || activeLab !== 'unit-3') return;
    const timer = window.setInterval(() => {
      setStageIndex((prev) => {
        if (simulateTestFailure && prev === 3) {
          setIsPlayingPipeline(false);
          return 3;
        }
        return (prev + 1) % CI_CD_STAGES.length;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlayingPipeline, activeLab, simulateTestFailure]);

  const recommendedDeployment =
    privacyLevel >= 80
      ? { name: 'Private Cloud', note: 'Single-tenant isolation recommended for strict regulatory compliance.' }
      : privacyLevel >= 45
        ? { name: 'Hybrid Cloud', note: 'Keep regulated records private while bursting elastic web/analytics to Public Cloud.' }
        : { name: 'Public Cloud', note: 'Maximum elasticity and lowest upfront cost for standard SaaS & web workloads.' };

  const cpuPerPod = Math.min(99, Math.round((trafficRps / (replicas * 750)) * 100));
  const estLatencyMs = Math.max(18, Math.round(16 + (cpuPerPod > 70 ? (cpuPerPod - 60) * 4.2 : cpuPerPod * 0.45)));
  const podHealthState = cpuPerPod >= 85 ? 'saturated' : cpuPerPod >= 65 ? 'elevated' : 'nominal';

  const isAlertTriggered = loadPct >= alertThreshold;
  const activeInstances = loadPct >= alertThreshold ? Math.min(8, Math.max(2, Math.ceil((loadPct - 35) / 10))) : 2;
  const sparkPoints = Array.from({ length: 12 }, (_, i) => {
    const wave = Math.sin(i * 0.85 + loadPct * 0.08) * 7;
    const val = Math.max(8, Math.min(96, loadPct * (0.7 + (i / 11) * 0.35) + wave));
    return { x: i * 32, y: 110 - val };
  });
  const polylinePath = sparkPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <section className="space-y-8" aria-label="Interactive Concept Labs">
      {/* Header Banner with Six Eyes Visual */}
      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0B1124]">
        <img
          src={ASSETS.sixEyes}
          alt="Glowing crystalline electric-blue Six Eyes close-up"
          referrerPolicy="no-referrer"
          className="w-full h-44 sm:h-52 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814]/95 via-[#050814]/75 to-[#050814]/20" />
        <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-center max-w-xl">
          <p className="text-xs font-medium text-[#38BDF8] mb-1.5">Hands-on visual simulators</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
            See every cloud layer move in real time
          </h2>
          <p className="text-sm text-slate-300 mt-2">
            Adjust replicas, responsibility layers, CI/CD gates, and alert thresholds directly.
          </p>
        </div>
      </div>

      {/* Lab Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0B1124] border border-white/[0.08] rounded-xl w-fit">
        {(
          [
            { id: 'unit-1', label: '01. Cloud Models' },
            { id: 'unit-2', label: '02. K8s Scaling' },
            { id: 'unit-3', label: '03. CI/CD Pipeline' },
            { id: 'unit-4', label: '04. Auto-Scaling' },
          ] as Array<{ id: LabId; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveLab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeLab === tab.id
                ? 'bg-[#38BDF8] text-[#050C1B] font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lab 1: Shared Responsibility & Deployment Model */}
      {activeLab === 'unit-1' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold text-white">Responsibility stack comparison</h3>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]" /> You manage
                </span>
                <span className="flex items-center gap-1.5 text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#A78BFA]/70" /> Provider manages
                </span>
              </div>
            </div>
            <div className="space-y-2">
              {STACK_LAYERS.map((layer, index) => {
                const providerCount = MANAGED_BY_PROVIDER[cloudModel];
                const isProvider = index >= STACK_LAYERS.length - providerCount;
                return (
                  <div
                    key={layer}
                    className={`rounded-lg px-4 py-3 flex items-center justify-between border transition-colors ${
                      isProvider
                        ? 'bg-[#A78BFA]/10 border-[#A78BFA]/30 text-slate-100'
                        : 'bg-[#38BDF8]/12 border-[#38BDF8]/35 text-white'
                    }`}
                  >
                    <span className="text-sm font-medium">{layer}</span>
                    <span className="text-xs font-mono text-slate-200">
                      {isProvider ? 'Provider' : 'Customer'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-6">
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">Service model</p>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#070B1A]">
                {(['on-prem', 'iaas', 'paas', 'saas'] as CloudModel[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCloudModel(m)}
                    className={`py-2 text-xs font-medium rounded-md uppercase transition-colors cursor-pointer ${
                      cloudModel === m
                        ? 'bg-[#38BDF8] text-[#050C1B] font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m === 'on-prem' ? 'Local' : m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="privacy-slider" className="font-medium text-slate-200">
                  Data privacy &amp; compliance sensitivity
                </label>
                <span className="font-mono text-[#38BDF8] tabular-nums">{privacyLevel}%</span>
              </div>
              <input
                id="privacy-slider"
                type="range"
                min={0}
                max={100}
                value={privacyLevel}
                onChange={(e) => setPrivacyLevel(Number(e.target.value))}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.08] p-4 space-y-1.5">
              <p className="text-[11px] font-medium text-[#38BDF8]">Recommended deployment model</p>
              <p className="text-lg font-semibold text-white">{recommendedDeployment.name}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{recommendedDeployment.note}</p>
            </div>
          </div>
        </div>
      )}

      {/* Lab 2: Docker & Kubernetes Scaling Simulator */}
      {activeLab === 'unit-2' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-white">Kubernetes Deployment &amp; Service</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Traffic enters a stable Service endpoint and balances across healthy Pods.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  podHealthState === 'nominal'
                    ? 'text-emerald-400'
                    : podHealthState === 'elevated'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                }`}
              >
                {podHealthState === 'nominal' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                {podHealthState === 'nominal'
                  ? 'Nominal'
                  : podHealthState === 'elevated'
                    ? 'Elevated load'
                    : 'Near saturation'}
              </span>
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.07] px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-mono text-[#38BDF8]">Service: web-api-svc (ClusterIP 10.96.14.22)</span>
              <span className="text-xs font-mono text-slate-300 tabular-nums">{trafficRps} req/s</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: replicas }, (_, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border p-3.5 transition-all duration-200 ${
                    podHealthState === 'saturated'
                      ? 'bg-rose-500/10 border-rose-400/40'
                      : podHealthState === 'elevated'
                        ? 'bg-amber-500/10 border-amber-400/35'
                        : 'bg-[#111936] border-[#38BDF8]/30'
                  }`}
                >
                  <p className="text-xs font-mono font-semibold text-white">pod-{idx + 1}</p>
                  <p className="text-[11px] text-slate-400 mt-1 tabular-nums">CPU: {cpuPerPod}%</p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        podHealthState === 'saturated'
                          ? 'bg-rose-400'
                          : podHealthState === 'elevated'
                            ? 'bg-amber-400'
                            : 'bg-[#38BDF8]'
                      }`}
                      style={{ width: `${cpuPerPod}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 tabular-nums">
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Avg Pod CPU</p>
                <p className="text-lg font-mono font-semibold text-white">{cpuPerPod}%</p>
              </div>
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Est. p95 latency</p>
                <p className="text-lg font-mono font-semibold text-[#38BDF8]">{estLatencyMs} ms</p>
              </div>
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Startup vs VM</p>
                <p className="text-lg font-mono font-semibold text-emerald-400">~0.4s</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="replica-slider" className="font-medium text-slate-200">
                  Replica count (Pods)
                </label>
                <span className="font-mono text-[#38BDF8] tabular-nums">{replicas} pods</span>
              </div>
              <input
                id="replica-slider"
                type="range"
                min={1}
                max={8}
                value={replicas}
                onChange={(e) => setReplicas(Number(e.target.value))}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="traffic-slider" className="font-medium text-slate-200">
                  Incoming traffic load
                </label>
                <span className="font-mono text-[#A78BFA] tabular-nums">{trafficRps} req/s</span>
              </div>
              <input
                id="traffic-slider"
                type="range"
                min={400}
                max={5200}
                step={200}
                value={trafficRps}
                onChange={(e) => setTrafficRps(Number(e.target.value))}
                className="w-full accent-[#A78BFA] cursor-pointer"
              />
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.08] p-4 space-y-2 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-white">Container vs VM footprint</p>
              <p>Docker image (shared host kernel): ~45–120 MB, starts in milliseconds.</p>
              <p>Full VM (dedicated guest OS): ~4–20 GB, boots in tens of seconds.</p>
            </div>
          </div>
        </div>
      )}

      {/* Lab 3: CI/CD Pipeline Stepper */}
      {activeLab === 'unit-3' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-white">8-stage DevOps pipeline simulator</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlayingPipeline((p) => !p)}
                  className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {isPlayingPipeline ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlayingPipeline ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => setStageIndex((i) => (i + 1) % CI_CD_STAGES.length)}
                  className="p-1.5 rounded-lg border border-white/15 text-slate-200 hover:text-white cursor-pointer"
                  aria-label="Next pipeline stage"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingPipeline(false);
                    setStageIndex(0);
                  }}
                  className="p-1.5 rounded-lg border border-white/15 text-slate-200 hover:text-white cursor-pointer"
                  aria-label="Reset pipeline"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CI_CD_STAGES.map((stage, idx) => {
                const failedHere = simulateTestFailure && idx === 3 && stageIndex === 3;
                const active = idx === stageIndex;
                const done = idx < stageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setStageIndex(idx)}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      failedHere
                        ? 'bg-rose-500/15 border-rose-400/50 text-white'
                        : active
                          ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-white'
                          : done
                            ? 'bg-emerald-500/10 border-emerald-400/25 text-slate-200'
                            : 'bg-[#070B1A] border-white/[0.07] text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <p className="text-[11px] font-mono opacity-80">0{idx + 1}</p>
                    <p className="text-sm font-semibold mt-0.5">{stage.name}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">
                  Stage {stageIndex + 1}: {CI_CD_STAGES[stageIndex].name}
                </p>
                <span className="text-xs font-mono text-[#38BDF8]">
                  {CI_CD_STAGES[stageIndex].duration}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{CI_CD_STAGES[stageIndex].desc}</p>
              <p className="text-xs text-slate-400">Common tools: {CI_CD_STAGES[stageIndex].tool}</p>
              {simulateTestFailure && stageIndex === 3 && (
                <div className="flex items-center gap-2 pt-2 text-xs text-rose-300 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Quality gate blocked deployment: failing unit tests prevented bad code from shipping.</span>
                </div>
              )}
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateTestFailure}
                onChange={(e) => setSimulateTestFailure(e.target.checked)}
                className="accent-rose-400 rounded cursor-pointer"
              />
              Simulate failing automated test at stage 04
            </label>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0B1124] overflow-hidden">
            <div className="flex items-center gap-1 p-2 border-b border-white/[0.08]">
              <button
                type="button"
                onClick={() => setSnippetTab('github')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  snippetTab === 'github' ? 'bg-[#38BDF8] text-[#050C1B] font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                GitHub Actions YAML
              </button>
              <button
                type="button"
                onClick={() => setSnippetTab('terraform')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  snippetTab === 'terraform' ? 'bg-[#38BDF8] text-[#050C1B] font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Terraform HCL
              </button>
            </div>
            <pre className="p-4 text-[11px] sm:text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto bg-[#070B1A]">
              <code>{snippetTab === 'github' ? PIPELINE_SNIPPETS.githubActions : PIPELINE_SNIPPETS.terraform}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Lab 4: CloudWatch / Azure Monitor Alert & Auto-Scaling */}
      {activeLab === 'unit-4' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-white">Live CPU metric &amp; alert threshold</h3>
                <p className="text-xs text-slate-400 mt-0.5">CloudWatch / Azure Monitor auto-scaling telemetry view</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  isAlertTriggered ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {isAlertTriggered ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                {isAlertTriggered ? 'Alarm: Scaling out' : 'OK: Nominal'}
              </span>
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.07] p-4">
              <svg viewBox="0 0 352 120" className="w-full h-40 overflow-visible" aria-label="CPU utilization line chart">
                {/* Gridlines */}
                {[20, 50, 80].map((y) => (
                  <line key={y} x1="0" x2="352" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                ))}
                {/* Threshold line */}
                <line
                  x1="0"
                  x2="352"
                  y1={110 - alertThreshold}
                  y2={110 - alertThreshold}
                  stroke="#F59E0B"
                  strokeDasharray="5 4"
                  strokeWidth="1.5"
                />
                <text x="4" y={Math.max(10, 106 - alertThreshold)} fill="#FBBF24" fontSize="9" fontFamily="JetBrains Mono">
                  Threshold {alertThreshold}%
                </text>
                {/* Metric curve */}
                <polyline
                  fill="none"
                  stroke={isAlertTriggered ? '#F59E0B' : '#38BDF8'}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={polylinePath}
                />
                {sparkPoints.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="2.8"
                    fill={isAlertTriggered ? '#FBBF24' : '#7DD3FC'}
                  />
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Current CPU</p>
                <p className="text-lg font-mono font-semibold text-white">{loadPct}%</p>
              </div>
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Active instances</p>
                <p className="text-lg font-mono font-semibold text-[#38BDF8]">{activeInstances}</p>
              </div>
              <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                <p className="text-[11px] text-slate-400">Alert status</p>
                <p className={`text-sm font-semibold mt-1 ${isAlertTriggered ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {isAlertTriggered ? 'Triggered' : 'Healthy'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="load-slider" className="font-medium text-slate-200">
                  Simulated staging CPU load
                </label>
                <span className="font-mono text-[#38BDF8] tabular-nums">{loadPct}%</span>
              </div>
              <input
                id="load-slider"
                type="range"
                min={10}
                max={98}
                value={loadPct}
                onChange={(e) => setLoadPct(Number(e.target.value))}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <label htmlFor="threshold-slider" className="font-medium text-slate-200">
                  Alarm trigger threshold
                </label>
                <span className="font-mono text-amber-400 tabular-nums">{alertThreshold}%</span>
              </div>
              <input
                id="threshold-slider"
                type="range"
                min={45}
                max={90}
                value={alertThreshold}
                onChange={(e) => setAlertThreshold(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="rounded-lg bg-[#070B1A] border border-white/[0.08] p-4 space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-white">Automation playbook</p>
              <p>
                {isAlertTriggered
                  ? `CPU crossed ${alertThreshold}%. Auto Scaling Group is provisioning ${activeInstances} total nodes and sending an SNS notification to on-call engineers.`
                  : `Utilization sits safely below ${alertThreshold}%. Fleet stays lean at 2 baseline instances to avoid unnecessary cloud spend.`}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
