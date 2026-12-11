import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const TABLE_URL = `${SUPABASE_URL.replace(/\/$/u, "")}/rest/v1/flashcards`;

function getHeaders(prefer) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Configura SUPABASE_URL y SUPABASE_ANON_KEY en frontend/js/supabase-config.js.",
    );
  }

  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  };
}

async function readError(response) {
  const body = await response.text();
  if (!body) {
    return `Supabase respondió con el error ${response.status}.`;
  }

  try {
    const details = JSON.parse(body);
    return details.message ?? details.error_description ?? body;
  } catch {
    return body;
  }
}

export async function saveFlashcard(french, spanish) {
  const response = await fetch(TABLE_URL, {
    method: "POST",
    headers: getHeaders("return=minimal"),
    body: JSON.stringify({
      frase_francesa: french,
      traduccion_espanola: spanish,
    }),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }
}

export async function getFlashcards() {
  const today = new Date().toISOString();
  const query = new URLSearchParams({
    select: "id,frase_francesa,traduccion_espanola,created_at,nivel_dominio,intervalo_dias,factor_facilidad,proximo_repaso",
    "proximo_repaso": `lte.${today}`,
    order: "proximo_repaso.asc",
  });
  const response = await fetch(`${TABLE_URL}?${query}`, {
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const flashcards = await response.json();
  if (!Array.isArray(flashcards)) {
    throw new Error("Supabase devolvió una lista de flashcards inválida.");
  }
  return flashcards;
}

export async function getFlashcardsWithCount() {
  const today = new Date().toISOString();
  const query = new URLSearchParams({
    select: "id,frase_francesa,traduccion_espanola,created_at,nivel_dominio,intervalo_dias,factor_facilidad,proximo_repaso",
    "proximo_repaso": `lte.${today}`,
    order: "proximo_repaso.asc",
  });
  const listResponse = await fetch(`${TABLE_URL}?${query}`, {
    headers: getHeaders(),
  });
  if (!listResponse.ok) {
    throw new Error(await readError(listResponse));
  }

  const flashcards = await listResponse.json();
  if (!Array.isArray(flashcards)) {
    throw new Error("Supabase devolvió una lista de flashcards inválida.");
  }

  const countQuery = new URLSearchParams({
    select: "id",
    "proximo_repaso": `lte.${today}`,
    limit: "1",
  });
  const countResponse = await fetch(`${TABLE_URL}?${countQuery}`, {
    headers: getHeaders("count=exact"),
  });
  if (!countResponse.ok) {
    throw new Error(await readError(countResponse));
  }
  await countResponse.json();

  const contentRange = countResponse.headers.get("content-range");
  const match = contentRange?.match(/\/(\d+)$/u);
  const total = match ? Number(match[1]) : flashcards.length;
  if (!Number.isInteger(total) || total < 0) {
    throw new Error("Supabase devolvió un conteo de flashcards inválido.");
  }

  return { flashcards, total };
}

export async function deleteFlashcard(id) {
  const query = new URLSearchParams({ id: `eq.${id}` });
  const response = await fetch(`${TABLE_URL}?${query}`, {
    method: "DELETE",
    headers: getHeaders("return=minimal"),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }
}
