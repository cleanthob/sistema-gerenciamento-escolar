import logoImage from "@/assets/images/school-logo.svg";
import DepthCarousel from "@/components/DepthCarousel";
import FloatingSchoolModel from "@/components/FloatingSchoolModel";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Compass,
  GraduationCap,
  Lightbulb,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const carouselItems = [
  {
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&h=1000&fit=crop",
    alt: "Sala de aula",
  },
  {
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=1000&fit=crop",
    alt: "Estudantes em atividade",
  },
  {
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&h=1000&fit=crop",
    alt: "Biblioteca escolar",
  },
  {
    image:
      "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&h=1000&fit=crop",
    alt: "Estudantes estudando em grupo",
  },
  {
    image:
      "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&h=1000&fit=crop",
    alt: "Ambiente escolar",
  },
];

const accessItems = [
  {
    icon: GraduationCap,
    title: "Área do aluno",
    description: "Acesse suas informações e acompanhe sua vida acadêmica.",
    href: "/login",
    label: "Acessar área",
  },
  {
    icon: BookOpen,
    title: "Vida acadêmica",
    description: "Encontre informações importantes para sua jornada escolar.",
    href: "#jornada",
    label: "Conhecer",
  },
  {
    icon: CalendarDays,
    title: "Calendário",
    description: "Fique por dentro das atividades e dos próximos eventos.",
    href: "#recursos",
    label: "Ver recursos",
  },
];

const pillars = [
  {
    icon: Compass,
    number: "01",
    title: "Encontre seu caminho",
    description:
      "Informações escolares organizadas para você acompanhar sua trajetória com clareza.",
  },
  {
    icon: Lightbulb,
    number: "02",
    title: "Descubra possibilidades",
    description:
      "Um ambiente que incentiva a curiosidade, novas ideias e o desenvolvimento contínuo.",
  },
  {
    icon: UsersRound,
    number: "03",
    title: "Cresça em conjunto",
    description:
      "Alunos, famílias e equipe escolar conectados em uma comunidade de aprendizagem.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#080F1C] text-white">
      {/* Header */}
      <header className="relative z-20 border-b border-white/[0.08] bg-[#080F1C]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="Página inicial" className="shrink-0">
            <Image
              src={logoImage}
              alt="Sistema Escolar"
              priority
              className="h-auto w-[132px] sm:w-[148px]"
            />
          </Link>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-8 md:flex"
          >
            <Link
              href="#jornada"
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              A jornada
            </Link>
            <Link
              href="#comunidade"
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              Comunidade
            </Link>
            <Link
              href="#recursos"
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              Recursos
            </Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-[#07121F] transition-colors hover:bg-white sm:px-5"
          >
            Área do aluno
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate border-b border-white/[0.07]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-48 right-[8%] h-[520px] w-[520px] rounded-full bg-blue-600/[0.10] blur-[130px]" />
          <div className="absolute bottom-0 left-0 h-[300px] w-[420px] rounded-full bg-cyan-500/[0.06] blur-[120px]" />
        </div>

        <div className="mx-auto grid min-h-[660px] max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 lg:min-h-[calc(100svh-76px)] lg:grid-cols-[0.88fr_1.12fr] lg:gap-4 lg:px-12 lg:py-12">
          <div className="relative z-10 max-w-[570px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] px-3.5 py-2">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              <span className="text-[10px] font-semibold tracking-[0.16em] text-cyan-100 sm:text-xs">
                SISTEMA ESCOLAR · PORTAL ACADÊMICO
              </span>
            </div>

            <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-semibold leading-[1.04] tracking-[-0.055em]">
              Sua escola.
              <br />
              Sua jornada.
              <br />
              <span className="text-cyan-300">Conectada.</span>
            </h1>

            <p className="mt-7 max-w-[490px] text-base leading-8 text-slate-300/75 sm:text-lg">
              Acompanhe sua trajetória, descubra os caminhos da comunidade
              escolar e encontre os principais recursos do portal em um só
              lugar.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-cyan-300 px-6 py-4 text-sm font-bold text-[#07121F] transition-colors hover:bg-white"
              >
                Entrar no portal
                <ArrowRight size={18} />
              </Link>
              <Link
                href="#acessos"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-5 py-4 text-sm font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.07]"
              >
                Conhecer o portal
                <ArrowDown size={16} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.09] pt-6">
              <span className="inline-flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck size={16} className="text-cyan-300" />
                Ambiente protegido
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-slate-600 sm:block" />
              <span className="text-xs text-slate-500">
                Para alunos, famílias e equipe escolar
              </span>
            </div>
          </div>

          <div className="home-campus-stage relative min-w-0">
            <div className="mb-2 flex items-center justify-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-cyan-100/65 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              MAQUETE DIGITAL · EXPERIÊNCIA 3D
            </div>
            <FloatingSchoolModel />
          </div>
        </div>
      </section>

      {/* Quick access */}
      <section
        id="acessos"
        className="border-b border-white/[0.07] bg-[#0B1524]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                Acesso rápido
              </p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                O que você precisa,
                <br className="hidden sm:block" /> mais perto.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-slate-400">
              Acesse os principais espaços e encontre as informações do ambiente
              escolar.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {accessItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex min-h-[230px] flex-col rounded-2xl border border-white/[0.09] bg-white/[0.025] p-6 transition-colors hover:border-cyan-300/30 hover:bg-cyan-300/[0.04] sm:p-7"
                >
                  <span className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-200">
                    <Icon size={22} />
                  </span>
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-lg font-semibold">{item.title}</span>
                    <ArrowUpRight
                      size={18}
                      className="text-slate-500 transition-colors group-hover:text-cyan-200"
                    />
                  </span>
                  <span className="mt-3 text-sm leading-6 text-slate-400">
                    {item.description}
                  </span>
                  <span className="mt-auto pt-6 text-xs font-semibold text-cyan-200">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="jornada" className="border-b border-white/[0.07]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-24">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              01 · Sua jornada
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Toda grande ideia começa com uma descoberta.
            </h2>
            <p className="mt-5 text-sm leading-8 text-slate-400">
              Uma pergunta, uma nova experiência ou uma conversa podem abrir
              caminhos. A escola é o espaço onde esses momentos se transformam
              em aprendizado.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="relative min-h-[240px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101E30] p-7">
              <span className="mb-8 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-200">
                <BookOpen size={21} />
              </span>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                Espaço para explorar
              </p>
              <h3 className="mt-4 text-xl font-semibold">
                Aprenda no seu ritmo.
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Descobrir também é observar, experimentar e encontrar novas
                maneiras de aprender.
              </p>
              <span className="absolute bottom-3 right-5 text-6xl font-semibold text-white/[0.035]">
                A
              </span>
            </article>

            <article className="relative min-h-[240px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101E30] p-7">
              <span className="mb-8 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200">
                <Lightbulb size={21} />
              </span>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                Novos pontos de vista
              </p>
              <h3 className="mt-4 text-xl font-semibold">Pergunte sem medo.</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Uma boa pergunta pode despertar ideias e transformar a forma
                como enxergamos o mundo.
              </p>
              <span className="absolute bottom-3 right-5 text-6xl font-semibold text-white/[0.035]">
                B
              </span>
            </article>
          </div>
        </div>
      </section>

      {/* Community */}
      <section
        id="comunidade"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0D1B2D] p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <div className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center">
            <div className="absolute h-[85%] w-[85%] rounded-full border border-cyan-200/10" />
            <div className="absolute h-[65%] w-[65%] rounded-full border border-blue-200/15" />
            <div className="absolute h-[45%] w-[45%] rounded-full border border-cyan-200/20" />
            <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-200/20 bg-cyan-300/10 text-cyan-200">
              <GraduationCap size={42} />
            </div>
            <span className="absolute left-[12%] top-[22%] flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#172A40] text-blue-200">
              <BookOpen size={20} />
            </span>
            <span className="absolute right-[10%] top-[28%] flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#172A40] text-cyan-200">
              <UsersRound size={20} />
            </span>
            <span className="absolute bottom-[14%] left-[25%] flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#172A40] text-violet-200">
              <Lightbulb size={20} />
            </span>
          </div>

          <div className="mx-auto max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              02 · Comunidade
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Conhecimento ganha força quando é compartilhado.
            </h2>
            <p className="mt-5 text-sm leading-8 text-slate-400">
              Pessoas, ideias e experiências se encontram. A colaboração
              aproxima alunos, famílias e equipe escolar em torno de um
              propósito comum: aprender e evoluir juntos.
            </p>
            <Link
              href="/login"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition-colors hover:text-white"
            >
              Faça parte dessa jornada
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Campus carousel */}
      <section className="border-y border-white/[0.07] bg-[#0B1524]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-20">
          <div className="max-w-lg">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Explore o ambiente escolar
            </p>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Um lugar para aprender, crescer e descobrir.
            </h2>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              Conheça espaços que fazem parte da experiência escolar e inspiram
              novas possibilidades.
            </p>
            <Link
              href="#recursos"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition-colors hover:text-white"
            >
              Descobrir os recursos
              <ArrowDown size={17} />
            </Link>
          </div>

          <div className="relative h-[330px] min-w-0 sm:h-[390px]">
            <DepthCarousel
              items={carouselItems}
              depth={160}
              spread={70}
              tilt={14}
              tiltDirection="right"
              perspective={1200}
              visibleCards={3}
              falloff={0.22}
              blur={2}
              autoplay
              loop
              cardWidth={220}
              cardHeight={290}
              radius={18}
              tint="#0b1422"
              duration={700}
              ease="power3.out"
              autoplayDelay={4200}
              showControls
              showIndicators
            />
          </div>
        </div>
      </section>

      {/* Resources */}
      <section id="recursos" className="border-b border-white/[0.07]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-12 lg:py-24">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              03 · Desenvolvimento
            </p>
            <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Pequenos passos também levam longe.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-8 text-slate-400">
              Cada atividade, aprendizado e nova experiência faz parte de uma
              trajetória. Acompanhe sua vida escolar e valorize cada etapa desse
              percurso.
            </p>
            <Link
              href="/login"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition-colors hover:text-white"
            >
              Acesse seu espaço escolar
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;

              return (
                <article
                  key={pillar.number}
                  className="min-h-[230px] rounded-2xl border border-white/[0.09] bg-[#0D1B2D] p-5 transition-colors hover:border-cyan-300/25 sm:p-6"
                >
                  <span className="text-xs font-bold tracking-[0.15em] text-white/35">
                    {pillar.number}
                  </span>
                  <span className="mt-7 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300/[0.08] text-cyan-200">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-6 text-base font-semibold">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl rounded-3xl border border-cyan-300/15 bg-[#0D1B2D] px-6 py-12 text-center sm:px-12 sm:py-16">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-200/15 bg-cyan-200/[0.08] text-cyan-100">
            <GraduationCap size={23} />
          </span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
            Sua jornada continua
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            O próximo passo é seu.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-400">
            Entre no portal para acompanhar sua vida escolar e acessar os
            serviços disponíveis.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-cyan-300 px-7 py-4 text-sm font-bold text-[#07121F] transition-colors hover:bg-white"
          >
            Entrar no sistema
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
