import { FormEvent, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Cloud,
  Code2,
  Copy,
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

const LINKEDIN_URL = "https://www.linkedin.com/in/uosef-abdelhakem";
const GITHUB_URL = "https://github.com/UosefLoufy";

const skills = [
  {
    label: "Networking",
    detail: "Cisco routing & switching, branch connectivity, traffic analysis",
    icon: Network,
    tone: "lime",
  },
  {
    label: "Systems",
    detail: "Windows Server, Active Directory, Linux administration",
    icon: Server,
    tone: "orange",
  },
  {
    label: "Cloud",
    detail: "Oracle Cloud (OCI), Azure, and AWS environments",
    icon: Cloud,
    tone: "blue",
  },
  {
    label: "Monitoring & support",
    detail: "Monitoring and ticketing tools, SLA-oriented operations",
    icon: ShieldCheck,
    tone: "violet",
  },
];

const supportingSkills = [
  {
    label: "Automation",
    detail: "Python and PowerShell tools that remove repetitive operations work",
    icon: Code2,
    tone: "pink",
  },
  {
    label: "Documentation",
    detail: "Network diagrams, asset registers, and runbooks teams can rely on",
    icon: Terminal,
    tone: "slate",
  },
];

const timeline = [
  {
    period: "Oct 2025 — Present",
    role: "System Engineer",
    company: "Advanced Computer Technology · ACT",
    copy: "Systems and cloud engineering across on-premises servers and Oracle Cloud: stability, connectivity, workload migration to OCI, restoration, and implementation support for a client base of 100+ clients and 1,000+ devices.",
    active: true,
  },
  {
    period: "Nov 2023 — Sep 2025",
    role: "Infrastructure Support Engineer",
    company: "Advanced Computer Technology · ACT",
    copy: "Enterprise infrastructure support combining practical troubleshooting, ticketing, deployment, and SLA-oriented operations across client environments.",
  },
  {
    period: "Jun 2017 — Jun 2021",
    role: "IT Specialist → Network Engineer",
    company: "Wasla Outsourcing",
    copy: "Progressed from endpoint and Active Directory support (Jun 2017 — Jul 2018) into network operations (Aug 2018 — Jun 2021) across multiple branches, with Cisco and HP switching, cabling documentation, and traffic analysis.",
  },
];

const operatingAreas = {
  network: {
    label: "CORE NETWORK",
    title: "Routing & switching",
    detail: "Cisco-based branch and core connectivity, diagnosed layer by layer",
  },
  cloud: {
    label: "CLOUD",
    title: "OCI · Azure · AWS",
    detail: "Cloud workloads and migrations, including 3 OCI migrations",
  },
  automation: {
    label: "AUTOMATION",
    title: "Python & PowerShell",
    detail: "Small tools that turn repeated checks into one command",
  },
} as const;

type AreaKey = keyof typeof operatingAreas;

const infrapulseUsage = `$ python3 projects/infrapulse/health_check.py \\
    --target dns=1.1.1.1:53 \\
    --target https=example.com:443 \\
    --timeout 1.5`;

const infrapulseOutput = `InfraPulse · TCP service health check
========================================================================
SERVICE  STATUS    LATENCY  ENDPOINT
------------------------------------------------------------------------
dns      UP          2.2 ms  1.1.1.1:53 · TCP connection accepted
https    UP          1.0 ms  example.com:443 · TCP connection accepted
------------------------------------------------------------------------
SUMMARY  2/2 services available (2 up, 0 slow, 0 down) · health 100.0%`;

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
  const [activeArea, setActiveArea] = useState<AreaKey>("network");
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [composedMessage, setComposedMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<"idle" | "copied" | "manual" | "error">("idle");

  const handleContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const context = String(data.get("context") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !message) {
      setContactStatus("error");
      return;
    }
    const composed = [
      `Hello Uosef, I'm ${name}${context ? ` (${context})` : ""}.`,
      "",
      message,
    ].join("\n");
    setComposedMessage(composed);
    try {
      await navigator.clipboard.writeText(composed);
      setContactStatus("copied");
    } catch {
      setContactStatus("manual");
    }
  };

  const visibleSkills = showAllSkills ? [...skills, ...supportingSkills] : skills;
  const area = operatingAreas[activeArea];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#071015] text-slate-100 selection:bg-lime-300 selection:text-[#071015]">
      <div className="pointer-events-none fixed inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.15)_1px,transparent_1px)] [background-size:44px_44px]" />
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#071015]/85 backdrop-blur-xl">
        <div className="container flex h-[72px] items-center justify-between">
          <a href="#top" className="group flex items-center gap-3" aria-label="Uosef Abd El Hakem home">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-lime-300/30 bg-lime-300/10 font-display text-sm font-bold text-lime-200 transition group-hover:bg-lime-300 group-hover:text-[#071015]">UA</span>
            <span className="font-display text-sm font-semibold tracking-wide text-white">UOSEF<span className="text-lime-300">.</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a className="transition hover:text-white" href="#work">Experience</a>
            <a className="transition hover:text-white" href="#project">Featured project</a>
            <a className="transition hover:text-white" href="#skills">Stack</a>
            <a className="transition hover:text-white" href="#contact">Contact</a>
          </nav>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-lime-300/50 hover:text-lime-200 md:flex"><Github size={15} /> GitHub <ArrowUpRight size={14} /></a>
          <button className="rounded-lg p-2 text-slate-300 md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        </div>
        {mobileOpen && <nav className="container flex flex-col gap-4 border-t border-white/10 py-5 text-sm text-slate-300 md:hidden"><a href="#work" onClick={() => setMobileOpen(false)}>Experience</a><a href="#project" onClick={() => setMobileOpen(false)}>Featured project</a><a href="#skills" onClick={() => setMobileOpen(false)}>Stack</a><a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a></nav>}
      </header>

      <main id="top" className="relative">
        <section className="container grid min-h-[calc(100vh-72px)] items-center gap-16 py-20 lg:grid-cols-[1.08fr_.92fr] lg:py-24">
          <div className="relative z-10">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/[0.06] px-3 py-2 text-xs font-medium text-lime-200"><CircleDot size={13} className="animate-pulse" /> Open to network &amp; infrastructure roles</div>
            <h1 className="max-w-4xl font-display text-[clamp(3.6rem,8vw,7.5rem)] font-bold leading-[.88] tracking-[-0.07em] text-white">Networks that<br /><span className="text-lime-300">stay ready.</span></h1>
            <p className="mt-9 max-w-xl text-lg leading-8 text-slate-400">I&apos;m Uosef Abd El Hakem, a Network &amp; Infrastructure Engineer who builds automation tools and keeps enterprise systems dependable — across on-premises networks, Windows and Linux servers, and cloud environments on OCI, Azure, and AWS.</p>
            <div className="mt-10 flex flex-wrap items-center gap-4"><a href="#project" className="group inline-flex items-center gap-3 rounded-full bg-lime-300 px-5 py-3 text-sm font-bold text-[#071015] transition hover:bg-lime-200">Explore the work <ArrowUpRight size={17} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></a><a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/35 hover:bg-white/5"><Linkedin size={16} /> LinkedIn</a></div>
            <div className="mt-16 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6"><Metric value="7+ years" label="in IT operations" /><Metric value="1,000+" label="devices supported" /><Metric value="100+" label="clients served" /></div>
          </div>
          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -inset-10 rounded-full bg-lime-300/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c1a1e] p-5 shadow-2xl shadow-black/30">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4"><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-lime-300 shadow-[0_0_12px_#b9f227]" /><span className="font-display text-xs font-semibold tracking-widest text-slate-300">INFRASTRUCTURE / OPERATING AREAS</span></div></div>
              <div className="relative h-[330px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#081317] [background-image:radial-gradient(circle_at_50%_50%,rgba(185,242,39,.1),transparent_34%),linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:auto,32px_32px,32px_32px]">
                <div className="absolute left-[13%] top-[22%] h-px w-[33%] bg-gradient-to-r from-transparent via-lime-300 to-lime-300" /><div className="absolute left-[50%] top-[51%] h-px w-[37%] rotate-[24deg] bg-gradient-to-r from-lime-300 via-orange-300 to-transparent" /><div className="absolute left-[52%] top-[51%] h-[27%] w-px bg-gradient-to-b from-lime-300 to-blue-300" />
                {(Object.keys(operatingAreas) as AreaKey[]).map((key, i) => (
                  <button key={key} onClick={() => setActiveArea(key)} aria-pressed={activeArea === key} className={`absolute grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border text-center transition ${activeArea === key ? "scale-110 border-lime-300 bg-lime-300/15 shadow-[0_0_28px_rgba(185,242,39,.2)]" : "border-white/15 bg-[#102126] hover:border-lime-300/60"}`} style={{ left: i === 0 ? "50%" : i === 1 ? "18%" : "79%", top: i === 0 ? "52%" : i === 1 ? "27%" : "78%" }}>
                    <span><Wifi size={18} className="mx-auto mb-1 text-lime-300" /><span className="block text-[9px] font-bold tracking-wide text-white">{operatingAreas[key].label}</span></span>
                  </button>
                ))}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-[10px]"><span className="shrink-0 text-slate-500">{area.title.toUpperCase()}</span><span className="text-right font-semibold text-lime-200">{area.detail}</span></div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">500+</div><div className="text-[10px] text-slate-500">tickets handled</div></div><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">3</div><div className="text-[10px] text-slate-500">OCI migrations</div></div><div className="rounded-xl bg-white/[0.04] py-3"><div className="font-display text-lg text-white">Cloud + On-prem</div><div className="text-[10px] text-slate-500">hands-on context</div></div></div>
            </div>
          </div>
        </section>

        <section id="work" className="container border-t border-white/10 py-24"><div className="grid gap-16 lg:grid-cols-[.7fr_1.3fr]"><div><SectionLabel>Field experience</SectionLabel><h2 className="max-w-md font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">From the endpoint to the cloud.</h2><p className="mt-6 max-w-sm leading-7 text-slate-400">A practical path through support, networking, systems, and cloud engineering — always close to the real infrastructure.</p></div><div className="space-y-4">{timeline.map((item) => <article key={item.role} className={`group relative rounded-2xl border p-6 transition hover:-translate-y-1 ${item.active ? "border-lime-300/35 bg-lime-300/[0.06]" : "border-white/10 bg-white/[0.025] hover:border-white/20"}`}><div className="flex flex-col justify-between gap-4 md:flex-row"><div><div className="mb-2 flex items-center gap-2 text-xs text-lime-300"><span className="h-1.5 w-1.5 rounded-full bg-lime-300" />{item.period}</div><h3 className="font-display text-xl font-semibold text-white">{item.role}</h3><p className="mt-1 text-sm text-slate-500">{item.company}</p></div><ChevronRight className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-lime-300" /></div><p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400">{item.copy}</p></article>)}</div></div></section>

        <section id="project" className="border-y border-white/10 bg-[#0a171b] py-24">
          <div className="container">
            <div className="grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
              <div>
                <SectionLabel>Featured build</SectionLabel>
                <h2 className="max-w-xl font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">InfraPulse<span className="text-orange-300">.</span></h2>
                <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">A dependency-free Python command-line tool that checks whether configured TCP services are reachable and reports connection latency — the first-line check I reach for before deeper troubleshooting.</p>
                <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-400">
                  <li className="flex gap-3"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime-300" /> Timeout handling with clear UP, SLOW, and DOWN classification per endpoint</li>
                  <li className="flex gap-3"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime-300" /> Per-service latency measurement and a health summary line</li>
                  <li className="flex gap-3"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime-300" /> Exit code 0 when all services are reachable, 1 otherwise — ready for shell and CI checks</li>
                  <li className="flex gap-3"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime-300" /> No third-party packages; defensive validation of every target</li>
                </ul>
                <div className="mt-8 flex flex-wrap gap-2">{["Python", "TCP networking", "Network ops", "CLI tooling"].map((tag) => <span key={tag} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300">{tag}</span>)}</div>
                <p className="mt-6 text-sm text-slate-500">Source: <a href="https://github.com/UosefLoufy/yousef-network-systems-portfolio/tree/main/projects/infrapulse" target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 transition hover:text-lime-200"><code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-slate-300 transition group-hover:text-lime-200">projects/infrapulse/health_check.py</code><ArrowUpRight size={14} /></a> in this repository.</p>
              </div>
              <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#071015] shadow-2xl shadow-black/20">
                <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-white/15" /><span className="h-2.5 w-2.5 rounded-full bg-lime-300/70" />
                  <span className="ml-2 font-mono text-xs text-slate-500">terminal</span>
                </div>
                <div className="space-y-5 p-5">
                  <div>
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Usage</div>
                    <pre className="overflow-x-auto rounded-xl bg-white/[0.03] p-4 font-mono text-xs leading-6 text-slate-200">{infrapulseUsage}</pre>
                  </div>
                  <div>
                    <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">What it prints</div>
                    <pre className="overflow-x-auto rounded-xl bg-white/[0.03] p-4 font-mono text-xs leading-6 text-lime-100/90">{infrapulseOutput}</pre>
                  </div>
                  <p className="text-xs leading-5 text-slate-500">Run it with no arguments to check the default DNS and HTTPS endpoints, or pass your own with repeated <code className="font-mono text-slate-400">--target NAME=HOST:PORT</code> flags.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" className="container py-24"><div className="grid gap-16 lg:grid-cols-[1fr_.9fr]"><div><SectionLabel>Technical stack</SectionLabel><h2 className="max-w-lg font-display text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl">Strong where systems meet reality.</h2><p className="mt-6 max-w-lg leading-7 text-slate-400">A working toolkit shaped by live environments: diagnosing under pressure, documenting clearly, and keeping people connected to the systems they rely on.</p><div className="mt-9 grid gap-3 sm:grid-cols-2">{visibleSkills.map(({ label, detail, icon: Icon, tone }) => <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-lime-300/30 hover:bg-white/[0.04]"><div className="flex items-center gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone === "orange" ? "bg-orange-300/10" : tone === "blue" ? "bg-blue-300/10" : tone === "violet" ? "bg-violet-300/10" : tone === "pink" ? "bg-pink-300/10" : tone === "slate" ? "bg-slate-300/10" : "bg-lime-300/10"}`}><Icon size={17} className={tone === "orange" ? "text-orange-300" : tone === "blue" ? "text-blue-300" : tone === "violet" ? "text-violet-300" : tone === "pink" ? "text-pink-300" : tone === "slate" ? "text-slate-300" : "text-lime-300"} /></span><span className="text-sm font-semibold text-slate-200">{label}</span></div><p className="mt-3 text-xs leading-5 text-slate-500">{detail}</p></div>)}</div><button onClick={() => setShowAllSkills(!showAllSkills)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-lime-300 transition hover:text-lime-200">{showAllSkills ? "Show core skills" : "View supporting skills"}<ChevronRight size={16} className={showAllSkills ? "rotate-90" : ""} /></button></div><div className="rounded-[1.75rem] border border-white/10 bg-[#0c1a1e] p-7"><div className="mb-8 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-300/10 text-lime-300"><Terminal size={19} /></span><div><div className="font-display font-semibold text-white">How I work</div><div className="text-xs text-slate-500">Operational principles</div></div></div><div className="space-y-6">{[["01", "Observe first", "Understand the signal before changing the system."], ["02", "Fix with context", "Solve the immediate issue without losing the bigger picture."], ["03", "Document the path", "Make the next diagnosis faster for the whole team."]].map(([number, title, copy]) => <div key={number} className="flex gap-4"><span className="font-display text-sm text-lime-300/70">{number}</span><div><div className="font-semibold text-white">{title}</div><p className="mt-1 text-sm leading-6 text-slate-500">{copy}</p></div></div>)}</div></div></div></section>

        <section id="contact" className="container pb-24">
          <div className="relative overflow-hidden rounded-[2rem] border border-lime-300/20 bg-lime-300 p-8 text-[#071015] md:p-14">
            <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[40px] border-[#071015]/[0.08]" />
            <div className="relative grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
              <div>
                <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.28em] text-[#071015]/60">Let&apos;s make the infrastructure calmer</div>
                <h2 className="max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">The next system<br />deserves a clear view.</h2>
                <p className="mt-5 max-w-md text-sm leading-6 text-[#071015]/70">LinkedIn is the way to reach me. Compose your message here, copy it, and paste it into a LinkedIn message — this site does not send or store anything.</p>
                <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#071015]/25 px-5 py-3 text-sm font-bold transition hover:bg-[#071015] hover:text-lime-300"><Linkedin size={16} /> Open LinkedIn profile</a>
              </div>
              <form onSubmit={handleContact} className="rounded-2xl bg-[#071015]/[0.08] p-4" noValidate>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="name" required aria-label="Your name" placeholder="Your name" className="rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" />
                  <input name="context" aria-label="Your role or company (optional)" placeholder="Role / company (optional)" className="rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" />
                </div>
                <textarea name="message" required aria-label="Your message" placeholder="Tell me about the role or the system you are building..." rows={4} className="mt-3 w-full resize-none rounded-xl border border-[#071015]/15 bg-white/40 px-4 py-3 text-sm outline-none placeholder:text-[#071015]/55 focus:border-[#071015]/50" />
                {composedMessage && (
                  <div className="mt-3">
                    <label htmlFor="composed-message" className="mb-1.5 block text-xs font-semibold text-[#071015]/70">Your composed message</label>
                    <textarea id="composed-message" readOnly value={composedMessage} rows={5} onFocus={(e) => e.currentTarget.select()} className="w-full resize-none rounded-xl border border-[#071015]/25 bg-white/60 px-4 py-3 font-mono text-xs leading-5 outline-none" />
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="max-w-[260px] text-xs font-medium text-[#071015]/70" role="status">
                    {contactStatus === "error"
                      ? "Please add your name and a message."
                      : contactStatus === "copied"
                        ? "Copied. Paste it into a LinkedIn message to send it."
                        : contactStatus === "manual"
                          ? "Copy the text above, then paste it into a LinkedIn message."
                          : "Nothing is sent or stored by this website."}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#071015] px-5 py-3 text-sm font-bold text-lime-300 transition hover:bg-[#122229]"><Copy size={16} /> Compose &amp; copy</button>
                    {composedMessage && (
                      <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#071015]/30 px-5 py-3 text-sm font-bold transition hover:bg-[#071015] hover:text-lime-300"><Linkedin size={16} /> Paste it on LinkedIn</a>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10"><div className="container flex flex-col justify-between gap-4 py-7 text-xs text-slate-500 sm:flex-row"><span>© 2026 Uosef Abd El Hakem. Built around reliable systems.</span><span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-lime-300" /> Network &amp; infrastructure engineering</span></div></footer>
    </div>
  );
}
