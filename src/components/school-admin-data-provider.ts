export type AdminRecord = { id: string | number; [key: string]: unknown };

type AdminListResult = { data: AdminRecord[]; total: number };
type Sort = { field: string; order: "ASC" | "DESC" };

const endpoints: Record<string, string> = {
  users: "/api/staff",
  students: "/api/students",
  attendance: "/api/attendance",
  incidents: "/api/sanctions",
  payments: "/api/payments",
  grades: "/api/grades",
  lessons: "/api/lessons",
};

function isRecord(value: unknown): value is AdminRecord {
  return Boolean(
    value &&
      typeof value === "object" &&
      ("string" === typeof (value as Record<string, unknown>).id ||
        "number" === typeof (value as Record<string, unknown>).id),
  );
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const text = await response.text();
  let payload: unknown;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("O servidor retornou uma resposta inválida. Tente novamente.");
  }
  const body =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};
  if (!response.ok) {
    throw new Error(
      typeof body.error === "string"
        ? body.error
        : "Não foi possível concluir a operação. Confira os dados e tente novamente.",
    );
  }
  return payload as T;
}

function getNestedValue(record: AdminRecord, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => {
    if (!value || typeof value !== "object") return undefined;
    return (value as Record<string, unknown>)[key];
  }, record);
}

function containsQuery(record: AdminRecord, query: string): boolean {
  const normalizedQuery = query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

  function contains(value: unknown): boolean {
    if (typeof value === "string" || typeof value === "number") {
      return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery);
    }
    if (Array.isArray(value)) return value.some(contains);
    if (value && typeof value === "object")
      return Object.values(value).some(contains);
    return false;
  }

  return contains(record);
}

function parseList(value: unknown): AdminListResult {
  if (!value || typeof value !== "object") {
    throw new Error("O servidor retornou uma lista inválida.");
  }
  const result = value as { data?: unknown; total?: unknown };
  if (!Array.isArray(result.data) || !result.data.every(isRecord)) {
    throw new Error("O servidor retornou registros em formato inválido.");
  }
  return {
    data: result.data,
    total:
      typeof result.total === "number" && Number.isFinite(result.total)
        ? result.total
        : result.data.length,
  };
}

export async function getAdminList(
  resource: string,
  query: string,
  page: number,
  perPage: number,
  sort: Sort,
): Promise<AdminListResult> {
  const endpoint = endpoints[resource];
  if (!endpoint) throw new Error(`Recurso desconhecido: ${resource}`);
  const search = new URLSearchParams();
  if (query.trim()) search.set("q", query.trim());
  const serverPaginated = resource === "students" || resource === "users";
  if (serverPaginated) {
    search.set("page", String(page));
    search.set("perPage", String(perPage));
    search.set("sort", sort.field);
    search.set("order", sort.order);
  }

  const response = parseList(
    await request<unknown>(`${endpoint}${search.size ? `?${search}` : ""}`),
  );
  if (serverPaginated) return response;

  const filtered = query.trim()
    ? response.data.filter((record) => containsQuery(record, query.trim()))
    : response.data;
  const direction = sort.order === "DESC" ? -1 : 1;
  const ordered = [...filtered].sort((first, second) =>
    String(getNestedValue(first, sort.field) ?? "").localeCompare(
      String(getNestedValue(second, sort.field) ?? ""),
      "pt-BR",
      { numeric: true },
    ) * direction,
  );
  const start = (page - 1) * perPage;
  return { data: ordered.slice(start, start + perPage), total: ordered.length };
}

export async function getAdminRecord(
  resource: string,
  id: string | number,
): Promise<AdminRecord> {
  const endpoint = endpoints[resource];
  if (!endpoint) throw new Error(`Recurso desconhecido: ${resource}`);
  const result = await request<{ data: unknown }>(
    `${endpoint}/${encodeURIComponent(String(id))}`,
  );
  if (!isRecord(result.data)) throw new Error("O servidor retornou um registro inválido.");
  return result.data;
}

export async function saveAdminRecord(
  resource: string,
  id: string | undefined,
  data: Record<string, unknown>,
): Promise<void> {
  const endpoint = endpoints[resource];
  if (!endpoint) throw new Error(`Recurso desconhecido: ${resource}`);
  await request<{ data: unknown }>(
    id ? `${endpoint}/${encodeURIComponent(id)}` : endpoint,
    {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function deleteAdminRecord(
  resource: string,
  id: string,
): Promise<void> {
  const endpoint = endpoints[resource];
  if (!endpoint) throw new Error(`Recurso desconhecido: ${resource}`);
  await request<unknown>(`${endpoint}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
