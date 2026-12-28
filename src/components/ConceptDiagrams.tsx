import React from 'react';

interface DiagramProps {
  topicId: string;
}

const Frame: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl bg-[#060A18] border border-white/[0.09] p-4 sm:p-5 space-y-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <p className="text-xs font-semibold text-[#38BDF8]">{title}</p>
      <p className="text-[11px] text-slate-400">{subtitle}</p>
    </div>
    <div className="w-full overflow-x-auto">
      <div className="min-w-[540px]">{children}</div>
    </div>
  </div>
);

export function ConceptDiagram({ topicId }: DiagramProps) {
  switch (topicId) {
    /* ---------------- UNIT 1 ---------------- */
    case 'u1-t1':
      return (
        <Frame title="Visual diagram · 5 NIST cloud characteristics" subtitle="What makes a system truly cloud">
          <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Five NIST cloud characteristics hub diagram">
            {/* Connecting lines */}
            {[
              [320, 110, 110, 46],
              [320, 110, 530, 46],
              [320, 110, 96, 174],
              [320, 110, 320, 190],
              [320, 110, 544, 174],
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
            ))}
            {/* Core Cloud */}
            <rect x="242" y="76" width="156" height="68" rx="14" fill="#0F1B3D" stroke="#38BDF8" strokeWidth="2" />
            <text x="320" y="106" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontWeight="700" fontFamily="Outfit">Cloud Computing</text>
            <text x="320" y="125" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="Plus Jakarta Sans">Rent IT · Pay as you go</text>
            {/* 5 Nodes */}
            {[
              { x: 18, y: 18, w: 184, label: '1. On-Demand Self-Service', sub: 'Click & launch in seconds', c: '#38BDF8' },
              { x: 438, y: 18, w: 184, label: '2. Broad Network Access', sub: 'Laptop, phone, anywhere', c: '#38BDF8' },
              { x: 12, y: 146, w: 176, label: '3. Resource Pooling', sub: 'Shared multi-tenant pool', c: '#A78BFA' },
              { x: 230, y: 158, w: 180, label: '4. Rapid Elasticity', sub: 'Scale up/down automatically', c: '#34D399' },
              { x: 452, y: 146, w: 176, label: '5. Measured Service', sub: 'Metered billing by usage', c: '#FBBF24' },
            ].map((n) => (
              <g key={n.label}>
                <rect x={n.x} y={n.y} width={n.w} height="48" rx="10" fill="#0B1124" stroke={n.c} strokeOpacity="0.6" strokeWidth="1.25" />
                <text x={n.x + n.w / 2} y={n.y + 20} textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans">{n.label}</text>
                <text x={n.x + n.w / 2} y={n.y + 35} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="Plus Jakarta Sans">{n.sub}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 'u1-t2':
      return (
        <Frame title="Visual diagram · IaaS vs PaaS vs SaaS stack" subtitle="Blue = You manage · Purple = Provider manages">
          <svg viewBox="0 0 640 250" className="w-full h-auto" role="img" aria-label="Shared responsibility matrix for On-Prem, IaaS, PaaS, and SaaS">
            {['Data & Access', 'Application', 'Runtime', 'Middleware', 'Guest OS', 'Virtualization', 'Servers & Disk', 'Networking'].map((layer, row) => {
              const y = 38 + row * 25;
              const cols = [
                { name: 'On-Prem', x: 148, providerFrom: 8 },
                { name: 'IaaS', x: 268, providerFrom: 5 },
                { name: 'PaaS', x: 388, providerFrom: 2 },
                { name: 'SaaS', x: 508, providerFrom: 0 },
              ];
              return (
                <g key={layer}>
                  {row === 0 &&
                    cols.map((col) => (
                      <text key={col.name} x={col.x + 54} y={24} textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="Outfit">
                        {col.name}
                      </text>
                    ))}
                  <text x="136" y={y + 15} textAnchor="end" fill="#CBD5E1" fontSize="10" fontFamily="Plus Jakarta Sans">{layer}</text>
                  {cols.map((col) => {
                    const isProvider = row >= col.providerFrom;
                    return (
                      <g key={col.name + layer}>
                        <rect
                          x={col.x}
                          y={y}
                          width="108"
                          height="21"
                          rx="4"
                          fill={isProvider ? 'rgba(167,139,250,0.22)' : 'rgba(56,189,248,0.25)'}
                          stroke={isProvider ? 'rgba(167,139,250,0.6)' : 'rgba(56,189,248,0.7)'}
                          strokeWidth="1"
                        />
                        <text x={col.x + 54} y={y + 14} textAnchor="middle" fill={isProvider ? '#DDD6FE' : '#E0F2FE'} fontSize="9.5" fontWeight="600" fontFamily="Plus Jakarta Sans">
                          {isProvider ? 'Provider' : 'You'}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            <text x="202" y="245" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Plus Jakarta Sans">Own hardware</text>
            <text x="322" y="245" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Plus Jakarta Sans">EC2 · Azure VM</text>
            <text x="442" y="245" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Plus Jakarta Sans">App Engine · Beanstalk</text>
            <text x="562" y="245" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Plus Jakarta Sans">Gmail · Slack · Notion</text>
          </svg>
        </Frame>
      );

    case 'u1-t3':
      return (
        <Frame title="Visual diagram · 4 cloud deployment models" subtitle="Who owns & isolates the servers">
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Public, Private, Hybrid, and Community cloud deployment models">
            {[
              { x: 14, title: 'Public Cloud', desc: 'Shared multi-tenant', foot: 'Fastest & cheapest', color: '#38BDF8', icon: '3 users → 1 cloud' },
              { x: 170, title: 'Private Cloud', desc: 'Dedicated single org', foot: 'Maximum privacy', color: '#A78BFA', icon: 'Locked org vault' },
              { x: 326, title: 'Hybrid Cloud', desc: 'Private ↔ VPN ↔ Public', foot: 'Best of both worlds', color: '#34D399', icon: 'Encrypted bridge' },
              { x: 482, title: 'Community Cloud', desc: 'Shared sector peers', foot: 'Hospitals / Gov', color: '#FBBF24', icon: 'Common rules ring' },
            ].map((m) => (
              <g key={m.title}>
                <rect x={m.x} y="14" width="144" height="136" rx="12" fill="#0B1124" stroke={m.color} strokeOpacity="0.55" strokeWidth="1.4" />
                <text x={m.x + 72} y="38" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700" fontFamily="Outfit">{m.title}</text>
                <rect x={m.x + 18} y="54" width="108" height="44" rx="8" fill="#070B1A" stroke={m.color} strokeOpacity="0.35" strokeDasharray="3 2" />
                <text x={m.x + 72} y="80" textAnchor="middle" fill={m.color} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">{m.icon}</text>
                <text x={m.x + 72} y="118" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="Plus Jakarta Sans">{m.desc}</text>
                <text x={m.x + 72} y="135" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="Plus Jakarta Sans">{m.foot}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 'u1-t4':
      return (
        <Frame title="Visual diagram · Cloud infrastructure topology" subtitle="Region → Availability Zones → Compute, Storage & VPC">
          <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Cloud region containing availability zones, VPC, servers, and storage">
            {/* Users & CDN */}
            <rect x="14" y="72" width="90" height="58" rx="10" fill="#0F1B3D" stroke="#38BDF8" strokeWidth="1.4" />
            <text x="59" y="98" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700" fontFamily="Outfit">Users</text>
            <text x="59" y="114" textAnchor="middle" fill="#94A3B8" fontSize="9">CDN Edge</text>
            <line x1="104" y1="101" x2="136" y2="101" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon points="136,96 146,101 136,106" fill="#38BDF8" />

            {/* Region Box */}
            <rect x="148" y="14" width="478" height="176" rx="14" fill="#0B1124" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="166" y="34" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="Outfit">Cloud Region (e.g., Asia-South / US-East)</text>

            {/* Load Balancer */}
            <rect x="164" y="72" width="84" height="58" rx="10" fill="#111936" stroke="#38BDF8" strokeWidth="1.3" />
            <text x="206" y="97" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="600">Load</text>
            <text x="206" y="112" textAnchor="middle" fill="#7DD3FC" fontSize="10.5" fontWeight="600">Balancer</text>

            {/* Arrows to AZs */}
            <line x1="248" y1="90" x2="282" y2="66" stroke="#38BDF8" strokeWidth="1.4" />
            <line x1="248" y1="112" x2="282" y2="136" stroke="#38BDF8" strokeWidth="1.4" />

            {/* AZ 1 */}
            <rect x="284" y="44" width="166" height="60" rx="9" fill="#070B1A" stroke="#34D399" strokeOpacity="0.6" />
            <text x="296" y="61" fill="#34D399" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono">AZ-1 (Data Center A)</text>
            <rect x="296" y="69" width="66" height="25" rx="5" fill="#111936" stroke="#38BDF8" strokeOpacity="0.4" />
            <text x="329" y="85" textAnchor="middle" fill="#E2E8F0" fontSize="9">App Server</text>
            <rect x="372" y="69" width="66" height="25" rx="5" fill="#111936" stroke="#FBBF24" strokeOpacity="0.4" />
            <text x="405" y="85" textAnchor="middle" fill="#FDE68A" fontSize="9">Block Disk</text>

            {/* AZ 2 */}
            <rect x="284" y="114" width="166" height="60" rx="9" fill="#070B1A" stroke="#34D399" strokeOpacity="0.6" />
            <text x="296" y="131" fill="#34D399" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono">AZ-2 (Data Center B)</text>
            <rect x="296" y="139" width="66" height="25" rx="5" fill="#111936" stroke="#38BDF8" strokeOpacity="0.4" />
            <text x="329" y="155" textAnchor="middle" fill="#E2E8F0" fontSize="9">App Server</text>
            <rect x="372" y="139" width="66" height="25" rx="5" fill="#111936" stroke="#FBBF24" strokeOpacity="0.4" />
            <text x="405" y="155" textAnchor="middle" fill="#FDE68A" fontSize="9">DB Replica</text>

            {/* Shared Object Storage */}
            <line x1="450" y1="74" x2="480" y2="96" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="3 2" />
            <line x1="450" y1="144" x2="480" y2="118" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="3 2" />
            <rect x="482" y="64" width="128" height="86" rx="10" fill="#111936" stroke="#FBBF24" strokeOpacity="0.7" />
            <text x="546" y="88" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">Object Storage</text>
            <text x="546" y="106" textAnchor="middle" fill="#CBD5E1" fontSize="9">S3 · Blob · GCS</text>
            <text x="546" y="122" textAnchor="middle" fill="#94A3B8" fontSize="8.5">VPC Private Fiber</text>
            <text x="546" y="136" textAnchor="middle" fill="#94A3B8" fontSize="8.5">Auto Backup &amp; Files</text>
          </svg>
        </Frame>
      );

    case 'u1-t5':
      return (
        <Frame title="Visual diagram · Defense-in-depth cloud security" subtitle="Layered locks around your data across AWS, Azure & GCP">
          <svg viewBox="0 0 640 148" className="w-full h-auto" role="img" aria-label="Layered cloud security barriers protecting data">
            {[
              { x: 14, label: '1. Identity', sub: 'IAM · MFA', desc: 'Who & permissions', c: '#38BDF8' },
              { x: 140, label: '2. Network', sub: 'VPC · Firewall', desc: 'Block bad traffic', c: '#60A5FA' },
              { x: 266, label: '3. In Transit', sub: 'TLS 1.3 / HTTPS', desc: 'Encrypt wire data', c: '#A78BFA' },
              { x: 392, label: '4. At Rest', sub: 'AES-256 / KMS', desc: 'Encrypt disks & DB', c: '#34D399' },
              { x: 518, label: '5. Compliance', sub: 'SOC2 · GDPR', desc: 'Audits & logs', c: '#FBBF24' },
            ].map((s, i) => (
              <g key={s.label}>
                <rect x={s.x} y="24" width="108" height="96" rx="11" fill="#0B1124" stroke={s.c} strokeOpacity="0.65" strokeWidth="1.4" />
                <text x={s.x + 54} y="52" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700" fontFamily="Outfit">{s.label}</text>
                <text x={s.x + 54} y="74" textAnchor="middle" fill={s.c} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">{s.sub}</text>
                <text x={s.x + 54} y="96" textAnchor="middle" fill="#94A3B8" fontSize="9.5">{s.desc}</text>
                {i < 4 && (
                  <>
                    <line x1={s.x + 108} y1="72" x2={s.x + 123} y2="72" stroke="#94A3B8" strokeWidth="1.4" />
                    <polygon points={`${s.x + 120},68 ${s.x + 126},72 ${s.x + 120},76`} fill="#94A3B8" />
                  </>
                )}
              </g>
            ))}
          </svg>
        </Frame>
      );

    /* ---------------- UNIT 2 ---------------- */
    case 'u2-t1':
      return (
        <Frame title="Visual diagram · Type 1 vs Type 2 hypervisors" subtitle="Bare-metal data center vs desktop lab">
          <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Comparison of Type 1 bare-metal and Type 2 hosted hypervisors">
            {/* Type 1 */}
            <text x="160" y="22" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700" fontFamily="Outfit">Type 1 · Bare-Metal (Production)</text>
            <rect x="34" y="34" width="118" height="44" rx="7" fill="#111936" stroke="#38BDF8" strokeOpacity="0.6" />
            <text x="93" y="53" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="600">VM 1 · App A</text>
            <text x="93" y="68" textAnchor="middle" fill="#94A3B8" fontSize="9">Full Guest OS</text>
            <rect x="168" y="34" width="118" height="44" rx="7" fill="#111936" stroke="#38BDF8" strokeOpacity="0.6" />
            <text x="227" y="53" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="600">VM 2 · App B</text>
            <text x="227" y="68" textAnchor="middle" fill="#94A3B8" fontSize="9">Full Guest OS</text>
            <rect x="34" y="88" width="252" height="36" rx="7" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" />
            <text x="160" y="110" textAnchor="middle" fill="#E0F2FE" fontSize="10.5" fontWeight="700">Hypervisor (ESXi · KVM · Hyper-V)</text>
            <rect x="34" y="134" width="252" height="38" rx="7" fill="#0B1124" stroke="rgba(255,255,255,0.25)" />
            <text x="160" y="157" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontWeight="600">Physical Server Hardware</text>
            <text x="160" y="191" textAnchor="middle" fill="#34D399" fontSize="9.5">Direct hardware speed · Low overhead</text>

            {/* Divider */}
            <line x1="320" y1="20" x2="320" y2="195" stroke="rgba(255,255,255,0.09)" strokeDasharray="4 3" />

            {/* Type 2 */}
            <text x="480" y="22" textAnchor="middle" fill="#A78BFA" fontSize="12" fontWeight="700" fontFamily="Outfit">Type 2 · Hosted (Laptop / Labs)</text>
            <rect x="354" y="34" width="118" height="34" rx="7" fill="#111936" stroke="#A78BFA" strokeOpacity="0.6" />
            <text x="413" y="55" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="600">VM 1 (Guest OS)</text>
            <rect x="488" y="34" width="118" height="34" rx="7" fill="#111936" stroke="#A78BFA" strokeOpacity="0.6" />
            <text x="547" y="55" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="600">VM 2 (Guest OS)</text>
            <rect x="354" y="75" width="252" height="29" rx="7" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" />
            <text x="480" y="93" textAnchor="middle" fill="#EDE9FE" fontSize="10" fontWeight="700">Hypervisor App (VirtualBox · VMware)</text>
            <rect x="354" y="110" width="252" height="29" rx="7" fill="#1E1B4B" stroke="#818CF8" strokeOpacity="0.6" />
            <text x="480" y="128" textAnchor="middle" fill="#C7D2FE" fontSize="10" fontWeight="600">Host OS (Windows / macOS / Linux)</text>
            <rect x="354" y="145" width="252" height="27" rx="7" fill="#0B1124" stroke="rgba(255,255,255,0.25)" />
            <text x="480" y="162" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">Physical Laptop Hardware</text>
            <text x="480" y="191" textAnchor="middle" fill="#FBBF24" fontSize="9.5">Extra OS layer = Easy setup, slightly slower</text>
          </svg>
        </Frame>
      );

    case 'u2-t2':
      return (
        <Frame title="Visual diagram · Virtual Machines vs Containers" subtitle="Full Guest OS per app vs shared Host Kernel">
          <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="Architecture difference between virtual machines and Docker containers">
            {/* VM side */}
            <text x="160" y="22" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700" fontFamily="Outfit">Virtual Machines (Heavy · GBs)</text>
            {[34, 168].map((x, i) => (
              <g key={x}>
                <rect x={x} y="34" width="118" height="28" rx="6" fill="#111936" stroke="#FBBF24" strokeOpacity="0.6" />
                <text x={x + 59} y="52" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="600">App {i + 1} + Libs</text>
                <rect x={x} y="66" width="118" height="32" rx="6" fill="rgba(251,191,36,0.16)" stroke="#FBBF24" strokeOpacity="0.45" />
                <text x={x + 59} y="86" textAnchor="middle" fill="#FDE68A" fontSize="9.5">Full Guest OS</text>
              </g>
            ))}
            <rect x="34" y="106" width="252" height="28" rx="6" fill="#1E293B" stroke="rgba(255,255,255,0.2)" />
            <text x="160" y="124" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">Hypervisor</text>
            <rect x="34" y="140" width="252" height="28" rx="6" fill="#0B1124" stroke="rgba(255,255,255,0.2)" />
            <text x="160" y="158" textAnchor="middle" fill="#94A3B8" fontSize="10">Host OS + Hardware</text>
            <text x="160" y="186" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Boot: 30–60 sec · High RAM usage</text>

            {/* Container side */}
            <text x="480" y="22" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700" fontFamily="Outfit">Containers (Light · MBs)</text>
            {[354, 440, 526].map((x, i) => (
              <g key={x}>
                <rect x={x} y="34" width="78" height="44" rx="6" fill="rgba(56,189,248,0.2)" stroke="#38BDF8" strokeOpacity="0.7" />
                <text x={x + 39} y="53" textAnchor="middle" fill="#F8FAFC" fontSize="9.5" fontWeight="600">App {i + 1}</text>
                <text x={x + 39} y="67" textAnchor="middle" fill="#BAE6FD" fontSize="8.5">Bins / Libs</text>
              </g>
            ))}
            <rect x="354" y="88" width="252" height="28" rx="6" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" />
            <text x="480" y="106" textAnchor="middle" fill="#EDE9FE" fontSize="10" fontWeight="700">Docker Engine (Namespaces + cgroups)</text>
            <rect x="354" y="122" width="252" height="46" rx="6" fill="#0B1124" stroke="rgba(56,189,248,0.35)" />
            <text x="480" y="143" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">Shared Host OS Kernel</text>
            <text x="480" y="158" textAnchor="middle" fill="#94A3B8" fontSize="9">Physical or Cloud Server</text>
            <text x="480" y="186" textAnchor="middle" fill="#34D399" fontSize="9.5">Boot: ~0.4 sec · Pack 10× more apps</text>
          </svg>
        </Frame>
      );

    case 'u2-t3':
      return (
        <Frame title="Visual diagram · Docker build, ship & run pipeline" subtitle="From text recipe to running container anywhere">
          <svg viewBox="0 0 640 132" className="w-full h-auto" role="img" aria-label="Dockerfile builds into Image, pushed to Docker Hub, run as Container">
            {[
              { x: 14, w: 122, t: 'Dockerfile', s: 'Text recipe', f: 'FROM · COPY · CMD', c: '#38BDF8', arrow: 'build' },
              { x: 176, w: 122, t: 'Docker Image', s: 'Read-only layers', f: 'app:v1.2 (immutable)', c: '#A78BFA', arrow: 'push / pull' },
              { x: 338, w: 122, t: 'Docker Hub', s: 'Cloud registry', f: 'Stores tagged images', c: '#34D399', arrow: 'run' },
              { x: 500, w: 126, t: 'Container', s: 'Live app process', f: 'Writable top layer', c: '#FBBF24' },
            ].map((b) => (
              <g key={b.t}>
                <rect x={b.x} y="24" width={b.w} height="84" rx="11" fill="#0B1124" stroke={b.c} strokeOpacity="0.65" strokeWidth="1.4" />
                <text x={b.x + b.w / 2} y="50" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="Outfit">{b.t}</text>
                <text x={b.x + b.w / 2} y="69" textAnchor="middle" fill={b.c} fontSize="9.5" fontWeight="600">{b.s}</text>
                <text x={b.x + b.w / 2} y="90" textAnchor="middle" fill="#94A3B8" fontSize="8.8" fontFamily="JetBrains Mono">{b.f}</text>
                {b.arrow && (
                  <>
                    <line x1={b.x + b.w + 2} y1="66" x2={b.x + b.w + 34} y2="66" stroke="#94A3B8" strokeWidth="1.5" />
                    <polygon points={`${b.x + b.w + 31},61 ${b.x + b.w + 39},66 ${b.x + b.w + 31},71`} fill="#94A3B8" />
                    <text x={b.x + b.w + 19} y="56" textAnchor="middle" fill="#CBD5E1" fontSize="8.5" fontFamily="JetBrains Mono">{b.arrow}</text>
                  </>
                )}
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 'u2-t4':
      return (
        <Frame title="Visual diagram · Kubernetes Pods, Deployments & Services" subtitle="Self-healing containers with a permanent address">
          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Kubernetes Service routing traffic to Deployment managing 3 Pods">
            {/* Traffic */}
            <rect x="14" y="68" width="90" height="54" rx="10" fill="#0F1B3D" stroke="#38BDF8" />
            <text x="59" y="92" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">Clients</text>
            <text x="59" y="107" textAnchor="middle" fill="#94A3B8" fontSize="9">HTTPS reqs</text>
            <line x1="104" y1="95" x2="136" y2="95" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon points="134,90 144,95 134,100" fill="#38BDF8" />

            {/* Service */}
            <rect x="146" y="54" width="126" height="82" rx="11" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="209" y="80" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="Outfit">Service</text>
            <text x="209" y="98" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">web-svc</text>
            <text x="209" y="114" textAnchor="middle" fill="#CBD5E1" fontSize="9">Stable IP &amp; DNS</text>
            <text x="209" y="126" textAnchor="middle" fill="#94A3B8" fontSize="8.5">Load-balances traffic</text>

            {/* Arrows to Pods */}
            <line x1="272" y1="78" x2="322" y2="62" stroke="#34D399" strokeWidth="1.4" />
            <line x1="272" y1="95" x2="322" y2="95" stroke="#34D399" strokeWidth="1.4" />
            <line x1="272" y1="112" x2="322" y2="128" stroke="#34D399" strokeWidth="1.4" />

            {/* Deployment Box */}
            <rect x="308" y="18" width="318" height="154" rx="13" fill="#0B1124" stroke="#A78BFA" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="5 3" />
            <text x="324" y="38" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="Outfit">Deployment (desired: 3 replicas · self-healing)</text>

            {[
              { x: 326, title: 'Pod 1', ip: '10.42.0.11' },
              { x: 424, title: 'Pod 2', ip: '10.42.0.12' },
              { x: 522, title: 'Pod 3', ip: '10.42.0.13' },
            ].map((p) => (
              <g key={p.title}>
                <rect x={p.x} y="54" width="88" height="84" rx="10" fill="#111936" stroke="#34D399" strokeOpacity="0.65" />
                <text x={p.x + 44} y="76" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">{p.title}</text>
                <rect x={p.x + 12} y="86" width="64" height="24" rx="5" fill="#070B1A" stroke="#38BDF8" strokeOpacity="0.5" />
                <text x={p.x + 44} y="102" textAnchor="middle" fill="#7DD3FC" fontSize="8.5" fontFamily="JetBrains Mono">Container</text>
                <text x={p.x + 44} y="126" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">{p.ip}</text>
              </g>
            ))}
            <text x="467" y="159" textAnchor="middle" fill="#94A3B8" fontSize="9.5">If Pod 2 crashes, Deployment spawns a fresh replacement automatically.</text>
          </svg>
        </Frame>
      );

    /* ---------------- UNIT 3 ---------------- */
    case 'u3-t1':
      return (
        <Frame title="Visual diagram · CALMS DevOps pillars" subtitle="Five principles uniting Dev & Ops">
          <svg viewBox="0 0 640 132" className="w-full h-auto" role="img" aria-label="CALMS five pillars of DevOps">
            {[
              { l: 'C', t: 'Culture', s: 'Shared ownership', d: 'Blameless fixes', c: '#38BDF8' },
              { l: 'A', t: 'Automation', s: 'Zero manual toil', d: 'CI/CD & IaC', c: '#60A5FA' },
              { l: 'L', t: 'Lean', s: 'Small batches', d: 'Fast feedback', c: '#A78BFA' },
              { l: 'M', t: 'Measurement', s: 'DORA metrics', d: 'Track MTTR & rate', c: '#34D399' },
              { l: 'S', t: 'Sharing', s: 'Open docs', d: 'Team-wide learning', c: '#FBBF24' },
            ].map((p, i) => {
              const x = 14 + i * 124;
              return (
                <g key={p.l}>
                  <rect x={x} y="16" width="114" height="100" rx="11" fill="#0B1124" stroke={p.c} strokeOpacity="0.6" strokeWidth="1.4" />
                  <text x={x + 57} y="46" textAnchor="middle" fill={p.c} fontSize="22" fontWeight="700" fontFamily="Outfit">{p.l}</text>
                  <text x={x + 57} y="68" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700">{p.t}</text>
                  <text x={x + 57} y="86" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">{p.s}</text>
                  <text x={x + 57} y="102" textAnchor="middle" fill="#94A3B8" fontSize="9">{p.d}</text>
                </g>
              );
            })}
          </svg>
        </Frame>
      );

    case 'u3-t2':
      return (
        <Frame title="Visual diagram · Infinite 8-stage DevOps lifecycle" subtitle="Continuous loop linking coding directly to monitoring">
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Infinite figure-eight DevOps lifecycle diagram">
            {/* Infinity Path */}
            <path
              d="M320,82 C260,12 110,12 110,82 C110,152 260,152 320,82 C380,12 530,12 530,82 C530,152 380,152 320,82 Z"
              fill="none"
              stroke="url(#devOpsGrad)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="devOpsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>
            <text x="195" y="87" textAnchor="middle" fill="#7DD3FC" fontSize="13" fontWeight="700" fontFamily="Outfit">DEV</text>
            <text x="445" y="87" textAnchor="middle" fill="#6EE7B7" fontSize="13" fontWeight="700" fontFamily="Outfit">OPS</text>
            {/* Labels */}
            {[
              { x: 185, y: 20, label: '1. Plan' },
              { x: 72, y: 86, label: '2. Code' },
              { x: 155, y: 152, label: '3. Build' },
              { x: 266, y: 140, label: '4. Test' },
              { x: 378, y: 24, label: '5. Release' },
              { x: 486, y: 28, label: '6. Deploy' },
              { x: 568, y: 86, label: '7. Operate' },
              { x: 455, y: 152, label: '8. Monitor' },
            ].map((l) => (
              <text key={l.label} x={l.x} y={l.y} textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans">
                {l.label}
              </text>
            ))}
          </svg>
        </Frame>
      );

    case 'u3-t3':
      return (
        <Frame title="Visual diagram · CI/CD pipeline & Blue-Green deploy" subtitle="Automated safety gates before users see code">
          <svg viewBox="0 0 640 148" className="w-full h-auto" role="img" aria-label="Git commit flowing through CI build/test into Blue-Green deployment">
            {[
              { x: 14, w: 94, t: 'Git Push', s: 'Feature PR', c: '#38BDF8' },
              { x: 132, w: 98, t: 'Build', s: 'Docker image', c: '#60A5FA' },
              { x: 254, w: 98, t: 'Auto Test', s: 'Pass / Block', c: '#A78BFA' },
              { x: 376, w: 92, t: 'Router', s: 'Flip traffic', c: '#FBBF24' },
            ].map((n, i) => (
              <g key={n.t}>
                <rect x={n.x} y="42" width={n.w} height="62" rx="10" fill="#0B1124" stroke={n.c} strokeOpacity="0.65" strokeWidth="1.4" />
                <text x={n.x + n.w / 2} y="69" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">{n.t}</text>
                <text x={n.x + n.w / 2} y="86" textAnchor="middle" fill={n.c} fontSize="9.5">{n.s}</text>
                {i < 3 && (
                  <>
                    <line x1={n.x + n.w} y1="73" x2={n.x + n.w + 20} y2="73" stroke="#94A3B8" strokeWidth="1.5" />
                    <polygon points={`${n.x + n.w + 17},68 ${n.x + n.w + 24},73 ${n.x + n.w + 17},78`} fill="#94A3B8" />
                  </>
                )}
              </g>
            ))}
            {/* Blue & Green */}
            <line x1="468" y1="62" x2="498" y2="44" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="3 2" />
            <line x1="468" y1="84" x2="498" y2="102" stroke="#34D399" strokeWidth="2" />
            <rect x="500" y="20" width="126" height="46" rx="9" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" strokeOpacity="0.55" />
            <text x="563" y="40" textAnchor="middle" fill="#7DD3FC" fontSize="10.5" fontWeight="700">Blue (v1.0 old)</text>
            <text x="563" y="55" textAnchor="middle" fill="#94A3B8" fontSize="8.8">Instant rollback ready</text>
            <rect x="500" y="80" width="126" height="46" rx="9" fill="rgba(52,211,153,0.16)" stroke="#34D399" strokeWidth="1.5" />
            <text x="563" y="100" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontWeight="700">Green (v1.1 live)</text>
            <text x="563" y="115" textAnchor="middle" fill="#CBD5E1" fontSize="8.8">Receiving 100% users</text>
          </svg>
        </Frame>
      );

    case 'u3-t4':
      return (
        <Frame title="Visual diagram · Infrastructure as Code (Terraform / CloudFormation)" subtitle="Describe desired state once → zero drift">
          <svg viewBox="0 0 640 132" className="w-full h-auto" role="img" aria-label="IaC workflow from code file to init, plan, apply, and cloud resources">
            {[
              { x: 14, w: 120, t: 'main.tf / YAML', s: 'Desired state in Git', c: '#A78BFA' },
              { x: 170, w: 112, t: 'plan', s: 'Preview + / - diff', c: '#38BDF8' },
              { x: 318, w: 112, t: 'apply', s: 'Provision via API', c: '#34D399' },
              { x: 466, w: 160, t: 'Cloud Resources', s: 'VPC · Servers · DB · IAM', c: '#FBBF24' },
            ].map((b, i) => (
              <g key={b.t}>
                <rect x={b.x} y="24" width={b.w} height="76" rx="10" fill="#0B1124" stroke={b.c} strokeOpacity="0.65" strokeWidth="1.4" />
                <text x={b.x + b.w / 2} y="55" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono">{b.t}</text>
                <text x={b.x + b.w / 2} y="76" textAnchor="middle" fill={b.c} fontSize="9.5">{b.s}</text>
                {i < 3 && (
                  <>
                    <line x1={b.x + b.w} y1="62" x2={b.x + b.w + 30} y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <polygon points={`${b.x + b.w + 27},57 ${b.x + b.w + 35},62 ${b.x + b.w + 27},67`} fill="#94A3B8" />
                  </>
                )}
              </g>
            ))}
            <text x="320" y="120" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
              Tracked by state file (terraform.tfstate) so changes never duplicate resources
            </text>
          </svg>
        </Frame>
      );

    /* ---------------- UNIT 4 ---------------- */
    case 'u4-t1':
      return (
        <Frame title="Visual diagram · Web Console vs Cloud CLI" subtitle="Pick the right interface for the job">
          <svg viewBox="0 0 640 132" className="w-full h-auto" role="img" aria-label="Comparison between web console clicks and automated cloud CLI">
            <rect x="16" y="18" width="286" height="96" rx="12" fill="#0B1124" stroke="#A78BFA" strokeOpacity="0.55" />
            <text x="159" y="42" textAnchor="middle" fill="#C4B5FD" fontSize="12" fontWeight="700" fontFamily="Outfit">Web Console (GUI)</text>
            <text x="159" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="10.5">AWS Console · Azure Portal · GCP UI</text>
            <text x="159" y="84" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Great for visual learning, billing &amp; debugging</text>
            <text x="159" y="100" textAnchor="middle" fill="#FBBF24" fontSize="9">Slow &amp; error-prone for repeated deploys</text>

            <rect x="338" y="18" width="286" height="96" rx="12" fill="#0B1124" stroke="#38BDF8" strokeOpacity="0.65" />
            <text x="481" y="42" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="700" fontFamily="Outfit">Cloud CLI (aws / az / gcloud)</text>
            <text x="481" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">az webapp up · aws s3 sync</text>
            <text x="481" y="84" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Scriptable, fast, plugs straight into CI/CD</text>
            <text x="481" y="100" textAnchor="middle" fill="#34D399" fontSize="9">Same command works identically every time</text>
          </svg>
        </Frame>
      );

    case 'u4-t2':
      return (
        <Frame title="Visual diagram · Ansible vs Chef architecture" subtitle="Agentless SSH push vs agent-based pull">
          <svg viewBox="0 0 640 162" className="w-full h-auto" role="img" aria-label="Ansible agentless push vs Chef agent-based pull diagram">
            {/* Ansible */}
            <text x="160" y="22" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700" fontFamily="Outfit">Ansible · Push (Agentless YAML)</text>
            <rect x="26" y="54" width="102" height="62" rx="10" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" />
            <text x="77" y="81" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">Control Node</text>
            <text x="77" y="98" textAnchor="middle" fill="#7DD3FC" fontSize="9" fontFamily="JetBrains Mono">playbook.yml</text>
            {[38, 76, 114].map((y, i) => (
              <g key={y}>
                <line x1="128" y1="85" x2="188" y2={y + 13} stroke="#38BDF8" strokeWidth="1.4" />
                <rect x="192" y={y} width="96" height="26" rx="6" fill="#0B1124" stroke="rgba(255,255,255,0.2)" />
                <text x="240" y={y + 17} textAnchor="middle" fill="#E2E8F0" fontSize="9.5">Server {i + 1} (SSH)</text>
              </g>
            ))}
            <text x="160" y="152" textAnchor="middle" fill="#34D399" fontSize="9.5">Zero agents needed on target servers</text>

            <line x1="320" y1="20" x2="320" y2="152" stroke="rgba(255,255,255,0.09)" strokeDasharray="4 3" />

            {/* Chef */}
            <text x="480" y="22" textAnchor="middle" fill="#A78BFA" fontSize="12" fontWeight="700" fontFamily="Outfit">Chef · Pull (Agent-Based Ruby)</text>
            <rect x="346" y="54" width="102" height="62" rx="10" fill="rgba(167,139,250,0.16)" stroke="#A78BFA" />
            <text x="397" y="81" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">Chef Server</text>
            <text x="397" y="98" textAnchor="middle" fill="#DDD6FE" fontSize="9" fontFamily="JetBrains Mono">cookbook.rb</text>
            {[38, 76, 114].map((y, i) => (
              <g key={y}>
                <line x1="510" y1={y + 13} x2="452" y2="85" stroke="#A78BFA" strokeWidth="1.4" />
                <polygon points="455,81 448,85 455,89" fill="#A78BFA" />
                <rect x="512" y={y} width="102" height="26" rx="6" fill="#0B1124" stroke="#A78BFA" strokeOpacity="0.45" />
                <text x="563" y={y + 17} textAnchor="middle" fill="#E2E8F0" fontSize="9.2">Node {i + 1} + Agent</text>
              </g>
            ))}
            <text x="480" y="152" textAnchor="middle" fill="#FBBF24" fontSize="9.5">Nodes pull updates periodically via Chef Client</text>
          </svg>
        </Frame>
      );

    case 'u4-t3':
      return (
        <Frame title="Visual diagram · Monitoring, logging & alert loop" subtitle="CloudWatch & Azure Monitor in action">
          <svg viewBox="0 0 640 138" className="w-full h-auto" role="img" aria-label="Apps emit Metrics, Logs, Traces into CloudWatch/Azure Monitor triggering alarms and auto-scaling">
            <rect x="14" y="34" width="110" height="70" rx="10" fill="#0B1124" stroke="#38BDF8" />
            <text x="69" y="64" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">Live App</text>
            <text x="69" y="82" textAnchor="middle" fill="#94A3B8" fontSize="9">VMs · K8s · FaaS</text>

            {/* 3 pillars */}
            {['Metrics (CPU%)', 'Logs (Events)', 'Traces (Paths)'].map((sig, i) => {
              const y = 18 + i * 38;
              return (
                <g key={sig}>
                  <line x1="124" y1="69" x2="176" y2={y + 14} stroke="#60A5FA" strokeWidth="1.3" />
                  <rect x="178" y={y} width="118" height="28" rx="6" fill="#111936" stroke="#60A5FA" strokeOpacity="0.6" />
                  <text x="237" y={y + 18} textAnchor="middle" fill="#E0F2FE" fontSize="9.5" fontWeight="600">{sig}</text>
                  <line x1="296" y1={y + 14} x2="342" y2="69" stroke="#A78BFA" strokeWidth="1.3" />
                </g>
              );
            })}

            <rect x="344" y="32" width="128" height="74" rx="10" fill="rgba(167,139,250,0.16)" stroke="#A78BFA" />
            <text x="408" y="60" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">CloudWatch /</text>
            <text x="408" y="75" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">Azure Monitor</text>
            <text x="408" y="93" textAnchor="middle" fill="#DDD6FE" fontSize="9">CPU &gt; 75%?</text>

            <line x1="472" y1="54" x2="504" y2="42" stroke="#FBBF24" strokeWidth="1.4" />
            <line x1="472" y1="84" x2="504" y2="96" stroke="#34D399" strokeWidth="1.4" />
            <rect x="506" y="18" width="120" height="44" rx="8" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" />
            <text x="566" y="38" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">Alert / SNS</text>
            <text x="566" y="52" textAnchor="middle" fill="#CBD5E1" fontSize="8.8">Page team on-call</text>
            <rect x="506" y="76" width="120" height="44" rx="8" fill="rgba(52,211,153,0.14)" stroke="#34D399" />
            <text x="566" y="96" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">Auto-Scale</text>
            <text x="566" y="110" textAnchor="middle" fill="#CBD5E1" fontSize="8.8">Add servers fast</text>
          </svg>
        </Frame>
      );

    case 'u4-t4':
      return (
        <Frame title="Visual diagram · Event-driven serverless (FaaS)" subtitle="Scales from 0 → N → 0 with zero idle cost">
          <svg viewBox="0 0 640 132" className="w-full h-auto" role="img" aria-label="Events triggering serverless functions automatically with pay-per-execution billing">
            {['HTTP API Call', 'File Uploaded', 'Queue / Cron'].map((ev, i) => {
              const y = 16 + i * 36;
              return (
                <g key={ev}>
                  <rect x="14" y={y} width="126" height="28" rx="6" fill="#0B1124" stroke="#38BDF8" strokeOpacity="0.6" />
                  <text x="77" y={y + 18} textAnchor="middle" fill="#E0F2FE" fontSize="9.8" fontWeight="600">{ev}</text>
                  <line x1="140" y1={y + 14} x2="210" y2="66" stroke="#38BDF8" strokeWidth="1.4" />
                </g>
              );
            })}
            <rect x="212" y="28" width="174" height="76" rx="12" fill="rgba(167,139,250,0.18)" stroke="#A78BFA" strokeWidth="1.6" />
            <text x="299" y="55" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700" fontFamily="Outfit">Serverless Function</text>
            <text x="299" y="73" textAnchor="middle" fill="#DDD6FE" fontSize="9.5">Lambda · Azure Func · Cloud Run</text>
            <text x="299" y="90" textAnchor="middle" fill="#34D399" fontSize="9" fontFamily="JetBrains Mono">0 idle cost · auto-scales</text>

            <line x1="386" y1="66" x2="438" y2="66" stroke="#34D399" strokeWidth="1.6" />
            <polygon points="435,61 444,66 435,71" fill="#34D399" />

            <rect x="446" y="28" width="178" height="76" rx="12" fill="#0B1124" stroke="#34D399" strokeOpacity="0.65" />
            <text x="535" y="55" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">Managed Services</text>
            <text x="535" y="74" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">Database · Object Storage · Email</text>
            <text x="535" y="91" textAnchor="middle" fill="#94A3B8" fontSize="8.8">Shuts down when idle</text>
          </svg>
        </Frame>
      );

    default:
      return null;
  }
}

export function UnitUseCaseDiagram({ unitId }: { unitId: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' }) {
  const configs = {
    'unit-1': {
      title: 'Use case blueprint · Privacy-sensitive enterprise cloud',
      steps: ['Sensitive DB\n(Private Cloud)', 'Encrypted VPN\n/ Direct Link', 'Web Portal &\nElastic Analytics', 'IAM + Audit\n(SOC2 / HIPAA)'],
      color: '#38BDF8',
    },
    'unit-2': {
      title: 'Use case blueprint · Docker → Kubernetes scale',
      steps: ['App + Dockerfile\n(Multi-stage)', 'Docker Hub\n(Image Tag)', 'K8s Deployment\n(3→8 Pods)', 'K8s Service\n(Load Balancer)'],
      color: '#A78BFA',
    },
    'unit-3': {
      title: 'Use case blueprint · Automated CI/CD + IaC',
      steps: ['Git PR\n(Code + HCL)', 'CI Pipeline\n(Lint & Test)', 'Terraform Apply\n(VPC & Compute)', 'Zero-Downtime\nDeploy'],
      color: '#34D399',
    },
    'unit-4': {
      title: 'Use case blueprint · Staging automation & scaling',
      steps: ['CLI + Ansible\n(Stage Setup)', 'CloudWatch\nCPU > 75%', 'Auto Scaling\n(+2 Instances)', 'Alert & Scale\nDown Off-Hours'],
      color: '#FBBF24',
    },
  };
  const cfg = configs[unitId];
  return (
    <div className="rounded-lg bg-[#060A18] border border-white/[0.08] p-3.5 space-y-2">
      <p className="text-[11px] font-medium" style={{ color: cfg.color }}>{cfg.title}</p>
      <div className="grid grid-cols-2 gap-2">
        {cfg.steps.map((step, i) => (
          <div key={i} className="rounded-md bg-[#0B1124] border border-white/[0.07] px-2.5 py-2 text-[10.5px] text-slate-200 leading-snug whitespace-pre-line">
            <span className="font-mono text-[9.5px] mr-1 opacity-70">0{i + 1}</span>
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}
