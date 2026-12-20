import { NextResponse } from "next/server";
import { currentEmail, isAdmin, makeToken } from "@/lib/session";
import { emailComparable } from "@/lib/email";
import { PRODUCTOS } from "@/lib/wrapped";

// Solo Emma (sesión de admin de Emma.exe).
//   ?paso=stats  → cuántos compradores 2025-2026 hay y cuántos tienen 2, 3, 4, 5 y 6+ cursos (para GRUPO en lib/wrapped.ts)
//   ?paso=kit    → pone a cada comprador el campo wrapped_url y la etiqueta «wrapped 2026» en Kit
//   &prueba=1    → con paso=kit, no escribe nada: solo cuenta
//   &limite=1    → con paso=kit, escribe como mucho a N personas (para probar)
// paso=kit va por tandas de unos 4 minutos: se salta a quien ya tiene la etiqueta y devuelve «quedan».
// Hay que repetirlo hasta que quedan = 0. No usa los endpoints /bulk de Kit: solo aceptan OAuth y aquí hay clave de API.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

const KIT = process.env.KIT_API_BASE || "https://api.kit.com/v4";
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

type Sub = { id: number; email_address: string; first_name: string | null };

async function listaKit(path: string) {
  const out: Sub[] = [];
  let after = "";
  for (let i = 0; i < 200; i++) {
    const r = await fetch(`${KIT}${path}?per_page=1000&status=active${after ? `&after=${after}` : ""}`, { headers: kitH(), cache: "no-store" });
    if (!r.ok) throw new Error(`Kit ${r.status}`);
    const j = await r.json();
    out.push(...(j.subscribers ?? []));
    if (!j.pagination?.has_next_page) break;
    after = j.pagination.end_cursor;
  }
  return out;
}

const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const PAUSA = 600; // con clave de API, Kit admite 120 llamadas por minuto
let ultima = 0;

/** Una escritura en Kit, a ritmo y con reintentos. Devuelve null si ha ido bien o el error de Kit. */
async function escribir(method: "PUT" | "POST", path: string, body: unknown): Promise<string | null> {
  let error = "";
  for (let intento = 0; intento < 3; intento++) {
    await espera(Math.max(0, ultima + PAUSA - Date.now()));
    ultima = Date.now();
    try {
      const r = await fetch(`${KIT}${path}`, { method, headers: kitH(), body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
      if (r.ok) return null;
      error = `${r.status} ${(await r.text()).slice(0, 200)}`;
      if (r.status !== 429 && r.status < 500) return error;
    } catch (e) {
      error = String(e);
    }
    await espera(5000);
  }
  return error;
}

export async function GET(req: Request) {
  const inicio = Date.now();
  const yo = await currentEmail();
  if (!yo || !isAdmin(yo)) return NextResponse.json({ error: "Solo para Emma" }, { status: 403 });
  const u = new URL(req.url);
  const paso = u.searchParams.get("paso");

  if (paso === "diag") {
    // Temporal: qué contesta Kit a los endpoints en bloque (listas vacías, no escribe nada).
    const ver = async (path: string, body: unknown) => {
      const r = await fetch(`${KIT}${path}`, { method: "POST", headers: kitH(), body: JSON.stringify(body) });
      return { status: r.status, texto: (await r.text()).slice(0, 300) };
    };
    return NextResponse.json({
      campo: await ver("/bulk/custom_fields/subscribers", { custom_field_values: [] }),
      etiqueta: await ver("/bulk/tags/subscribers", { taggings: [] }),
    });
  }

  const lista = await compradores();

  if (paso === "stats") {
    const alMenos: Record<number, number> = {};
    for (const k of [2, 3, 4, 5, 6]) alMenos[k] = lista.filter((g) => g.cursos.size >= k).length;
    return NextResponse.json({ total: lista.length, alMenos });
  }

  if (paso === "kit") {
    const prueba = u.searchParams.get("prueba") === "1";
    const limite = Number(u.searchParams.get("limite")) || Infinity;
    const subs = new Map((await listaKit("/subscribers")).map((x) => [emailComparable(x.email_address), x]));
    const hechos = new Set((await listaKit(`/tags/${ETIQUETA}/subscribers`)).map((x) => x.id));
    const enKit = lista.flatMap((g) => {
      const sub = subs.get(emailComparable(g.email));
      return sub ? [{ sub, email: g.email }] : [];
    });
    const pendientes = enKit.filter((f) => !hechos.has(f.sub.id));
    const base = { compradores: lista.length, enKit: enKit.length, sinKit: lista.length - enKit.length, yaHechos: enKit.length - pendientes.length };
    if (prueba) return NextResponse.json({ ...base, quedan: pendientes.length, primero: pendientes[0]?.sub.id });

    let escritos = 0;
    let fallosCampo = 0;
    let fallosTag = 0;
    const ids: number[] = [];
    const errores = new Set<string>();
    for (const { sub, email } of pendientes.slice(0, limite)) {
      if (Date.now() - inicio > 240000) break; // margen antes de los 300 s de Vercel
      const url = URL_BASE + (await makeToken(email, "wrapped", "90d"));
      // El email y el nombre van tal como están en Kit, para no cambiarlos.
      const a = await escribir("PUT", `/subscribers/${sub.id}`, { email_address: sub.email_address, first_name: sub.first_name, fields: { wrapped_url: url } });
      if (a) {
        fallosCampo++;
        errores.add(a);
        if (fallosCampo >= 10 && !escritos) break; // falla todo: no insistir
        continue; // sin enlace no se etiqueta, para que no reciba un email sin él
      }
      const b = await escribir("POST", `/tags/${ETIQUETA}/subscribers/${sub.id}`, {});
      if (b) {
        fallosTag++;
        errores.add(b);
        continue;
      }
      escritos++;
      if (ids.length < 3) ids.push(sub.id);
    }
    return NextResponse.json({ ...base, escritos, quedan: pendientes.length - escritos, fallosCampo, fallosTag, ids, errores: [...errores].slice(0, 5) });
  }

  return NextResponse.json({ error: "Usa ?paso=stats o ?paso=kit" }, { status: 400 });
}
