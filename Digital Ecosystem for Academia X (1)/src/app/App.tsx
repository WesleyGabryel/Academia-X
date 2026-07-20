import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Dumbbell, Clock, MapPin, MessageCircle, X, Send,
  ChevronDown, CheckCircle, Calendar, Zap, Wind,
  Menu, Instagram, Phone, ArrowRight, Star
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type ScheduleStep = "modality" | "day" | "time" | "confirm";
interface ChatMessage { from: "bot" | "user"; text: string; }

// ─── Static Data ─────────────────────────────────────────────────────────────
const MODALITIES = [
  { id: "musculacao", label: "Musculação", desc: "Hipertrofia & Força" },
  { id: "spinning", label: "Spinning", desc: "Cardio de Alta Intensidade" },
  { id: "funcional", label: "Funcional", desc: "Agilidade & Resistência" },
  { id: "yoga", label: "Yoga & Pilates", desc: "Flexibilidade & Equilíbrio" },
  { id: "boxe", label: "Boxe & MMA", desc: "Combate & Condicionamento" },
];

const WEEK_DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const TIME_SLOTS = ["05:30", "06:00", "07:00", "08:00", "09:00", "10:00", "14:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];

const HOURS_TABLE = [
  { day: "Segunda a Sexta", open: "05:00", close: "23:00" },
  { day: "Sábado", open: "07:00", close: "20:00" },
  { day: "Domingo", open: "08:00", close: "14:00" },
  { day: "Feriados", open: "08:00", close: "12:00" },
];

const FAQS = [
  { q: "Como funciona o treino experimental?", a: "O treino experimental é gratuito, com duração de 60 minutos. Um instrutor certificado fará a sua avaliação física, apresentará toda a estrutura da academia e montará um treino personalizado para o seu objetivo." },
  { q: "Quais modalidades estão disponíveis?", a: "Oferecemos Musculação, Spinning, Treinamento Funcional, Yoga & Pilates e Boxe & MMA. Cada modalidade possui instrutores especializados e turmas reduzidas para máxima atenção individual." },
  { q: "A academia possui estacionamento?", a: "Sim. Contamos com estacionamento gratuito com capacidade para mais de 30 veículos, disponível durante todo o horário de funcionamento da unidade." },
  { q: "Quais formas de pagamento são aceitas?", a: "Aceitamos cartões de débito e crédito (parcelamento em até 12x sem juros), PIX com 5% de desconto e dinheiro. Trabalhamos também com convênios empresariais." },
  { q: "É possível congelar o plano?", a: "Sim. Planos a partir de 3 meses permitem até 30 dias de congelamento por semestre, mediante solicitação formal ou apresentação de atestado médico na recepção." },
  { q: "Há planos para estudantes ou idosos?", a: "Oferecemos descontos especiais para estudantes (apresentação de carteirinha), idosos acima de 60 anos e grupos familiares. Consulte nossa recepção para mais detalhes." },
];

const FACILITIES = [
  {
    title: "Espaço Amplo",
    desc: "Mais de 800m² distribuídos em zonas funcionais, com circulação generosa entre estações e equipamentos. Zero aglomeração.",
    img: "https://images.unsplash.com/photo-1775993699105-4d18bcac7e54?w=800&h=600&fit=crop&auto=format",
    alt: "Rack de halteres organizado em academia premium",
    icon: <Star size={18} />,
  },
  {
    title: "Equipamentos de Ponta",
    desc: "Linha completa das marcas mais respeitadas do mercado — renovados anualmente para garantir performance, segurança e durabilidade.",
    img: "https://images.unsplash.com/photo-1614367674345-f414b2be3e5b?w=800&h=600&fit=crop&auto=format",
    alt: "Homem treinando em equipamento de musculação dark premium",
    icon: <Zap size={18} />,
  },
  {
    title: "Ambiente Climatizado",
    desc: "Sistema de ar-condicionado central calibrado por zona, garantindo temperatura ideal para cada tipo de treino durante todo o ano.",
    img: "https://images.unsplash.com/photo-1578874691223-64558a3ca096?w=800&h=600&fit=crop&auto=format",
    alt: "Esteiras modernas em ambiente climatizado",
    icon: <Wind size={18} />,
  },
];

const INITIAL_BOT = "Olá! Sou a assistente virtual da Academia X. Como posso te ajudar?";

function getBotReply(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("plano") || m.includes("preço") || m.includes("valor") || m.includes("mensalidade"))
    return "Nossos planos começam a partir de R$89/mês. Temos opções mensais, trimestrais e anuais. Quer agendar uma visita para fecharmos o melhor plano para você?";
  if (m.includes("horário") || m.includes("funciona") || m.includes("abre") || m.includes("fecha"))
    return "Funcionamos de Segunda a Sexta das 05h às 23h, Sábados das 07h às 20h e Domingos das 08h às 14h. Feriados das 08h às 12h.";
  if (m.includes("aula") || m.includes("modalidade") || m.includes("spinning") || m.includes("yoga") || m.includes("boxe"))
    return "Oferecemos Musculação, Spinning, Funcional, Yoga & Pilates e Boxe & MMA — todas incluídas no plano, sem custo adicional!";
  if (m.includes("estacionamento") || m.includes("carro") || m.includes("moto"))
    return "Sim! Temos estacionamento gratuito com capacidade para mais de 30 veículos durante todo o horário de funcionamento.";
  if (m.includes("endereço") || m.includes("localização") || m.includes("fica") || m.includes("onde"))
    return "Estamos na R. dos Inocentes, Jardim Jorge Teixeira, Ariquemes - RO. Use o mapa no final da página para se localizar!";
  return "Entendi! Nossa equipe está disponível na recepção das 05h às 22h para te ajudar pessoalmente. Posso te ajudar com mais alguma coisa?";
}

function isOpenNow(): boolean {
  const now = new Date();
  const day = now.getDay();
  const t = now.getHours() + now.getMinutes() / 60;
  if (day >= 1 && day <= 5) return t >= 5 && t < 23;
  if (day === 6) return t >= 7 && t < 20;
  if (day === 0) return t >= 8 && t < 14;
  return false;
}

// ─── Fade-in wrapper ─────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Navbar ──────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [
    { label: "Agendar", href: "#agendar" },
    { label: "Horários", href: "#horarios" },
    { label: "Estrutura", href: "#estrutura" },
    { label: "FAQ", href: "#faq" },
    { label: "Localização", href: "#localizacao" },
  ];

  return (
    <motion.nav
      style={{
        backdropFilter: scrolled ? "blur(20px) saturate(180%)" : "blur(8px)",
        WebkitBackdropFilter: scrolled ? "blur(20px) saturate(180%)" : "blur(8px)",
        background: scrolled ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.3)",
        borderBottom: scrolled ? "1px solid rgba(250,250,250,0.06)" : "1px solid transparent",
      }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-foreground rounded flex items-center justify-center">
            <Dumbbell size={16} className="text-background" />
          </div>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }} className="text-foreground font-bold text-lg tracking-widest uppercase">
            Academia X
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              style={{ fontFamily: "'Barlow', sans-serif" }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 tracking-wide"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#agendar"
            style={{ fontFamily: "'Barlow', sans-serif" }}
            className="hidden md:inline-flex items-center gap-2 bg-foreground text-background px-5 py-2 text-sm font-semibold tracking-wide hover:bg-foreground/90 transition-colors duration-200"
          >
            Treino Grátis
          </a>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-foreground p-2"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden md:hidden border-t border-border"
            style={{ background: "rgba(0,0,0,0.95)", backdropFilter: "blur(20px)" }}
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                  className="text-foreground text-base py-2 border-b border-border/50 last:border-0"
                >
                  {l.label}
                </a>
              ))}
              <a
                href="#agendar"
                onClick={() => setMenuOpen(false)}
                className="mt-2 bg-foreground text-background text-center py-3 font-semibold tracking-wide"
              >
                Agendar Treino Grátis
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 bg-black">
        <img
          src="https://images.unsplash.com/photo-1628935291759-bbaf33a66dc6?w=1920&h=1080&fit=crop&auto=format"
          alt="Academia X — ambiente de treino premium"
          className="w-full h-full object-cover opacity-25"
          style={{ filter: "grayscale(60%)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black" />
      </div>

      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-8"
          >
            Ariquemes · Rondônia · Est. 2018
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif", lineHeight: 0.9, letterSpacing: "-0.01em" }}
            className="text-[clamp(4rem,14vw,13rem)] font-black text-foreground uppercase mb-6"
          >
            TREINO<br />
            <span className="text-transparent" style={{ WebkitTextStroke: "2px #FAFAFA" }}>
              SEM
            </span>{" "}
            LIMITE
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'Barlow', sans-serif" }}
            className="text-muted-foreground text-lg md:text-xl max-w-lg mb-12 leading-relaxed"
          >
            A academia mais completa de Ariquemes. Estrutura de alto nível, instrutores certificados e um ambiente que transforma.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 items-start"
          >
            <motion.a
              href="#agendar"
              animate={{ boxShadow: ["0 0 0 0 rgba(250,250,250,0.3)", "0 0 0 12px rgba(250,250,250,0)", "0 0 0 0 rgba(250,250,250,0)"] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              style={{ fontFamily: "'Barlow', sans-serif" }}
              className="inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 text-sm font-bold tracking-widest uppercase cursor-pointer"
            >
              Agendar Treino Experimental
              <ArrowRight size={16} />
            </motion.a>
            <a
              href="#estrutura"
              style={{ fontFamily: "'Barlow', sans-serif" }}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm tracking-wide transition-colors duration-200 py-4 border-b border-border hover:border-foreground"
            >
              Conhecer a Estrutura
            </a>
          </motion.div>
        </motion.div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.1 }}
          className="mt-20 pt-10 border-t border-border grid grid-cols-3 gap-8 max-w-md"
        >
          {[
            { value: "800m²", label: "Área total" },
            { value: "+1.2k", label: "Alunos ativos" },
            { value: "18h", label: "Horas/dia aberto" },
          ].map((s) => (
            <div key={s.label}>
              <p style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif" }} className="text-3xl text-foreground font-black">{s.value}</p>
              <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs mt-1 tracking-wide">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Scheduling ───────────────────────────────────────────────────────────────
function Scheduling() {
  const [step, setStep] = useState<ScheduleStep>("modality");
  const [modality, setModality] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const stepOrder: ScheduleStep[] = ["modality", "day", "time", "confirm"];
  const currentIdx = stepOrder.indexOf(step);

  function reset() {
    setStep("modality"); setModality(""); setDay(""); setTime(""); setName(""); setPhone("");
  }

  return (
    <section id="agendar" className="py-28 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn>
          <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-4">
            Agendamento
          </p>
          <h2 style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif", letterSpacing: "-0.01em" }} className="text-[clamp(2.5rem,6vw,5rem)] text-foreground uppercase mb-4">
            Seu Primeiro<br />Treino é Grátis
          </h2>
          <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-lg max-w-xl mb-16">
            Escolha a modalidade, o dia e o horário que funcionam para você. Simples assim.
          </p>
        </FadeIn>

        {/* Progress Bar */}
        <FadeIn delay={0.1}>
          <div className="flex items-center gap-0 mb-12 max-w-lg">
            {["Modalidade", "Dia", "Horário", "Confirmar"].map((label, i) => (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-400 ${
                      i < currentIdx
                        ? "bg-foreground text-background"
                        : i === currentIdx
                        ? "bg-foreground text-background ring-4 ring-foreground/20"
                        : "bg-muted text-muted-foreground"
                    }`}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {i < currentIdx ? <CheckCircle size={14} /> : i + 1}
                  </div>
                  <span style={{ fontFamily: "'Barlow', sans-serif" }} className={`text-xs tracking-wide hidden sm:block ${i === currentIdx ? "text-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                </div>
                {i < 3 && (
                  <div className={`flex-1 h-px mx-3 transition-all duration-500 ${i < currentIdx ? "bg-foreground" : "bg-border"}`} />
                )}
              </div>
            ))}
          </div>
        </FadeIn>

        <AnimatePresence mode="wait">
          {/* Step 1: Modality */}
          {step === "modality" && (
            <motion.div
              key="modality"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-3xl">
                {MODALITIES.map((m) => (
                  <motion.button
                    key={m.id}
                    whileHover={{ scale: 1.02, borderColor: "rgba(250,250,250,0.4)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setModality(m.id); setStep("day"); }}
                    className={`text-left p-5 border transition-all duration-200 ${
                      modality === m.id
                        ? "border-foreground bg-foreground/5"
                        : "border-border bg-card hover:bg-muted"
                    }`}
                  >
                    <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-xl uppercase tracking-wide mb-1">{m.label}</p>
                    <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm">{m.desc}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Day */}
          {step === "day" && (
            <motion.div
              key="day"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm mb-6">
                Modalidade: <span className="text-foreground font-semibold capitalize">{MODALITIES.find(m => m.id === modality)?.label}</span>
              </p>
              <div className="flex flex-wrap gap-3 max-w-2xl">
                {WEEK_DAYS.map((d) => (
                  <motion.button
                    key={d}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setDay(d); setStep("time"); }}
                    className={`px-6 py-4 border font-semibold tracking-wide text-sm transition-all duration-200 ${
                      day === d
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-foreground bg-card hover:bg-muted"
                    }`}
                    style={{ fontFamily: "'Barlow', sans-serif" }}
                  >
                    {d}
                  </motion.button>
                ))}
              </div>
              <button onClick={() => setStep("modality")} style={{ fontFamily: "'Barlow', sans-serif" }} className="mt-8 text-muted-foreground text-sm hover:text-foreground transition-colors">← Voltar</button>
            </motion.div>
          )}

          {/* Step 3: Time */}
          {step === "time" && (
            <motion.div
              key="time"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm mb-6">
                {MODALITIES.find(m => m.id === modality)?.label} · <span className="text-foreground">{day}</span>
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 max-w-2xl">
                {TIME_SLOTS.map((t) => (
                  <motion.button
                    key={t}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => { setTime(t); setStep("confirm"); }}
                    className={`py-3 border text-center font-semibold text-sm transition-all duration-200 ${
                      time === t
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-foreground bg-card hover:bg-muted"
                    }`}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {t}
                  </motion.button>
                ))}
              </div>
              <button onClick={() => setStep("day")} style={{ fontFamily: "'Barlow', sans-serif" }} className="mt-8 text-muted-foreground text-sm hover:text-foreground transition-colors">← Voltar</button>
            </motion.div>
          )}

          {/* Step 4: Confirm */}
          {step === "confirm" && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-lg"
            >
              <div className="border border-border bg-card p-6 mb-6">
                <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-widest uppercase mb-4">Resumo</p>
                <div className="space-y-3">
                  {[
                    { label: "Modalidade", value: MODALITIES.find(m => m.id === modality)?.label },
                    { label: "Dia", value: day },
                    { label: "Horário", value: time },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between items-center">
                      <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm">{row.label}</span>
                      <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-lg tracking-wide">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  style={{ fontFamily: "'Barlow', sans-serif", background: "#0d0d0d", border: "1px solid rgba(250,250,250,0.08)" }}
                  className="w-full px-4 py-3 text-foreground placeholder-muted-foreground outline-none focus:border-foreground/40 transition-colors"
                />
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="WhatsApp / Telefone"
                  style={{ fontFamily: "'Barlow', sans-serif", background: "#0d0d0d", border: "1px solid rgba(250,250,250,0.08)" }}
                  className="w-full px-4 py-3 text-foreground placeholder-muted-foreground outline-none focus:border-foreground/40 transition-colors"
                />
              </div>

              <ConfirmButton name={name} phone={phone} onReset={reset} />
              <button onClick={() => setStep("time")} style={{ fontFamily: "'Barlow', sans-serif" }} className="mt-4 text-muted-foreground text-sm hover:text-foreground transition-colors">← Voltar</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ConfirmButton({ name, phone, onReset }: { name: string; phone: string; onReset: () => void }) {
  const [done, setDone] = useState(false);

  function handleConfirm() {
    if (!name.trim() || !phone.trim()) return;
    setDone(true);
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-start gap-4"
      >
        <div className="flex items-center gap-3 text-foreground">
          <CheckCircle size={22} />
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-xl font-bold uppercase tracking-wide">Agendamento Confirmado!</span>
        </div>
        <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed">
          Perfeito, <strong className="text-foreground">{name}</strong>. Nossa equipe entrará em contato pelo número <strong className="text-foreground">{phone}</strong> para confirmar os detalhes do seu treino experimental. Até lá!
        </p>
        <button
          onClick={onReset}
          style={{ fontFamily: "'Barlow', sans-serif" }}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors border-b border-border hover:border-foreground pb-0.5 mt-2"
        >
          Fazer novo agendamento
        </button>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleConfirm}
      disabled={!name.trim() || !phone.trim()}
      style={{ fontFamily: "'Barlow', sans-serif" }}
      className="w-full py-4 bg-foreground text-background font-bold tracking-widest uppercase text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-opacity"
    >
      Confirmar Agendamento
    </motion.button>
  );
}

// ─── Operating Hours ──────────────────────────────────────────────────────────
function OperatingHours() {
  const open = isOpenNow();

  return (
    <section id="horarios" className="py-28 bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeIn>
            <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-4">
              Horários
            </p>
            <h2 style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif" }} className="text-[clamp(2.5rem,5vw,4.5rem)] text-foreground uppercase leading-none mb-8">
              Quando<br />Você Precisar
            </h2>

            {/* Status badge */}
            <div className="inline-flex items-center gap-3 mb-10">
              <div className={`relative w-3 h-3 rounded-full ${open ? "bg-green-400" : "bg-red-500"}`}>
                {open && (
                  <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-60" />
                )}
              </div>
              <span style={{ fontFamily: "'Barlow', sans-serif" }} className={`text-base font-semibold ${open ? "text-green-400" : "text-red-400"}`}>
                {open ? "Aberto agora" : "Fechado agora"}
              </span>
            </div>

            <div className="space-y-0 border border-border">
              {HOURS_TABLE.map((row, i) => (
                <div
                  key={row.day}
                  className={`flex justify-between items-center px-5 py-4 ${i < HOURS_TABLE.length - 1 ? "border-b border-border" : ""}`}
                >
                  <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-foreground text-sm">{row.day}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-sm">
                    {row.open} – {row.close}
                  </span>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="relative h-80 lg:h-96 overflow-hidden bg-muted">
              <img
                src="https://images.unsplash.com/photo-1613845205719-8c87760ab728?w=900&h=700&fit=crop&auto=format"
                alt="Treino com halteres em academia premium"
                className="w-full h-full object-cover opacity-60"
                style={{ filter: "grayscale(40%)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
              <div className="absolute bottom-8 left-8 right-8">
                <div
                  style={{
                    backdropFilter: "blur(16px) saturate(180%)",
                    WebkitBackdropFilter: "blur(16px) saturate(180%)",
                    background: "rgba(0,0,0,0.6)",
                    border: "1px solid rgba(250,250,250,0.1)",
                  }}
                  className="p-5"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Clock size={16} className="text-muted-foreground" />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-wide">Acesso 18h por dia</span>
                  </div>
                  <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-xl uppercase tracking-wide">
                    Segunda a Sexta: 05h às 23h
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── Facilities ───────────────────────────────────────────────────────────────
function Facilities() {
  return (
    <section id="estrutura" className="py-28 bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn>
          <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-4">
            Estrutura
          </p>
          <h2 style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif" }} className="text-[clamp(2.5rem,6vw,5rem)] text-foreground uppercase leading-none mb-16">
            Tudo Que<br />Você Merece
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FACILITIES.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.12}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="group border border-border bg-card overflow-hidden cursor-default"
              >
                <div className="h-56 overflow-hidden bg-muted">
                  <img
                    src={f.img}
                    alt={f.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ filter: "grayscale(30%)" }}
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                    {f.icon}
                  </div>
                  <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-2xl uppercase tracking-wide mb-3">{f.title}</h3>
                  <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-28 bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
          <FadeIn className="lg:col-span-2">
            <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-4">
              Dúvidas
            </p>
            <h2 style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif" }} className="text-[clamp(2.5rem,5vw,4.5rem)] text-foreground uppercase leading-none mb-6">
              Perguntas<br />Frequentes
            </h2>
            <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-base leading-relaxed mb-8">
              Não encontrou sua resposta? Nosso chat está disponível agora mesmo.
            </p>
            <a
              href="#"
              onClick={e => { e.preventDefault(); document.dispatchEvent(new CustomEvent("openChat")); }}
              style={{ fontFamily: "'Barlow', sans-serif" }}
              className="inline-flex items-center gap-2 text-sm text-foreground border-b border-foreground pb-0.5 hover:opacity-70 transition-opacity"
            >
              <MessageCircle size={15} />
              Abrir chat com instrutor
            </a>
          </FadeIn>

          <FadeIn delay={0.1} className="lg:col-span-3">
            <div className="space-y-0 border border-border">
              {FAQS.map((faq, i) => (
                <div key={i} className={`${i < FAQS.length - 1 ? "border-b border-border" : ""}`}>
                  <button
                    onClick={() => setOpen(open === i ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group"
                  >
                    <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-foreground font-medium text-sm leading-relaxed group-hover:text-foreground/80 transition-colors">
                      {faq.q}
                    </span>
                    <motion.div animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.25 }}>
                      <ChevronDown size={16} className="text-muted-foreground flex-shrink-0" />
                    </motion.div>
                  </button>
                  <AnimatePresence initial={false}>
                    {open === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed px-6 pb-5">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// ─── Map ──────────────────────────────────────────────────────────────────────
function MapSection() {
  return (
    <section id="localizacao" className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <FadeIn>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-[0.3em] uppercase mb-3">
                Localização
              </p>
              <h2 style={{ fontFamily: "Impact, 'Barlow Condensed', sans-serif" }} className="text-[clamp(2rem,4vw,3.5rem)] text-foreground uppercase">
                Nos Encontre
              </h2>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-muted-foreground mt-0.5 flex-shrink-0" />
              <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed">
                R. dos Inocentes<br />
                Jardim Jorge Teixeira<br />
                Ariquemes – RO
              </p>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="relative h-80 md:h-[420px] border border-border overflow-hidden bg-muted">
            <iframe
              title="Localização Academia X"
              src="https://maps.google.com/maps?q=R.+dos+Inocentes,+Jardim+Jorge+Teixeira,+Ariquemes,+RO,+Brasil&output=embed&z=15"
              className="w-full h-full"
              style={{ filter: "grayscale(100%) contrast(1.1) brightness(0.55)", border: "none" }}
              loading="lazy"
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

// ─── Floating Chat ────────────────────────────────────────────────────────────
function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ from: "bot", text: INITIAL_BOT }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setIsOpen(true);
    document.addEventListener("openChat", handler);
    return () => document.removeEventListener("openChat", handler);
  }, []);

  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  function send() {
    const text = input.trim();
    if (!text) return;
    setMessages(prev => [...prev, { from: "user", text }]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { from: "bot", text: getBotReply(text) }]);
    }, 1200);
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backdropFilter: "blur(24px) saturate(200%)",
              WebkitBackdropFilter: "blur(24px) saturate(200%)",
              background: "rgba(8,8,8,0.92)",
              border: "1px solid rgba(250,250,250,0.1)",
              boxShadow: "0 25px 60px rgba(0,0,0,0.8)",
            }}
            className="w-[340px] sm:w-[380px] rounded-none overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-foreground rounded flex items-center justify-center">
                  <Dumbbell size={14} className="text-background" />
                </div>
                <div>
                  <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-base uppercase tracking-wide leading-none">Academia X</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-green-400 text-[10px] tracking-wide">Online agora</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-72" style={{ scrollbarWidth: "none" }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    style={{ fontFamily: "'Barlow', sans-serif" }}
                    className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                      msg.from === "user"
                        ? "bg-foreground text-background"
                        : "bg-muted text-foreground border border-border"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-muted border border-border px-4 py-3 flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="border-t border-border flex items-center gap-0">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && send()}
                placeholder="Escreva sua mensagem..."
                style={{ fontFamily: "'Barlow', sans-serif", background: "transparent" }}
                className="flex-1 px-5 py-4 text-foreground placeholder-muted-foreground text-sm outline-none"
              />
              <button
                onClick={send}
                className="px-5 py-4 text-foreground hover:text-foreground/60 transition-colors border-l border-border"
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsOpen(!isOpen)}
        animate={{ boxShadow: isOpen ? "none" : ["0 0 0 0 rgba(250,250,250,0.2)", "0 0 0 10px rgba(250,250,250,0)", "0 0 0 0 rgba(250,250,250,0)"] }}
        transition={{ duration: 2.5, repeat: isOpen ? 0 : Infinity }}
        className="w-14 h-14 bg-foreground text-background flex items-center justify-center shadow-2xl"
      >
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X size={20} /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><MessageCircle size={20} /></motion.div>
          }
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-card border-t border-border py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 bg-foreground rounded flex items-center justify-center">
                <Dumbbell size={16} className="text-background" />
              </div>
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.12em" }} className="text-foreground font-bold text-lg tracking-widest uppercase">
                Academia X
              </span>
            </div>
            <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Transformando corpos e mentalidades em Ariquemes desde 2018. Estrutura premium, instrutores de excelência.
            </p>
          </div>

          <div>
            <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-sm uppercase tracking-widest mb-5">Contato</p>
            <div className="space-y-3">
              <a href="tel:+556900000000" className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors group">
                <Phone size={15} />
                <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-sm">(69) 9000-0000</span>
              </a>
              <a href="#" className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors">
                <Instagram size={15} />
                <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-sm">@academiax.ariquemes</span>
              </a>
              <a href="#" className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors">
                <MapPin size={15} />
                <span style={{ fontFamily: "'Barlow', sans-serif" }} className="text-sm">R. dos Inocentes, Jardim Jorge Teixeira</span>
              </a>
            </div>
          </div>

          <div>
            <p style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-foreground font-bold text-sm uppercase tracking-widest mb-5">Horário de Pico</p>
            <p style={{ fontFamily: "'Barlow', sans-serif" }} className="text-muted-foreground text-sm leading-relaxed">
              Evite filas: prefira treinar entre 10h–16h ou após as 20h para maior conforto e disponibilidade de equipamentos.
            </p>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-wide">
            © {new Date().getFullYear()} Academia X. Todos os direitos reservados.
          </p>
          <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-muted-foreground text-xs tracking-wide">
            Ariquemes · Rondônia · Brasil
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div className="bg-background text-foreground min-h-screen" style={{ fontFamily: "'Barlow', sans-serif" }}>
      <Navbar />
      <Hero />
      <Scheduling />
      <OperatingHours />
      <Facilities />
      <FAQ />
      <MapSection />
      <Footer />
      <FloatingChat />
    </div>
  );
}
