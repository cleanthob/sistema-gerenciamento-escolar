"use client";

import { getAdminList, getAdminRecord, saveAdminRecord, deleteAdminRecord, type AdminRecord } from "@/components/school-admin-data-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCalendarDate, formatSchoolDateTime, fromSchoolDateTimeInputValue, toCalendarDateInputValue, toSchoolDateTimeInputValue } from "@/lib/date-format";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

type Field = {
  source: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "number" | "date" | "datetime-local" | "select" | "checkbox" | "textarea" | "student" | "file";
  required?: boolean;
  createOnly?: boolean;
  editOnly?: boolean;
  choices?: { value: string; label: string }[];
  defaultValue?: string | number | boolean;
  helperText?: string;
  fullWidth?: boolean;
  min?: number;
};

type ResourceConfig = {
  title: string;
  endpoint: string;
  pageSize: number;
  sort: { field: string; order: "ASC" | "DESC" };
  fields: Field[];
  columns: { source: string; label: string; kind?: "date" | "datetime" | "status" | "boolean" | "photo" | "currency" }[];
  creatable?: boolean;
  editable?: boolean;
};

const resourceConfig: Record<string, ResourceConfig> = {
  users: {
    title: "Equipe escolar",
    endpoint: "/api/staff",
    pageSize: 10,
    sort: { field: "name", order: "ASC" },
    fields: [],
    columns: [
      { source: "name", label: "Nome" },
      { source: "role", label: "Perfil", kind: "status" },
      { source: "department", label: "Setor" },
      { source: "email", label: "E-mail" },
      { source: "phone", label: "Telefone" },
      { source: "active", label: "Situação", kind: "boolean" },
    ],
  },
  students: {
    title: "Alunos(as)",
    endpoint: "/api/students",
    pageSize: 10,
    sort: { field: "name", order: "ASC" },
    creatable: true,
    editable: true,
    fields: [
      { source: "photoUrl", label: "Foto do(a) aluno(a)", type: "file", fullWidth: true },
      { source: "name", label: "Nome completo", required: true, fullWidth: true },
      { source: "registration", label: "Matrícula", required: true },
      { source: "createdAt", label: "Inscrição na escola", type: "date", required: true, editOnly: true, helperText: "A data controla a partir de quando os registros do(a) aluno(a) podem ser feitos." },
      { source: "email", label: "E-mail do(a) aluno(a)", type: "email" },
      { source: "grade", label: "Ano escolar", required: true },
      { source: "className", label: "Turma", required: true },
      { source: "status", label: "Situação", type: "select", defaultValue: "ACTIVE", choices: [{ value: "ACTIVE", label: "Ativo" }, { value: "INACTIVE", label: "Inativo" }] },
      { source: "initialPassword", label: "Senha temporária inicial", type: "password", required: true, createOnly: true, helperText: "O(A) aluno(a) deverá trocar esta senha no primeiro acesso." },
      { source: "guardianName", label: "Nome do responsável", required: true, fullWidth: true },
      { source: "guardianPhone", label: "Telefone do responsável", type: "tel", required: true },
      { source: "guardianEmail", label: "E-mail do responsável", type: "email" },
    ],
    columns: [
      { source: "photoUrl", label: "Foto", kind: "photo" },
      { source: "registration", label: "Matrícula" },
      { source: "name", label: "Aluno(a)" },
      { source: "createdAt", label: "Inscrição na escola", kind: "date" },
      { source: "grade", label: "Ano" },
      { source: "className", label: "Turma" },
      { source: "status", label: "Situação", kind: "status" },
      { source: "guardianName", label: "Responsável" },
    ],
  },
  attendance: {
    title: "Presença dos(as) alunos(as)",
    endpoint: "/api/attendance",
    pageSize: 10,
    sort: { field: "date", order: "DESC" },
    creatable: true,
    editable: true,
    fields: [
      { source: "studentId", label: "Aluno(a)", type: "student", required: true, createOnly: true },
      { source: "date", label: "Data", type: "date", required: true },
      { source: "subject", label: "Disciplina" },
      { source: "status", label: "Registro", type: "select", required: true, choices: [{ value: "PRESENT", label: "Presente" }, { value: "ABSENT", label: "Falta" }, { value: "LATE", label: "Atraso" }, { value: "EXCUSED", label: "Justificada" }] },
      { source: "note", label: "Observação", type: "textarea", fullWidth: true },
    ],
    columns: [
      { source: "student.name", label: "Aluno(a)" },
      { source: "student.registration", label: "Matrícula" },
      { source: "date", label: "Data", kind: "date" },
      { source: "student.className", label: "Turma" },
      { source: "status", label: "Registro", kind: "status" },
      { source: "note", label: "Observação" },
    ],
  },
  grades: {
    title: "Notas lançadas",
    endpoint: "/api/grades",
    pageSize: 20,
    sort: { field: "recordedAt", order: "DESC" },
    creatable: true,
    fields: [
      { source: "studentId", label: "Aluno(a)", type: "student", required: true },
      { source: "subject", label: "Disciplina", required: true },
      { source: "activity", label: "Avaliação", required: true },
      { source: "score", label: "Nota", type: "number", required: true },
      { source: "maxScore", label: "Nota máxima", type: "number", required: true, min: 0.01, defaultValue: 10 },
      { source: "term", label: "Bimestre / período", required: true },
    ],
    columns: [
      { source: "student.name", label: "Aluno(a)" },
      { source: "student.registration", label: "Matrícula" },
      { source: "subject", label: "Disciplina" },
      { source: "activity", label: "Avaliação" },
      { source: "score", label: "Nota" },
      { source: "maxScore", label: "Máximo" },
      { source: "term", label: "Período" },
      { source: "recordedAt", label: "Lançada em", kind: "datetime" },
    ],
  },
  lessons: {
    title: "Aulas programadas",
    endpoint: "/api/lessons",
    pageSize: 20,
    sort: { field: "startsAt", order: "ASC" },
    creatable: true,
    editable: true,
    fields: [
      { source: "studentId", label: "Aluno(a)", type: "student", required: true },
      { source: "subject", label: "Disciplina", required: true },
      { source: "teacher", label: "Professor", required: true },
      { source: "room", label: "Sala", required: true },
      { source: "startsAt", label: "Início", type: "datetime-local", required: true },
      { source: "endsAt", label: "Término", type: "datetime-local", required: true },
    ],
    columns: [
      { source: "student.name", label: "Aluno(a)" },
      { source: "student.registration", label: "Matrícula" },
      { source: "student.className", label: "Turma" },
      { source: "subject", label: "Disciplina" },
      { source: "teacher", label: "Professor(a)" },
      { source: "room", label: "Sala" },
      { source: "startsAt", label: "Início", kind: "datetime" },
      { source: "endsAt", label: "Término", kind: "datetime" },
    ],
  },
  payments: {
    title: "Mensalidades",
    endpoint: "/api/payments",
    pageSize: 10,
    sort: { field: "dueDate", order: "DESC" },
    creatable: true,
    editable: true,
    fields: [
      { source: "studentId", label: "Aluno(a)", type: "student", required: true },
      { source: "amount", label: "Valor em centavos", type: "number", required: true, min: 1, helperText: "Informe o valor como inteiro em centavos." },
      { source: "dueDate", label: "Vencimento", type: "date", required: true },
      { source: "status", label: "Situação", type: "select", required: true, defaultValue: "PENDING", editOnly: true, choices: [{ value: "PENDING", label: "Pendente" }, { value: "PAID", label: "Pago" }, { value: "WAIVED", label: "Dispensado" }] },
      { source: "reference", label: "Referência" },
    ],
    columns: [
      { source: "student.name", label: "Aluno(a)" },
      { source: "student.registration", label: "Matrícula" },
      { source: "amount", label: "Valor (centavos)", kind: "currency" },
      { source: "dueDate", label: "Vencimento", kind: "date" },
      { source: "paidAt", label: "Pago em", kind: "datetime" },
      { source: "status", label: "Situação", kind: "status" },
    ],
  },
  incidents: {
    title: "Ocorrências disciplinares",
    endpoint: "/api/sanctions",
    pageSize: 10,
    sort: { field: "createdAt", order: "DESC" },
    creatable: true,
    editable: true,
    fields: [
      { source: "studentId", label: "Aluno(a)", type: "student", required: true, createOnly: true },
      { source: "type", label: "Medida disciplinar", type: "select", required: true, choices: [{ value: "WARNING", label: "Advertência" }, { value: "SUSPENSION", label: "Suspensão" }] },
      { source: "reason", label: "Motivo / descrição", type: "textarea", required: true, fullWidth: true },
      { source: "startsAt", label: "Data de início", type: "date", required: true },
      { source: "endsAt", label: "Fim da suspensão", type: "date" },
      { source: "guardianContactRequired", label: "É necessário chamar o responsável?", type: "checkbox", defaultValue: true },
      { source: "guardianContactStatus", label: "Situação do contato", type: "select", defaultValue: "PENDING", choices: [{ value: "PENDING", label: "Pendente" }, { value: "CONTACTED", label: "Responsável contatado" }, { value: "NOT_REQUIRED", label: "Contato dispensado" }] },
      { source: "notes", label: "Observações do atendimento", type: "textarea", fullWidth: true },
    ],
    columns: [
      { source: "student.name", label: "Aluno(a)" },
      { source: "student.registration", label: "Matrícula" },
      { source: "type", label: "Medida", kind: "status" },
      { source: "reason", label: "Motivo" },
      { source: "startsAt", label: "Início", kind: "date" },
      { source: "guardianContactRequired", label: "Chamar responsável", kind: "boolean" },
      { source: "guardianContactStatus", label: "Contato", kind: "status" },
    ],
  },
};

const labels: Record<string, string> = {
  ADMIN: "Administrador", DIRECTOR: "Direção", TEACHER: "Professor(a)",
  ACTIVE: "Ativo", INACTIVE: "Inativo",
  PRESENT: "Presente", ABSENT: "Falta", LATE: "Atraso", EXCUSED: "Justificada",
  WARNING: "Advertência", SUSPENSION: "Suspensão",
  PENDING: "Pendente", PAID: "Pago", WAIVED: "Dispensado",
  CONTACTED: "Contatado", NOT_REQUIRED: "Dispensado",
};

function getValue(record: AdminRecord, source: string): unknown {
  return source.split(".").reduce<unknown>((value, key) => {
    if (!value || typeof value !== "object") return undefined;
    return (value as Record<string, unknown>)[key];
  }, record);
}

function getDisplay(value: unknown, kind?: ResourceConfig["columns"][number]["kind"]): string {
  if (value === null || value === undefined || value === "") return "—";
  if (kind === "boolean") return value ? "Sim" : "Não";
  if (kind === "status") return labels[String(value)] ?? String(value);
  if (kind === "date" || kind === "datetime") {
    const formatted = kind === "datetime" ? formatSchoolDateTime(String(value)) : formatCalendarDate(String(value));
    return formatted || "—";
  }
  if (kind === "currency") return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value) / 100);
  return String(value);
}

function getPage(pathname: string): {
  resourceName: string;
  mode: "create" | "edit" | "list";
  id: string;
} {
  const parts = pathname.split("/").filter(Boolean);
  const resourceName = parts[1] ?? "";
  const mode = parts[2] === "create" ? "create" : parts[3] === "edit" ? "edit" : "list";
  const id = mode === "edit" ? decodeURIComponent(parts[2] ?? "") : "";
  return { resourceName, mode, id };
}

function ResourceList({ resourceName, config }: { resourceName: string; config: ResourceConfig }) {
  const router = useRouter();
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resetRecord, setResetRecord] = useState<AdminRecord | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminList(resourceName, query, page, config.pageSize, config.sort)
      .then((result) => {
        if (!active) return;
        setRecords(result.data);
        setTotal(result.total);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar os registros.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [config.pageSize, config.sort, page, query, resourceName]);

  async function resetPassword(record: AdminRecord) {
    setResetRecord(record);
    setTemporaryPassword("");
    setResetBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/students/${encodeURIComponent(String(record.id))}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const payload = await response.json() as { error?: string; temporaryPassword?: string };
      if (!response.ok) throw new Error(payload.error ?? "Não foi possível redefinir a senha.");
      if (!payload.temporaryPassword) throw new Error("O servidor não retornou a senha temporária.");
      setTemporaryPassword(payload.temporaryPassword);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível redefinir a senha.");
      setResetRecord(null);
    } finally {
      setResetBusy(false);
    }
  }

  const pageCount = Math.max(1, Math.ceil(total / config.pageSize));
  const createHref = `/admin/${resourceName}/create`;

  return (
    <section className="mx-auto w-full max-w-[1440px] min-w-0 px-3 py-5 sm:px-6 lg:px-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-sky-300">Administração</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-100">{config.title}</h1>
        </div>
        {config.creatable ? <button onClick={() => router.push(createHref)} className="rounded-md bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400">Novo registro</button> : null}
      </div>

      <div className="mb-4 rounded-xl border border-[#293b4b] bg-[#131e28] p-3 sm:p-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">Buscar</span>
          <input value={query} onChange={(event) => { setLoading(true); setError(""); setQuery(event.target.value); setPage(1); }} placeholder={searchPlaceholder(resourceName)} className="h-11 w-full rounded-md border border-[#354b5e] bg-[#0f1922] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20" />
        </label>
      </div>

      {error ? <p role="alert" className="mb-4 rounded-md border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200">{error}</p> : null}
      <div
        role="region"
        aria-label={`Tabela de ${config.title}; deslize horizontalmente para ver todas as colunas`}
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-[#293b4b] bg-[#131e28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-[#172431] text-xs uppercase tracking-wide text-slate-300">
            <tr>{config.columns.map((column) => <th key={column.source} className="whitespace-nowrap px-4 py-3 font-bold">{column.label}</th>)}<th className="px-4 py-3 text-right">Ações</th></tr>
          </thead>
          <tbody className="divide-y divide-[#293b4b]">
            {loading ? <tr><td colSpan={config.columns.length + 1} className="px-4 py-12 text-center text-slate-400">Carregando registros…</td></tr> : null}
            {!loading && !records.length ? <tr><td colSpan={config.columns.length + 1} className="px-4 py-12 text-center text-slate-400">Nenhum registro encontrado.</td></tr> : null}
            {!loading ? records.map((record) => (
              <tr key={record.id} className="text-slate-200 even:bg-white/[0.015] hover:bg-sky-950/20">
                {config.columns.map((column) => {
                  const value = getValue(record, column.source);
                  return <td key={column.source} className="whitespace-nowrap px-4 py-3.5">
                    {column.kind === "photo" ? <StudentAvatar name={String(getValue(record, "name") ?? "")} photoUrl={typeof value === "string" ? value : null} /> :
                      column.kind === "status" ? <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-2.5 py-1 text-xs font-medium text-sky-200">{getDisplay(value, column.kind)}</span> :
                        getDisplay(value, column.kind)}
                  </td>;
                })}
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  {config.editable ? <button onClick={() => router.push(`/admin/${resourceName}/${encodeURIComponent(String(record.id))}/edit`)} className="rounded px-2 py-1 text-sky-300 hover:bg-sky-300/10">Editar</button> : null}
                  {resourceName === "students" ? <button disabled={resetBusy} onClick={() => void resetPassword(record)} className="rounded px-2 py-1 text-slate-300 hover:bg-white/10 disabled:opacity-50">Resetar senha</button> : null}
                </td>
              </tr>
            )) : null}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
        <span>{total ? `${(page - 1) * config.pageSize + 1}–${Math.min(page * config.pageSize, total)} de ${total}` : "0 registros"}</span>
        <div className="flex items-center gap-2">
          <button disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }} className="rounded border border-[#354b5e] px-3 py-2 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">Anterior</button>
          <span>Página {page} de {pageCount}</span>
          <button disabled={page >= pageCount || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }} className="rounded border border-[#354b5e] px-3 py-2 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">Próxima</button>
        </div>
      </div>

      {resetRecord ? <div role="dialog" aria-modal="true" aria-labelledby="password-title" className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
        <div className="w-full max-w-md rounded-xl border border-[#354b5e] bg-[#131e28] p-6 shadow-2xl">
          <h2 id="password-title" className="text-lg font-bold text-white">{temporaryPassword ? "Senha temporária gerada" : resetBusy ? "Gerando senha…" : "Senha temporária"}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">Entregue esta senha a {String(resetRecord.name ?? "este(a) aluno(a)")} por um canal seguro. Ela será exibida somente agora e precisará ser trocada no próximo acesso.</p>
          {temporaryPassword ? <code className="mt-4 block break-all rounded bg-[#0d171f] p-3 text-lg font-bold text-sky-300">{temporaryPassword}</code> : null}
          {error ? <p role="alert" className="mt-3 text-sm text-red-300">{error}</p> : null}
          <button onClick={() => { setResetRecord(null); setError(""); }} disabled={resetBusy} className="mt-5 rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50">Fechar</button>
        </div>
      </div> : null}
    </section>
  );
}

function searchPlaceholder(resource: string) {
  const values: Record<string, string> = {
    users: "Buscar por nome, e-mail ou setor",
    students: "Buscar por nome ou matrícula",
    attendance: "Buscar por aluno(a), turma ou observação",
    grades: "Buscar por aluno(a), disciplina ou avaliação",
    lessons: "Buscar por aluno(a), disciplina ou professor",
    payments: "Buscar por aluno(a) ou matrícula",
    incidents: "Buscar por aluno(a) ou motivo",
  };
  return values[resource] ?? "Buscar";
}

function StudentAvatar({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toLocaleUpperCase("pt-BR");
  return <Avatar className="size-9 bg-[#22372c] text-xs font-semibold text-[#b7ddc6]" aria-label={name || "Aluno(a)"}>
    {photoUrl ? <AvatarImage src={photoUrl} alt={name || "Aluno(a)"} /> : null}
    <AvatarFallback>{initials || "A"}</AvatarFallback>
  </Avatar>;
}

function ResourceForm({ resourceName, config, mode, id }: { resourceName: string; config: ResourceConfig; mode: "create" | "edit"; id: string }) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [record, setRecord] = useState<AdminRecord | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.fromEntries(config.fields.filter((field) => field.defaultValue !== undefined).map((field) => [field.source, field.defaultValue])));
  const [students, setStudents] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");

  useEffect(() => {
    let active = true;
    if (isEdit) {
      getAdminRecord(resourceName, id).then((value) => {
        if (!active) return;
        setRecord(value);
        setValues(Object.fromEntries(config.fields.map((field) => [field.source, value[field.source] ?? field.defaultValue ?? (field.type === "checkbox" ? false : "")])));
      }).catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar este registro.");
      }).finally(() => { if (active) setLoading(false); });
    }
    if (config.fields.some((field) => field.type === "student")) {
      getAdminList("students", "", 1, 100, { field: "name", order: "ASC" }).then((result) => {
        if (active) setStudents(result.data);
      }).catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar os alunos.");
      });
    }
    return () => { active = false; };
  }, [config, id, isEdit, resourceName]);

  const fields = useMemo(() => config.fields.filter((field) => !(field.createOnly && isEdit) && !(field.editOnly && !isEdit)), [config.fields, isEdit]);

  function setValue(source: string, value: unknown) {
    setValues((current) => ({ ...current, [source]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data: Record<string, unknown> = {};
    for (const field of fields) {
      let value = values[field.source];
      if (field.type === "date" && typeof value === "string" && value) value = `${value}T00:00:00.000Z`;
      if (field.type === "datetime-local" && typeof value === "string" && value) value = fromSchoolDateTimeInputValue(value)?.toISOString() ?? "";
      data[field.source] = value;
    }
    try {
      await saveAdminRecord(resourceName, isEdit ? id : undefined, data);
      router.push(`/admin/${resourceName}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível salvar este registro.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    const confirmation =
      resourceName === "students"
        ? "A matrícula será desativada. O histórico escolar será preservado. Deseja arquivar este(a) aluno(a)?"
        : "Deseja excluir este registro?";
    if (!isEdit || !window.confirm(confirmation)) return;
    setSaving(true);
    setError("");
    try {
      await deleteAdminRecord(resourceName, id);
      router.push(`/admin/${resourceName}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível remover este registro.");
      setSaving(false);
    }
  }

  async function readPhoto(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Selecione uma imagem PNG, JPG ou WebP.");
      return;
    }
    if (file.size > 1_000_000) {
      setPhotoError("A foto deve ter no máximo 1 MB.");
      return;
    }
    setPhotoError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setPhotoError("O navegador não conseguiu processar este arquivo de imagem.");
        return;
      }
      setValue("photoUrl", reader.result);
    };
    reader.onerror = () => setPhotoError("O arquivo não pôde ser lido. Selecione-o novamente.");
    reader.readAsDataURL(file);
  }

  if (loading) return <p className="mx-auto max-w-3xl p-8 text-slate-300">Carregando registro…</p>;

  return <section className="mx-auto w-full max-w-3xl px-3 py-5 sm:px-6">
    <div className="mb-5">
      <button onClick={() => router.push(`/admin/${resourceName}`)} className="mb-3 text-sm text-sky-300 hover:text-sky-200">← Voltar para {config.title}</button>
      <h1 className="text-2xl font-bold text-slate-100">{isEdit ? `Editar ${config.title.toLocaleLowerCase("pt-BR")}` : `Cadastrar ${config.title.toLocaleLowerCase("pt-BR")}`}</h1>
    </div>
    {error ? <p role="alert" className="mb-4 rounded-md border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200">{error}</p> : null}
    <form onSubmit={submit} className="grid gap-x-5 gap-y-4 rounded-xl border border-[#293b4b] bg-[#131e28] p-4 sm:grid-cols-2 sm:p-6">
      {fields.map((field) => <label key={field.source} className={`block min-w-0 ${field.fullWidth || field.type === "textarea" || field.type === "file" ? "sm:col-span-2" : ""}`}>
        <span className="mb-1.5 block text-sm font-semibold text-slate-300">{field.label}{field.required ? " *" : ""}</span>
        {field.type === "file" ? <div className="flex flex-col items-center gap-3 rounded-lg border border-[#293b4b] bg-[#0f1922] p-4">
          <StudentAvatar name={String(values.name ?? record?.name ?? "")} photoUrl={typeof values.photoUrl === "string" ? values.photoUrl : null} />
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void readPhoto(event.target.files?.[0])} className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-sky-400/15 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-sky-200 hover:file:bg-sky-400/25" />
          {photoError ? <span role="alert" className="text-sm text-red-300">{photoError}</span> : null}
        </div> :
          field.type === "student" ? <select required={field.required} value={String(values[field.source] ?? "")} onChange={(event) => setValue(field.source, event.target.value)} className={inputClass}>
            <option value="">Selecione um(a) aluno(a)</option>
            {students.map((student) => <option key={student.id} value={String(student.id)}>{String(student.name ?? "")} · {String(student.registration ?? "")}</option>)}
          </select> :
            field.type === "select" ? <select required={field.required} value={String(values[field.source] ?? field.defaultValue ?? "")} onChange={(event) => setValue(field.source, event.target.value)} className={inputClass}>
              <option value="">Selecione</option>{field.choices?.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
            </select> :
              field.type === "checkbox" ? <span className="flex min-h-11 items-center gap-2 rounded-md border border-[#354b5e] bg-[#0f1922] px-3">
                <input type="checkbox" checked={Boolean(values[field.source])} onChange={(event) => setValue(field.source, event.target.checked)} className="size-4 accent-sky-400" />
                <span className="text-sm text-slate-300">Sim</span>
              </span> :
                field.type === "textarea" ? <textarea value={String(values[field.source] ?? "")} onChange={(event) => setValue(field.source, event.target.value)} required={field.required} rows={3} className={`${inputClass} h-auto py-3`} /> :
                  <input type={field.type ?? "text"} value={formatInputValue(field, values[field.source])} onChange={(event) => setValue(field.source, event.target.value)} required={field.required} min={field.type === "number" ? field.min ?? 0 : undefined} step={field.type === "number" ? "any" : undefined} autoComplete={field.type === "password" ? "new-password" : undefined} className={inputClass} />}
        {field.helperText ? <span className="mt-1.5 block text-xs leading-5 text-slate-400">{field.helperText}</span> : null}
      </label>)}
      <div className="flex flex-wrap justify-end gap-2 border-t border-[#293b4b] pt-4 sm:col-span-2">
        <button type="button" disabled={saving} onClick={() => router.push(`/admin/${resourceName}`)} className="rounded-md border border-[#354b5e] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50">Cancelar</button>
        {isEdit ? <button type="button" disabled={saving} onClick={() => void remove()} className="mr-auto rounded-md border border-red-400/40 px-4 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-400/10 disabled:opacity-50">Arquivar / excluir</button> : null}
        <button type="submit" disabled={saving} className="rounded-md bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60">{saving ? "Salvando…" : "Salvar"}</button>
      </div>
    </form>
  </section>;
}

function formatInputValue(field: Field, value: unknown) {
  const dateValue =
    typeof value === "string" || value instanceof Date ? value : null;
  if (field.type === "date") return toCalendarDateInputValue(dateValue);
  if (field.type === "datetime-local")
    return toSchoolDateTimeInputValue(dateValue);
  return value === undefined || value === null ? "" : String(value);
}

const inputClass = "h-11 w-full min-w-0 rounded-md border border-[#354b5e] bg-[#0f1922] px-3 text-sm text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20";

export default function SchoolAdminResourcePage() {
  const pathname = usePathname();
  const { resourceName, mode, id } = getPage(pathname);
  const config = resourceConfig[resourceName];
  if (!config) return <section className="p-8 text-slate-200"><h1 className="text-xl font-bold">Página não encontrada</h1><p className="mt-2 text-sm text-slate-400">O recurso solicitado não existe.</p></section>;
  if (mode === "create" && !config.creatable) return <section className="p-8 text-slate-200">Este recurso não permite novos cadastros.</section>;
  if (mode === "edit" && !config.editable) return <section className="p-8 text-slate-200">Este recurso não permite edição.</section>;
  return mode === "list"
    ? <ResourceList resourceName={resourceName} config={config} />
    : <ResourceForm resourceName={resourceName} config={config} mode={mode} id={id} />;
}
