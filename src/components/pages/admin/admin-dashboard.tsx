"use client";

import {
  ArrowUpRight,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  formatSchoolDateTime,
  formatSchoolTime,
  getSchoolDateParts,
} from "@/lib/date-format";

export default function AdminDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok)
          throw new Error(
            payload.error ??
              "O servidor não conseguiu consultar os indicadores do painel. Tente recarregar a página.",
          );
        return payload.data as Overview;
      })
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error &&
              !(reason instanceof TypeError || reason instanceof SyntaxError)
              ? reason.message
              : "Não foi possível consultar os indicadores do painel. Verifique sua conexão e recarregue a página.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateTime = () => setCurrentTime(Date.now());
    updateTime();
    const intervalId = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const today = new Date();
  const schoolYear = getSchoolDateParts(today).year;
  const formatCount = (value: number) => new Intl.NumberFormat("pt-BR").format(value);
  const formatRoom = (room: string) =>
    /^sala\b/i.test(room.trim()) ? room.trim() : `Sala ${room.trim()}`;
  const currentLessons =
    overview?.lessonsToday.filter((lesson) => {
      if (currentTime === null) return false;
      const start = new Date(lesson.startsAt).getTime();
      const end = new Date(lesson.endsAt).getTime();
      return start <= currentTime && currentTime < end;
    }) ?? [];
  const allUpcoming =
    overview?.lessonsToday.filter(
      (lesson) =>
        currentTime !== null && new Date(lesson.startsAt).getTime() > currentTime,
    ) ?? [];
  const nextStart = allUpcoming[0]?.startsAt;
  const upcoming = nextStart
    ? allUpcoming.filter((lesson) => lesson.startsAt === nextStart)
    : [];
  const visibleLessons = [...currentLessons, ...upcoming];
  const cards = overview
    ? [
        {
          label: "Alunos(as) ativos(as)",
          value: formatCount(overview.activeStudents),
          note: `${formatCount(overview.totalStudents)} no total · ${formatCount(overview.totalStudents - overview.activeStudents)} inativos`,
          href: "/admin/students",
          icon: GraduationCap,
          color: "text-sky-300",
        },
        {
          label: "Equipe ativa",
          value: formatCount(overview.activeStaff),
          note: `${formatCount(overview.totalStaff)} contas · ${formatCount(overview.totalStaff - overview.activeStaff)} inativas`,
          href: "/admin/users",
          icon: UsersRound,
          color: "text-cyan-200",
        },
        {
          label: "Frequência média",
          value: overview.attendanceRate === null ? "—" : `${overview.attendanceRate}%`,
          note: `${formatCount(overview.attendanceCount)} registros neste ano`,
          href: "/admin/attendance",
          icon: ClipboardCheck,
          color: "text-amber-300",
        },
        {
          label: "Média das notas",
          value:
            overview.averageGrade === null
              ? "—"
              : `${overview.averageGrade.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / 10`,
          note: "Considerando as avaliações lançadas",
          href: "/admin/grades",
          icon: ClipboardCheck,
          color: "text-emerald-300",
        },
      ]
    : [];
  const followUps = overview
    ? [
        { label: "Contato com responsáveis pendente", count: overview.pendingGuardianCalls, href: "/admin/incidents", note: "Ocorrências que exigem contato", action: "Ver ocorrências" },
        { label: "Faltas de hoje", count: overview.absentToday, href: "/admin/attendance", note: "Registros de ausência", action: "Ver presenças" },
        { label: "Mensalidades vencidas", count: overview.overduePayments, href: "/admin/payments", note: "Pendentes após o vencimento", action: "Ver pagamentos" },
      ]
    : [];

  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 py-5 sm:px-6 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#293b4b] bg-[#131e28] px-5 py-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-sky-300">Painel administrativo</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-100 sm:text-3xl">Visão geral da escola</h1>
          <p className="mt-2 text-sm text-slate-400">Indicadores acadêmicos e operacionais da escola.</p>
        </div>
        <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-xs font-bold text-sky-200">
          {formatSchoolDateTime(today, { dateStyle: "medium" })}
        </span>
      </header>

      {error ? <p role="alert" className="mt-4 rounded-md border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200">{error}</p> : null}
      <section aria-labelledby="indicators-title" className="mt-7">
        <h2 id="indicators-title" className="mb-3 text-lg font-bold text-slate-100">Indicadores principais</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {overview ? cards.map((item) => {
            const Icon = item.icon;
            return <Link key={item.label} href={item.href} className="group min-w-0 rounded-xl border border-[#293b4b] bg-[#131e28] p-4 transition hover:-translate-y-0.5 hover:border-sky-300/50 hover:bg-[#172735] sm:p-5">
              <div className="flex items-start justify-between"><Icon size={20} className={item.color} aria-hidden="true" /><ArrowUpRight size={16} className="text-slate-500" aria-hidden="true" /></div>
              <p className="mt-4 text-sm font-semibold text-slate-300">{item.label}</p>
              <p className={`mt-1 text-2xl font-extrabold sm:text-3xl ${item.color}`}>{item.value}</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">{item.note}</p>
            </Link>;
          }) : <p className="col-span-full py-8 text-center text-sm text-slate-400">{error ? "Indicadores indisponíveis." : "Carregando indicadores…"}</p>}
        </div>
      </section>

      {overview ? <>
        <section aria-labelledby="followups-title" className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-orange-300">Acompanhamento</p>
          <h2 id="followups-title" className="mb-3 mt-1 text-lg font-bold text-slate-100">O que precisa de atenção?</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {followUps.map((item) => <Link key={item.label} href={item.href} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#293b4b] bg-[#131e28] p-4 hover:border-orange-300/40 hover:bg-[#172735]">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-orange-300/10 text-lg font-extrabold text-orange-200">{formatCount(item.count)}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-200">{item.label}</span>
                <span className="mt-0.5 block text-xs text-slate-400">{item.count === 0 ? "Nenhum item pendente" : item.note}</span>
                <span className="mt-1 block text-xs font-bold text-orange-200">{item.action}</span>
              </span>
              <ArrowUpRight size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
            </Link>)}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
          <section aria-labelledby="attendance-title">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-sky-300">Indicador acadêmico</p>
            <h2 id="attendance-title" className="mt-1 text-lg font-bold text-slate-100">Frequência mensal · {schoolYear}</h2>
            <p className="mb-3 mt-1 text-sm text-slate-400">Cada barra mostra a frequência do mês. Faltas justificadas não entram no cálculo.</p>
            <ul aria-label={`Frequência mensal de janeiro a dezembro de ${schoolYear}`} className="grid grid-cols-2 gap-2 rounded-xl border border-[#293b4b] bg-[#131e28] p-3 sm:grid-cols-3 sm:gap-3 sm:p-5 lg:grid-cols-4">
              {overview.months.map((month, index) => <li key={`${month.month}-${index}`} className="min-w-0 rounded-lg border border-[#293b4b] bg-[#0f1922] p-3">
                <div className="mb-2 flex justify-between gap-2 text-sm"><span className="truncate capitalize text-slate-200">{month.month.replace(".", "")}</span><strong className="text-sky-300">{month.value === null ? "—" : `${month.value}%`}</strong></div>
                <div role={month.value === null ? undefined : "progressbar"} aria-label={month.value === null ? undefined : `Frequência em ${month.month}`} aria-valuemin={month.value === null ? undefined : 0} aria-valuemax={month.value === null ? undefined : 100} aria-valuenow={month.value ?? undefined} className="h-2 overflow-hidden rounded-full bg-[#293b4b]">
                  {month.value !== null ? <div className="h-full rounded-full bg-sky-400" style={{ width: `${month.value}%` }} /> : null}
                </div>
                <p className="mt-2 text-xs text-slate-400">{month.value === null ? "Sem dados" : `${formatCount(month.records)} ${month.records === 1 ? "registro" : "registros"}`}</p>
              </li>)}
            </ul>
          </section>
          <section aria-labelledby="schedule-title">
            <div className="flex items-center gap-2 text-sky-300"><CalendarDays size={16} aria-hidden="true" /><span className="text-xs font-bold uppercase tracking-[0.12em]">Operação escolar</span></div>
            <h2 id="schedule-title" className="mt-1 text-lg font-bold text-slate-100">Aulas de hoje</h2>
            <p className="mb-3 mt-1 text-sm text-slate-400">{currentLessons.length ? `${formatCount(currentLessons.length)} ${currentLessons.length === 1 ? "aula em andamento" : "aulas em andamento"}${upcoming.length ? ` · ${formatCount(upcoming.length)} próximas` : ""}` : upcoming.length ? `${formatCount(upcoming.length)} ${upcoming.length === 1 ? "próxima aula" : "próximas aulas"}` : "Não há aulas em andamento ou próximas para hoje."}</p>
            <ol aria-label="Aulas em andamento e próximas" className="max-h-[390px] space-y-2 overflow-y-auto rounded-xl border border-[#293b4b] bg-[#131e28] p-3">
              {visibleLessons.length ? visibleLessons.map((lesson) => {
                const inProgress = currentLessons.some((item) => item.id === lesson.id);
                return <li key={lesson.id} className="rounded-lg border border-[#293b4b] border-l-[3px] border-l-sky-400 bg-[#0f1922] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-400">{formatSchoolTime(lesson.startsAt)} – {formatSchoolTime(lesson.endsAt)}</p>
                      <h3 className="mt-0.5 break-words font-bold text-slate-100">{lesson.subject}</h3>
                    </div>
                    <span className="rounded-full bg-sky-300/10 px-2 py-1 text-[11px] font-semibold text-sky-200">{inProgress ? "Em andamento" : "A seguir"}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{lesson.className} · {lesson.teacher || "Professor(a) não informado(a)"} · {formatRoom(lesson.room)}</p>
                </li>;
              }) : <li className="py-10 text-center text-sm text-slate-400">Nenhuma aula próxima.</li>}
            </ol>
          </section>
        </div>
      </> : null}
    </main>
  );
}
