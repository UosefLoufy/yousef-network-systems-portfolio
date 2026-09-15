import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Cloud,
  Code2,
  Download,
  Github,
  Linkedin,
  Menu,
  Network,
  Server,
  ShieldCheck,
  Terminal,
  Wifi,
  X,
} from "lucide-react";

const skills = [
  { label: "Networking", value: 84, icon: Network, tone: "lime" },
  { label: "POS Infrastructure", value: 82, icon: Server, tone: "orange" },
  { label: "Oracle Cloud", value: 64, icon: Cloud, tone: "blue" },
  { label: "Windows Server", value: 60, icon: ShieldCheck, tone: "violet" },
];

const timeline = [
  {
    period: "Nov 2025 — Present",
    role: "System Engineer",
    company: "Advanced Computer Technology · ACT",
    copy: "Supporting Oracle Symphony environments across on-premises servers and Oracle Cloud, with a focus on stability, connectivity, migration, restoration, and implementation support.",
    active: true,
  },
  {
    period: "Nov 2023 — Oct 2025",
    role: "Hardware Engineer",
    company: "Advanced Computer Technology · ACT",
    copy: "Field support for POS hardware and enterprise networking environments, combining practical troubleshooting, ticketing, deployment, and SLA-oriented operations.",
  },
  {
    period: "Jun 2017 — Jun 2021",
    role: "IT Specialist → Network Engineer",
    company: "Wasla Outsourcing",
    copy: "Progressed from endpoint and Active Directory support into network operations across multiple branches, with Cisco and HP switching, cabling documentation, and traffic analysis.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-lime-300/80">
      <span className="h-px w-8 bg-lime-300/70" />
      {children}
    </div>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl font-bold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-400">{label}</div>
    </div>
  );
}

export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNode, setActiveNode] = useState("core");
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [contactStatus, setContactStatus] = useState<"idle" | "ready" | "error">("idle");
  const [livePoints, setLivePoints] = useState([42, 51, 47, 64, 58, 72, 66, 78, 71, 84, 76, 89, 83, 92, 88, 95]);
  const [liveMetric, setLiveMetric] = useState({ latency: 18, packetLoss: 0.08, throughput: 842 });

  const nodes = useMemo(
    () => ({
      core: { label: "CORE ROUTER", status: "Healthy", detail: "Central routing & policy layer" },
      edge: { label: "EDGE SWITCH", status: "Healthy", detail: "Access layer connectivity" },
      cloud: { label: "ORACLE CLOUD", status: "Monitored", detail: "Cloud workload visibility" },
    }),
    [],
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLivePoints((current) => [...current.slice(-17), Math.max(34, Math.min(98, current[current.length - 1] + Math.round((Math.random() - 0.44) * 16))) ]);
      setLiveMetric({ latency: Math.max(12, Math.round(18 + (Math.random() - 0.5) * 10)), packetLoss: Number(Math.max(0.01, Math.random() * 0.16).toFixed(2)), throughput: Math.max(620, Math.round(842 + (Math.random() - 0.5) * 180)) });
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const handleContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message || !email.includes("@")) { setContactStatus("error"); return; }
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:uosefabdelhakem@gmail.com?subject=${subject}&body=${body}`;
    setContactStatus("ready");
  };

  const chartPoints = livePoints.map((value, index) => `${(index / (livePoints.length - 1)) * 100},${100 - value}`).join(" ");

  const visibleSkills = showAllSkills
    ? [...skills, { label: "Python Automation", value: 56, icon: Code2, tone: "pink" }, { label: "Linux & Firebase", value: 42, icon: Terminal, tone: "slate" }]
    : skills;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#071015] text-slate-100 selection:bg-lime-300 selection:text-[#071015]">
      <div className="pointer-events-none fixed inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.15)_1px,transparent_1px)] [background-size:44px_44px]" />
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#071015]/85 backdrop-blur-xl">
        <div className="container flex h-[72px] items-center justify-between">
          <a href="#top" className="group flex items-center gap-3" aria-label="Yousef Abdelhakem home">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-lime-300/30 bg-lime-300/10 font-display text-sm font-bold text-lime-200 transition group-hover:bg-lime-300 group-hover:text-[#071015]">YA</span>
            <span className="font-display text-sm font-semibold tracking-wide text-white">UOSEF<span className="text-lime-300">.</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a className="transition hover:text-white" href="#work">Experience</a>
            <a className="transition hover:text-white" href="#project">Featured project</a>
            <a className="transition hover:text-white" href="#skills">Stack</a>
            <a className="transition hover:text-white" href="#contact">Contact</a>
          </nav>
          <a href="https://github.com/UosefLoufy" target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-lime-300/50 hover:text-lime-200 md:flex"><Github size={15} /> GitHub <ArrowUpRight size={14} /></a>
          <button className="rounded-lg p-2 text-slate-300 md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
        {mobileOpen && <nav className="container flex flex-col gap-4 border-t border-white/10 py-5 text-sm text-slate-300 md:hidden"><a href="#work" onClick={() => setMobileOpen(false)}>Experience</a><a href="#project" onClick={() => setMobileOpen(false)}>Featured project</a><a href="#skills" onClick={() => setMobileOpen(false)}>Stack</a><a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a></nav>}
      </header>

      <main id="top" className="relative">
        <section className="container grid min-h-[calc(100vh-72px)] items-center gap-16 py-20 lg:grid-cols-[1.08fr_.92fr] lg:py-24">
          <div className="relative z-10">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/[0.06] px-3 py-2 text-xs font-medium text-lime-200"><CircleDot size={13} className="animate-pulse" /> Available for the next infrastructure challenge</div>
            <h1 className="max-w-4xl font-display text-[clamp(3.6rem,8vw,7.5rem)] font-bold leading-[.88] tracking-[-0.07em] text-white">Networks that<br /><span className="text-lime-300">stay ready.</span></h1>
            <p className="mt-9 max-w-xl text-lg leading-8 text-slate-400">Network & Systems Engineer building dependable IT infrastructure across on-premises environments, enterprise support, POS operations, and Oracle Cloud.</p>
            <div className="mt-10 flex flex-wrap items-center gap-4"><a href="#project" className="group inline-flex items-center gap-3 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-[#071015] transition hover:bg-lime-200">Explore the work <ArrowUpRight size={17} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></a><a href="https://www.linkedin.com/in/uosef-abdelhakem" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/35 hover:bg-white/5"><Linkedin size={16} /> LinkedIn</a></div>
            <div className="mt-16 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6"><Metric value="9+ yrs" label="in IT operations" /><Metric value="L2/L3" label="network thinking" /><Metric value="Cloud + On-prem" label="hands-on context" /></div>
          </div>
          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -inset-10 rounded-full bg-lime-300/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c1a1e] p-5 shadow-2xl shadow-black/30">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-lime-300 shadow-[0_0_12px_#b9f227]" /><span className="font-display text-xs font-semibold tracking-widest text-slate-300">INFRASTRUCTURE / LIVE VIEW</span></div><span className="text-[10px] text-slate-500">v1.0.26</span></div>
              <div className="relative h-[330px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#081317] [background-image:radial-gradient(circle_at_50%_50%,rgba(185,242,39,.1),transparent_34%),linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:auto,32px_32px,32px_32px]">
                <div className="absolute left-[13%] top-[22%] h-px w-[33%] bg-gradient-to-r from-transparent via-lime-300 to-lime-300" /><div className="absolute left-[50%] top-[51%] h-px w-[37%] rotate-[24deg] bg-gradient-to-r from-lime-300 via-orange-300 to-transparent" /><div className="absolute left-[52%] top-[51%] h-[27%] w-px bg-gradient-to-b from-lime-300 to-blue-300" />
                {Object.entries(nodes).map(([key, node], i) => <button key={key} onClick={() => setActiveNode(key)} className={`absolute grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border text-center transition ${activeNode === key ? "scale-110 border-lime-300 bg-lime-300/15 shadow-[0_0_28px_rgba(185,242,39,.2)]" : "border-white/15 bg-[#102126] hover:border-lime-300/60"}`} style={{ left: i === 0 ? "50%" : i === 1 ? "18%" : "79%", top: i === 0 ? "52%" : i === 1 ? "27%" : "78%" }}><span><Wifi size={18} className="mx-auto mb-1 text-lime-300" /><span className="block text-[9px] font-bold tracking-wide text-white">{node.label}</span></span></button>)}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-[10px]"><span className="text-slate-500">SELECTED NODE</span><span className="font-semibold text-lime-200">{nodes[activeNode as keyof typeof nodes].status} · {nodes[activeNode as keyof typeof nodes].detail}</span></div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">99.9%</div><div className="text-[10px] text-slate-500">uptime target</div></div><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">24/7</div><div className="text-[10px] text-slate-500">operations mindset</div></div><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">L3</div><div className="text-[10px] text-slate-500">troubleshooting</div></div></div>
            </div>
          </div>
        </section>

        <section id="work" className="container border-t border-white/10 py-24"><div className="grid gap-16 lg:grid-cols-[.7fr_1.3fr]"><div><SectionLabel>Field experience</SectionLabel><h2 className="max-w-md font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">From the endpoint to the cloud.</h2><p className="mt-6 max-w-sm leading-7 text-slate-400">A practical path through support, networking, hardware, and systems engineering — always close to the real infrastructure.</p></div><div className="space-y-4">{timeline.map((item) => <article key={item.role} className={`group relative rounded-2xl border p-6 transition hover:-translate-y-1 ${item.active ? "border-lime-300/35 bg-lime-300/[0.06]" : "border-white/10 bg-white/[0.025] hover:border-white/20"}`}><div className="flex flex-col justify-between gap-4 md:flex-row"><div><div className="mb-2 flex items-center gap-2 text-xs text-lime-300"><span className="h-1.5 w-1.5 rounded-full bg-lime-300" />{item.period}</div><h3 className="font-display text-xl font-semibold text-white">{item.role}</h3><p className="mt-1 text-sm text-slate-500">{item.company}</p></div><ChevronRight className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-lime-300" /></div><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400">{item.copy}</p></article>)}</div></div></section>

        <section id="project" className="border-y border-white/10 bg-[#0a171b] py-24"><div className="container"><div className="grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:items-end"><div><SectionLabel>Featured build</SectionLabel><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-300/25 bg-orange-300/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-orange-200">Concept project · built for this portfolio</div><h2 className="max-w-xl font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">InfraPulse<span className="text-orange-300">.</span></h2><p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">A compact infrastructure health dashboard concept that turns network signals into an operational story: what is healthy, what needs attention, and where to troubleshoot first.</p><div className="mt-8 flex flex-wrap gap-2">{["React", "TypeScript", "Network ops", "Observability"].map((tag) => <span key={tag} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300">{tag}</span>)}</div></div><div className="rounded-[1.75rem] border border-white/10 bg-[#071015] p-5 shadow-2xl shadow-black/20"><div className="mb-6 flex items-center justify-between"><div><div className="font-display text-sm font-semibold text-white">Environment health</div><div className="mt-1 text-xs text-slate-500">A static concept based on real infrastructure workflows</div></div><div className="flex items-center gap-2 text-xs text-lime-300"><span className="h-2 w-2 animate-pulse rounded-full bg-lime-300" /> Operational</div></div><div className="grid gap-3 sm:grid-cols-3">{[{name:"Network", value:"98.4", unit:"% health", icon:Network, color:"text-lime-300"},{name:"Services", value:"12/12", unit:"available", icon:Server, color:"text-blue-300"},{name:"Incidents", value:"02", unit:"this week", icon:ShieldCheck, color:"text-orange-300"}].map(({name,value,unit,icon:Icon,color}) => <div key={name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="flex items-center justify-between text-xs text-slate-500"><span>{name}</span><Icon size={15} className={color} /></div><div className="mt-6 font-display text-3xl font-bold text-white">{value}</div><div className="mt-1 text-xs text-slate-500">{unit}</div><div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${name === "Incidents" ? "w-[24%] bg-orange-300" : name === "Services" ? "w-full bg-blue-300" : "w-[98%] bg-lime-300"}`} /></div></div>)}</div><div className="mt-4 rounded-2xl border border-white/10 p-4"><div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs"><span className="font-semibold text-slate-300">Live signal activity</span><span className="flex items-center gap-2 text-lime-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" /> updates every 1.8s</span></div><div className="relative h-28 overflow-hidden rounded-xl bg-white/[0.025]"><div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:25% 25%]" /><svg viewBox="0 0 100 100" preserveAspectRatio="none" className="relative h-full w-full"><polyline points={chartPoints} fill="none" stroke="#b9f227" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /><polyline points={`0,100 ${chartPoints} 100,100`} fill="url(#pulseFill)" stroke="none" /><defs><linearGradient id="pulseFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b9f227" stopOpacity=".22" /><stop offset="1" stopColor="#b9f227" stopOpacity="0" /></linearGradient></defs></svg></div><div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px]"><div><span className="block font-display text-base text-white">{liveMetric.latency}ms</span><span className="text-slate-600">latency</span></div><div><span className="block font-display text-base text-white">{liveMetric.packetLoss}%</span><span className="text-slate-600">packet loss</span></div><div><span className="block font-display text-base text-white">{liveMetric.throughput}Mbps</span><span className="text-slate-600">throughput</span></div></div></div></div></div></div></section>

        <section id="skills" className="container py-24"><div className="grid gap-16 lg:grid-cols-[1fr_.9fr]"><div><SectionLabel>Technical stack</SectionLabel><h2 className="max-w-lg font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">Strong where systems meet reality.</h2><p className="mt-6 max-w-lg leading-7 text-slate-400">A working toolkit shaped by live environments: diagnosing under pressure, documenting clearly, and keeping people connected to the systems they rely on.</p><div className="mt-9 grid gap-3 sm:grid-cols-2">{visibleSkills.map(({label,value,icon:Icon,tone}) => <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-lime-300/30 hover:bg-white/[0.04]"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-xl bg-${tone === "lime" ? "lime" : tone === "orange" ? "orange" : tone === "blue" ? "blue" : tone === "violet" ? "violet" : "slate"}-300/10`}><Icon size={17} className={`text-${tone === "lime" ? "lime" : tone === "orange" ? "orange" : tone === "blue" ? "blue" : tone === "violet" ? "violet" : "slate"}-300`} /></span><span className="text-sm font-semibold text-slate-200">{label}</span></div><span className="font-display text-sm text-slate-400">{value}%</span></div><div className="mt-4 h-1 rounded-full bg-white/10"><div className={`h-full rounded-full ${tone === "orange" ? "bg-orange-300" : tone === "blue" ? "bg-blue-300" : tone === "violet" ? "bg-violet-300" : tone === "pink" ? "bg-pink-300" : tone === "slate" ? "bg-slate-300" : "bg-lime-300"}`} style={{ width: `${value}%` }} /></div></div>)}</div><button onClick={() => setShowAllSkills(!showAllSkills)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-lime-300 transition hover:text-lime-200">{showAllSkills ? "Show core skills" : "View supporting skills"}<ChevronRight size={16} className={showAllSkills ? "rotate-90" : ""} /></button></div><div className="rounded-[1.75rem] border border-white/10 bg-[#0c1a1e] p-7"><div className="mb-8 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-300/10 text-lime-300"><Terminal size={19} /></span><div><div className="font-display font-semibold text-white">How I work</div><div className="text-xs text-slate-500">Operational principles</div></div></div><div className="space-y-6">{[["01", "Observe first", "Understand the signal before changing the system."],["02", "Fix with context", "Solve the immediate issue without losing the bigger picture."],["03", "Document the path", "Make the next diagnosis faster for the whole team."]].map(([number,title,copy]) => <div key={number} className="flex gap-4"><span className="font-display text-sm text-lime-300/70">{number}</span><div><div className="font-semibold text-white">{title}</div><p className="mt-1 text-sm leading-6 text-slate-500">{copy}</p></div></div>)}</div></div></div></section>

        <section id="contact" className="container pb-24"><div className="relative overflow-hidden rounded-[2rem] border border-lime-300/20 bg-lime-300 p-8 text-[#071015] md:p-14"><div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[40px] border-[#071015]/[0.08]" /><div className="relative grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end"><div><div className="mb-4 text-[11px] font-bold uppercase tracking-[0.28em] text-[#071015]/60">Let’s make the infrastructure calmer</div><h2 className="max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">The next system<br />deserves a clear view.</h2><p className="mt-5 max-w-md text-sm leading-6 text-[#071015]/70">Send a brief and your email app will open a prepared message addressed directly to Uosef.</p></div><form onSubmit={handleContact} className="rounded-2xl bg-[#071015]/[0.08] p-4" noValidate><div className="grid gap-3 sm:grid-cols-2"><input name="name" required aria-label="Your name" placeholder="Your name" className="rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" /><input name="email" type="email" required aria-label="Your email" placeholder="Your email" className="rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" /></div><textarea name="message" required aria-label="Your message" placeholder="Tell me what you are building..." rows={4} className="mt-3 w-full resize-none rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-medium text-[#071015]/70">{contactStatus === "error" ? "Please complete all fields with a valid email." : contactStatus === "ready" ? "Your email app should be opening now." : "No data is stored on this website."}</span><button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#071015] px-5 py-3 text-sm font-bold text-lime-300 transition hover:bg-[#122229]"><Download size={16} /> Send message</button></div></form></div></div></section>
      </main>
      <footer className="border-t border-white/10"><div className="container flex flex-col justify-between gap-4 py-7 text-xs text-slate-500 sm:flex-row"><span>© 2026 Uosef Abdelhakem. Built around reliable systems.</span><span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-lime-300" /> Privacy-safe professional profile</span></div></footer>
    </div>
  );
}
