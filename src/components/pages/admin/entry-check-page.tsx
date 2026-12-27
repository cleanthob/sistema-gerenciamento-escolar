"use client";

import { formatCurrencyBRL } from "@/utils/utils";
import { formatCalendarDate, formatSchoolTime } from "@/lib/date-format";
import { useState, type FormEvent } from "react";

type EntryCheckResult = {
  student: {
    name: string;
    registration: string;
    className: string;
    enrolledAt: string;
  };
  canEnter: boolean;
  decision: "LIBERADO" | "BLOQUEADO";
  reasons: string[];
  overduePayments: { amount: number; dueDate: string }[];
  activeSuspensions: {
    reason: string;
    startsAt: string;
    endsAt: string | null;
  }[];
  checkedAt: string;
};

type ApiResponse = EntryCheckResult & { error?: string };

export default function EntryCheckPage() {
  const [registration, setRegistration] = useState("");
  const [result, setResult] = useState<EntryCheckResult | null>(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function checkEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedRegistration = registration.trim().toUpperCase();
    if (!normalizedRegistration) {
      setError("Informe a matrícula do(a) aluno(a).");
      setResult(null);
      return;
    }

    setChecking(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/entry/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registration: normalizedRegistration }),
      });
      const payload = (await response.json()) as ApiResponse;
      if (!response.ok) {
        setError(
          payload.error ??
            "Não foi possível verificar a situação deste(a) aluno(a). Tente novamente.",
        );
        return;
      }
      setResult(payload);
    } catch (reason) {
      setError(
        reason instanceof TypeError
          ? "Não foi possível conectar ao sistema. Verifique a conexão e tente novamente."
          : "Ocorreu um erro ao verificar a entrada. Tente novamente.",
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[960px] px-3 py-5 sm:px-6 lg:py-8">
      <header className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-sky-300">Acesso à escola</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-100 sm:text-3xl">Controle de entrada</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Consulte a matrícula antes de permitir a entrada. A decisão considera a situação da matrícula, mensalidades vencidas e suspensões ativas.
        </p>
      </header>

      <form onSubmit={checkEntry} className="flex flex-col gap-3 rounded-xl border border-[#293b4b] bg-[#131e28] p-4 sm:flex-row sm:items-end sm:p-5">
        <label className="min-w-0 flex-1">
          <span className="mb-1.5 block text-sm font-semibold text-slate-300">Matrícula</span>
          <input
            type="text"
            autoComplete="off"
            maxLength={30}
            placeholder="Matrícula do(a) aluno(a)"
            value={registration}
            onChange={(event) => setRegistration(event.target.value.toUpperCase())}
            disabled={checking}
            className="h-12 w-full rounded-md border border-[#354b5e] bg-[#0f1922] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
          />
        </label>
        <button type="submit" disabled={checking || !registration.trim()} className="min-h-12 rounded-md bg-sky-500 px-5 text-sm font-bold text-slate-950 hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60">
          {checking ? "Consultando…" : "Verificar entrada"}
        </button>
      </form>

      {error ? <p role="alert" className="mt-4 rounded-md border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200">{error}</p> : null}

      {result ? (
        <section role="status" aria-live="polite" className={`mt-5 overflow-hidden rounded-xl border ${result.canEnter ? "border-emerald-700" : "border-red-800"} bg-[#131e28]`}>
          <header className={`flex flex-col justify-between gap-3 border-b p-4 sm:flex-row sm:items-center sm:p-5 ${result.canEnter ? "border-emerald-800 bg-emerald-950/40" : "border-red-900 bg-red-950/40"}`}>
            <div>
              <p className={`text-xs font-bold uppercase tracking-[0.12em] ${result.canEnter ? "text-emerald-300" : "text-orange-200"}`}>Decisão de acesso</p>
              <h2 className={`mt-1 text-2xl font-extrabold ${result.canEnter ? "text-emerald-200" : "text-red-200"}`}>
                ALUNO(A) {result.canEnter ? "LIBERADO(A)" : "BLOQUEADO(A)"}
              </h2>
            </div>
            <span className="self-start rounded-full bg-black/20 px-3 py-1.5 text-xs text-slate-200 sm:self-auto">Verificado às {formatSchoolTime(result.checkedAt)}</span>
          </header>
          <div className="space-y-5 p-4 sm:p-5">
            <div>
              <h3 className="text-lg font-bold text-slate-100">{result.student.name}</h3>
              <p className="mt-1 text-sm text-slate-400">Matrícula {result.student.registration} · Turma {result.student.className}</p>
              <p className="mt-1 text-sm text-slate-400">Inscrição na escola: {formatCalendarDate(result.student.enrolledAt)}</p>
            </div>
            <p className={`rounded-md border p-3 text-sm ${result.canEnter ? "border-emerald-700/50 bg-emerald-950/30 text-emerald-200" : "border-red-700/50 bg-red-950/30 text-red-200"}`}>
              {result.canEnter
                ? "Situação regular. O(A) aluno(a) está liberado(a) para entrar neste momento."
                : "Não permita a entrada. Regularize a situação com a administração escolar."}
            </p>
            {result.reasons.length ? <div>
              <h3 className="mb-2 text-sm font-bold text-slate-200">Motivos do bloqueio</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">{result.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            </div> : null}
            {result.overduePayments.length ? <div>
              <h3 className="mb-2 text-sm font-bold text-slate-200">Mensalidades vencidas</h3>
              <ul className="space-y-1 text-sm text-slate-400">{result.overduePayments.map((payment) => <li key={`${payment.dueDate}-${payment.amount}`}>{formatCurrencyBRL(payment.amount)} · vencimento {formatCalendarDate(payment.dueDate)}</li>)}</ul>
            </div> : null}
            {result.activeSuspensions.length ? <div>
              <h3 className="mb-2 text-sm font-bold text-slate-200">Suspensão ativa</h3>
              <ul className="space-y-1 text-sm text-slate-400">{result.activeSuspensions.map((suspension) => <li key={`${suspension.startsAt}-${suspension.reason}`}>{suspension.reason} · de {formatCalendarDate(suspension.startsAt)}{suspension.endsAt ? ` até ${formatCalendarDate(suspension.endsAt)}` : " sem data de término"}</li>)}</ul>
            </div> : null}
          </div>
        </section>
      ) : null}
    </main>
  );
}
