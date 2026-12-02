import { NextResponse } from "next/server";
import { currentEmail, isAdmin, makeToken } from "@/lib/session";
import { emailComparable } from "@/lib/email";
import { PRODUCTOS } from "@/lib/wrapped";

// Solo Emma (sesión de admin de Emma.exe).
//   ?paso=stats  → cuántos compradores 2025-2026 hay y cuántos tienen 2, 3, 4, 5 y 6+ cursos (para GRUPO en lib/wrapped.ts)
//   ?paso=kit    → pone a cada comprador el campo wrapped_url y la etiqueta «wrapped 2026» en Kit
//   &prueba=1    → con paso=kit, no escribe nada: solo cuenta
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const KIT = process.env.KIT_API_BASE || "https://api.kit.com/v4";
const CAMPO = Number(process.env.KIT_CAMPO_WRAPPED || 1453852); // wrapped_url
const ETIQUETA = Number(process.env.TAG_WRAPPED || 26747960); // wrapped 2026
const URL_BASE = process.env.WRAPPED_URL || "https://wrapped.emmallensa.com/";

type O = { status: string; created_via: string; billing: { email: string }; line_items: { product_id: number; total: string }[] };

async function compradores() {
  const base = process.env.WC_URL || "https://emmallensa.com";
  const auth = Buffer.from(`${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`).toString("base64");
  const por = new Map<string, { email: string; cursos: Set<number> }>();
  for (let page = 1; page <= 80; page++) {
    const r = await fetch(
      `${base}/wp-json/wc/v3/orders?after=2025-01-01T00:00:00&status=completed,processing&per_page=100&page=${page}&_fields=status,created_via,billing,line_items`,
      { headers: { Authorization: `Basic ${auth}` }, cache: "no-store", signal: AbortSignal.timeout(20000) },
    );
    if (!r.ok) throw new Error(`WooCommerce ${r.status}`);
    const batch = (await r.json()) as O[];
    for (const o of batch) {
      const email = (o.billing?.email || "").trim().toLowerCase();
      if (!email) continue;
      const k = emailComparable(email);
      const g = por.get(k) ?? { email, cursos: new Set<number>() };
      if (o.created_via !== "subscription") {
        for (const li of o.line_items) {
          const p = PRODUCTOS[li.product_id];
          if (Number(li.total) <= 0 || p?.fuera) continue;
          g.cursos.add(p?.mismoQue ?? li.product_id);
        }
      }
      por.set(k, g);
    }
    if (batch.length < 100) break;
  }
  return [...por.values()].filter((g) => g.cursos.size > 0);
}

function kitH() {
  return { "X-Kit-Api-Key": process.env.KIT_API_KEY || "", "Content-Type": "application/json", Accept: "application/json" };
}

async function idsKit() {
  const out = new Map<string, number>();
  let after = "";
  for (let i = 0; i < 200; i++) {
    const r = await fetch(`${KIT}/subscribers?per_page=1000&status=active${after ? `&after=${after}` : ""}`, { headers: kitH(), cache: "no-store" });
    if (!r.ok) throw new Error(`Kit ${r.status}`);
    const j = await r.json();
    for (const s of j.subscribers ?? []) out.set(emailComparable(s.email_address), s.id);
    if (!j.pagination?.has_next_page) break;
    after = j.pagination.end_cursor;
  }
  return out;
}

async function bulk(path: string, body: unknown) {
  const r = await fetch(`${KIT}${path}`, { method: "POST", headers: kitH(), body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, fallos: (j.failures ?? []).length };
}

export async function GET(req: Request) {
  const yo = await currentEmail();
  if (!yo || !isAdmin(yo)) return NextResponse.json({ error: "Solo para Emma" }, { status: 403 });
  const u = new URL(req.url);
  const paso = u.searchParams.get("paso");
  const lista = await compradores();

  if (paso === "stats") {
    const alMenos: Record<number, number> = {};
    for (const k of [2, 3, 4, 5, 6]) alMenos[k] = lista.filter((g) => g.cursos.size >= k).length;
    return NextResponse.json({ total: lista.length, alMenos });
  }

  if (paso === "kit") {
    const prueba = u.searchParams.get("prueba") === "1";
    const ids = await idsKit();
    const filas: { id: number; url: string }[] = [];
    let sinKit = 0;
    for (const g of lista) {
      const id = ids.get(emailComparable(g.email));
      if (!id) {
        sinKit++;
        continue;
      }
      const t = await makeToken(g.email, "wrapped", "90d");
      filas.push({ id, url: URL_BASE + t });
    }
    if (prueba) return NextResponse.json({ compradores: lista.length, enKit: filas.length, sinKit, ejemplo: filas[0]?.url.slice(0, 60) });
    let fallosCampo = 0;
    let fallosTag = 0;
    for (let i = 0; i < filas.length; i += 100) {
      const lote = filas.slice(i, i + 100);
      const a = await bulk("/bulk/custom_fields/subscribers", {
        custom_field_values: lote.map((f) => ({ subscriber_id: f.id, subscriber_custom_field_id: CAMPO, value: f.url })),
      });
      fallosCampo += a.ok ? a.fallos : lote.length;
      const b = await bulk("/bulk/tags/subscribers", { taggings: lote.map((f) => ({ tag_id: ETIQUETA, subscriber_id: f.id })) });
      fallosTag += b.ok ? b.fallos : lote.length;
    }
    return NextResponse.json({ compradores: lista.length, enKit: filas.length, sinKit, fallosCampo, fallosTag });
  }

  return NextResponse.json({ error: "Usa ?paso=stats o ?paso=kit" }, { status: 400 });
}
