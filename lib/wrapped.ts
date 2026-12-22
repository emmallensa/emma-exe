// Wrapped personal 2026: datos de cada alumno sacados de sus pedidos de WooCommerce.
// Solo se enseñan cursos y fechas, nunca lo que ha gastado.

import { ordersFor, esRenovacion, esMiembro, type Order } from "./woo";
import { findSubscriber, subscriberTags, subscribersForTag } from "./kit";
import { esGmail, mismoEmail } from "./email";
import { DI_ANUAL, DI_TRIMESTRAL, KIT_TAGS, NAVIDAD_HASTA } from "./config";

export type Tema = "ia" | "anuncios" | "contenido" | "ventas";

/** Nombre que se enseña y tema de cada producto. Lo que no esté aquí sale con su nombre de WooCommerce y tema «ia». */
export const PRODUCTOS: Record<number, { nombre: string; tema: Tema; mismoQue?: number; fuera?: boolean }> = {
  // IA
  16317: { nombre: "Curso de ChatGPT", tema: "ia" },
  21948: { nombre: "IA Mastery", tema: "ia" },
  25908: { nombre: "IA Mastery", tema: "ia", mismoQue: 21948 },
  29612: { nombre: "Curso Claude", tema: "ia" },
  28659: { nombre: "Segundo Cerebro", tema: "ia" },
  31348: { nombre: "Taller Exprés ChatGPT y Claude", tema: "ia" },
  31196: { nombre: "Taller Exprés ChatGPT y Claude", tema: "ia", mismoQue: 31348 },
  24797: { nombre: "Certificado Consultor IA", tema: "ia" },
  22508: { nombre: "Curso Midjourney", tema: "ia" },
  29070: { nombre: "IA en casa", tema: "ia" },
  17220: { nombre: "ChatGPT para consultores y coaches", tema: "ia" },
  25082: { nombre: "Automatizaciones con Make e IA", tema: "ia" },
  31760: { nombre: "Automatizaciones con ManyChat y Claude", tema: "ia" },
  29123: { nombre: "Estudios de mercado con IA", tema: "ventas" },
  // Anuncios
  9033: { nombre: "Meta Ads Élite", tema: "anuncios" },
  27926: { nombre: "Método Signal Ads", tema: "anuncios" },
  30796: { nombre: "Publicidad en ChatGPT", tema: "anuncios" },
  10343: { nombre: "Curso Google Ads", tema: "anuncios" },
  7932: { nombre: "Métricas de Facebook Ads", tema: "anuncios" },
  11076: { nombre: "Curso Instagram Ads", tema: "anuncios" },
  15995: { nombre: "Curso LinkedIn Ads", tema: "anuncios" },
  14645: { nombre: "Curso TikTok Ads", tema: "anuncios" },
  31841: { nombre: "Gestiona Meta Ads con la IA", tema: "anuncios" },
  // Contenido
  28742: { nombre: "Canva IA Bootcamp", tema: "contenido" },
  29325: { nombre: "Copywriting RRSS con IA", tema: "contenido" },
  26481: { nombre: "Automatizaciones IA para creadores", tema: "contenido" },
  13608: { nombre: "Marketing de contenidos", tema: "contenido" },
  18846: { nombre: "Autoridad Pódcast", tema: "contenido" },
  31697: { nombre: "Edición de vídeo con IA", tema: "contenido" },
  31839: { nombre: "Pack carruseles con IA", tema: "contenido" },
  12508: { nombre: "Chatbots con ManyChat", tema: "contenido" },
  // Vender
  14238: { nombre: "Vender sin lanzamientos ni publicidad", tema: "ventas" },
  21127: { nombre: "Curso Tripwire", tema: "ventas" },
  27448: { nombre: "Tenemos que hablar de… Lead Magnets", tema: "ventas" },
  28067: { nombre: "Tenemos que hablar de… Newsletters", tema: "ventas" },
  28467: { nombre: "Tenemos que hablar de… Páginas de venta", tema: "ventas" },
  15443: { nombre: "Email marketing para vender más", tema: "ventas" },
  12031: { nombre: "Email marketing con ActiveCampaign", tema: "ventas" },
  3654: { nombre: "Emails a puerta fría", tema: "ventas" },
  27766: { nombre: "Curso GEO", tema: "ventas" },
  31838: { nombre: "Haz webs con IA", tema: "ventas" },
  // Membresías
  29903: { nombre: "Diffuze Inside", tema: "ia" },
  29907: { nombre: "Diffuze Inside", tema: "ia", mismoQue: 29903 },
  16014: { nombre: "Membresía Sí", tema: "ventas" },
  // No son cursos
  27696: { nombre: "", tema: "ia", fuera: true }, // Bonus especial BF
  30502: { nombre: "", tema: "ia", fuera: true }, // Regalo Bundle 40
  30615: { nombre: "", tema: "ia", fuera: true }, // Escoge el curso o cursos
  31879: { nombre: "", tema: "ia", fuera: true }, // Elige abajo tus cursos (0 €)
  31072: { nombre: "", tema: "ia", fuera: true }, // Soporte Meta Ads
};

/** Lo que se vende en la oferta de Navidad (precio sin descuento). Solo se recomienda esto. */
const EN_VENTA: Record<number, { nombre: string; precio: number }> = {
  29612: { nombre: "Curso Claude: tu asistente IA", precio: 147 },
  30796: { nombre: "Publicidad en ChatGPT", precio: 67 },
  31697: { nombre: "Edición de vídeo con IA", precio: 79 },
  27766: { nombre: "Curso GEO", precio: 37 },
  28742: { nombre: "Canva IA Bootcamp", precio: 57 },
  29325: { nombre: "Copywriting RRSS con IA", precio: 67 },
  27448: { nombre: "Tenemos que hablar de… Lead Magnets", precio: 97 },
  28067: { nombre: "Tenemos que hablar de… Newsletters", precio: 97 },
  29903: { nombre: "Diffuze Inside · trimestral", precio: 129 },
};

/** Cifras de grupo (compradores de 2025-2026). Se recalculan con /api/wrapped/admin?paso=stats antes de enviar. */
export const GRUPO = { total: 1384, alMenos: { 2: 540, 3: 252, 4: 175, 5: 117, 6: 77 } as Record<number, number> }; // 20 dic 2026

export const CUPON = "WRAPPED15";
/** Para miembros de Diffuze Inside: mismo 15 %, pero en WooCommerce excluye la membresía (trimestral y anual). */
export const CUPON_MIEMBROS = "WRAPPED15CURSOS";
export const DESCUENTO = 0.15;
export const URL_COMPRA = "https://emmallensa.com/finalizar-navidad-2026/";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fechaLarga = (d: Date) => `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
const mesAnio = (d: Date) => `${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
const euros = (n: number) => (Number.isInteger(n) ? `${n} €` : `${n.toFixed(2).replace(".", ",")} €`);

const PAGADO = new Set(["completed", "processing"]);

export type Curso = { id: number; nombre: string; img: string | null };
export type Wrapped = {
  nombre: string;
  llegada: string;
  primerCurso: string;
  meses: number;
  cursos: Curso[];
  hitos: { fecha: string; texto: string }[];
  hitosTitulo: string;
  frase: string;
  tema: { titulo: string; chips: string[]; texto: string };
  di: { desde: string } | null;
  grupo: { n: number; texto: string; pct: string } | null;
  reco: { id: number; nombre: string; porque: string; precio: string; precioDto: string; img: string | null; esDI: boolean } | null;
  /** Miembro actual de Diffuze Inside (también mensual de Skool). */
  miembro: boolean;
  cupon: string;
  urlCompra: string;
  cerrado: boolean;
};

const TEMA_TXT: Record<string, { titulo: string; texto: string }> = {
  ia: { titulo: "IA", texto: "Este año ha ido de que la IA te haga el trabajo. Y de dejar de usarla solo para chatear." },
  anuncios: { titulo: "Anuncios", texto: "Este año ha ido de que te encuentre la gente correcta. Y de no tirar el dinero en anuncios." },
  contenido: { titulo: "Contenido", texto: "Este año ha ido de publicar mejor y en menos tiempo." },
  ventas: { titulo: "Vender", texto: "Este año ha ido de convertir lo que sabes en ventas." },
  "ia+anuncios": { titulo: "IA y anuncios", texto: "Este año has juntado las dos cosas: la IA para que te haga el trabajo y los anuncios para que te encuentren." },
  "ia+contenido": { titulo: "IA y contenido", texto: "Este año has puesto a la IA a crear contigo: más contenido, en menos tiempo y con tu estilo." },
  "ia+ventas": { titulo: "IA para vender", texto: "Este año has usado la IA para lo que importa: vender más con lo que ya sabes." },
  "anuncios+contenido": { titulo: "Anuncios y contenido", texto: "Este año has ido a por las dos patas: contenido que atrae y anuncios que lo multiplican." },
  "anuncios+ventas": { titulo: "Anuncios y ventas", texto: "Este año ha ido de llevar gente a tu oferta y de que compre." },
  "contenido+ventas": { titulo: "Contenido que vende", texto: "Este año ha ido de publicar con intención: contenido que acaba en ventas." },
};
const ORDEN_TEMA: Tema[] = ["ia", "anuncios", "contenido", "ventas"];

function info(id: number, nombreWoo?: string) {
  const p = PRODUCTOS[id];
  if (p) return { id: p.mismoQue ?? id, nombre: p.nombre, tema: p.tema, fuera: !!p.fuera };
  return { id, nombre: (nombreWoo || "").split(" - ")[0].trim(), tema: "ia" as Tema, fuera: false };
}

async function imagenes(ids: number[]): Promise<Record<number, string>> {
  if (!ids.length || !process.env.WC_CONSUMER_KEY) return {};
  const base = process.env.WC_URL || "https://emmallensa.com";
  const auth = Buffer.from(`${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`).toString("base64");
  try {
    const r = await fetch(`${base}/wp-json/wc/v3/products?include=${ids.join(",")}&per_page=100&_fields=id,images`, {
      headers: { Authorization: `Basic ${auth}` },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return {};
    const j = (await r.json()) as { id: number; images: { src: string }[] }[];
    return Object.fromEntries(j.filter((p) => p.images?.[0]?.src).map((p) => [p.id, p.images[0].src]));
  } catch {
    return {};
  }
}

function recomendar(tiene: Set<number>, temas: Record<Tema, number>, esDI: boolean) {
  const anunciosMeta = [9033, 27926, 7932, 11076, 10343, 31841].some((id) => tiene.has(id));
  const reglas: [boolean, number, string][] = [
    [anunciosMeta && !tiene.has(30796), 30796, "Ya sabes moverte en Meta Ads. Los anuncios acaban de llegar a ChatGPT y aquí te enseño a anunciarte dentro, de la cuenta a tu primera campaña."],
    [!tiene.has(29612), 29612, "El salto de usar la IA para chatear a que te entregue el trabajo hecho: emails, presentaciones, presupuestos. Con Claude."],
    [!esDI, 29903, "Ya tienes la base. Diffuze Inside es para aplicarlo cada semana conmigo: rutinas, skills, talleres y directos, y yo resolviendo tus dudas dentro."],
    [!tiene.has(27766), 27766, "Que ChatGPT y Claude recomienden tu web antes que la de tu competencia. Está renovado en noviembre."],
    [temas.contenido > 0 && !tiene.has(28742), 28742, "Para que tus diseños salgan de Canva con la ayuda de la IA y sin perder horas."],
    [!tiene.has(30796), 30796, "Los anuncios acaban de llegar a ChatGPT. Aquí aprendes a anunciarte dentro, de la cuenta a tu primera campaña."],
    [!tiene.has(27448), 27448, "Antes de vender hay que tener a quién: cómo pensar un lead magnet que de verdad te traiga clientes."],
    [!tiene.has(28067), 28067, "Tu lista de email es lo único que es tuyo. Aquí, cómo escribirle para que te compre."],
  ];
  const r = reglas.find(([ok, id]) => ok && !tiene.has(id) && EN_VENTA[id]);
  if (!r) return null;
  const v = EN_VENTA[r[1]];
  return { id: r[1], nombre: v.nombre, porque: r[2], precio: euros(v.precio), precioDto: euros(Math.round(v.precio * (1 - DESCUENTO) * 100) / 100), esDI: r[1] === 29903 };
}

/** Miembro actual: pedido reciente en WooCommerce o etiqueta de plan en Kit (así se reconoce también el mensual, que paga en Skool). */
async function miembroActual(email: string, orders: Order[]): Promise<boolean> {
  if (esMiembro(orders)) return true;
  try {
    const sub = await findSubscriber(email);
    if (sub && (await subscriberTags(sub.id)).some((t) => KIT_TAGS.miembroDI.includes(t.id))) return true;
    if (!esGmail(email)) return false;
    // Gmail: puede estar en Kit con los puntos en otro sitio.
    const listas = await Promise.all(KIT_TAGS.miembroDI.map((id) => subscribersForTag(id)));
    return listas.flat().some((x) => mismoEmail(x.email_address, email));
  } catch (e) {
    console.error("wrapped kit", e);
    return false;
  }
}

export async function datosWrapped(email: string, now = new Date()): Promise<Wrapped | null> {
  const orders = (await ordersFor(email)).filter((o: Order) => PAGADO.has(o.status));
  if (!orders.length) return null;
  orders.sort((a, b) => a.date_created_gmt.localeCompare(b.date_created_gmt));
  const fecha = (o: Order) => new Date(o.date_created_gmt + "Z");

  // Cursos (sin renovaciones, sin productos de 0 € ni regalos), en orden de compra.
  const vistos = new Map<number, { nombre: string; tema: Tema; fecha: Date }>();
  let diDesde: Date | null = null;
  for (const o of orders) {
    for (const li of o.line_items) {
      if (li.product_id === DI_TRIMESTRAL || li.product_id === DI_ANUAL) diDesde = diDesde ?? fecha(o);
      if (esRenovacion(o)) continue;
      if (li.total !== undefined && Number(li.total) <= 0) continue;
      const p = info(li.product_id, li.name);
      if (p.fuera || !p.nombre || vistos.has(p.id)) continue;
      vistos.set(p.id, { nombre: p.nombre, tema: p.tema, fecha: fecha(o) });
    }
  }
  if (!vistos.size) return null;
  const lista = [...vistos.entries()];
  const primero = lista[0][1];
  const meses = Math.max(1, (now.getUTCFullYear() - primero.fecha.getUTCFullYear()) * 12 + now.getUTCMonth() - primero.fecha.getUTCMonth());

  // Hitos del año: compras de 2026 agrupadas por día (las 3 últimas).
  const porDia = new Map<string, { d: Date; nombres: string[] }>();
  for (const [, c] of lista) {
    if (c.fecha.getUTCFullYear() !== now.getUTCFullYear()) continue;
    const k = c.fecha.toISOString().slice(0, 10);
    const g = porDia.get(k) ?? { d: c.fecha, nombres: [] };
    g.nombres.push(c.nombre);
    porDia.set(k, g);
  }
  let dias = [...porDia.values()];
  let hitosTitulo = `Tu ${now.getUTCFullYear()}`;
  if (!dias.length) {
    // Sin compras este año: sus últimas compras.
    hitosTitulo = "Tu último paso";
    const ult = lista[lista.length - 1][1];
    dias = [{ d: ult.fecha, nombres: lista.filter(([, c]) => c.fecha.toISOString().slice(0, 10) === ult.fecha.toISOString().slice(0, 10)).map(([, c]) => c.nombre) }];
  }
  const y = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}` : xs[0]);
  const ultimos = dias.slice(-3);
  const hitos = ultimos.map((g) => ({ fecha: g.d.getUTCFullYear() === now.getUTCFullYear() ? fechaLarga(g.d) : mesAnio(g.d), texto: y(g.nombres) }));
  const doble = dias.find((g) => g.nombres.length >= 2);
  const nAnio = dias.reduce((s, g) => s + g.nombres.length, 0);
  const frase = hitosTitulo !== `Tu ${now.getUTCFullYear()}`
    ? "Y este año, a ponerlo en práctica."
    : doble
      ? `El ${fechaLarga(doble.d)} fuiste a por ${doble.nombres.length === 2 ? "dos" : doble.nombres.length} a la vez.`
      : nAnio >= 3
        ? `${nAnio} cursos este año. No has parado.`
        : nAnio === 2
          ? "Dos pasos este año. Y bien elegidos."
          : `En ${MESES[dias[0].d.getUTCMonth()]} diste tu paso del año.`;

  // Tema del año: lo que más ha comprado (con peso doble a 2026).
  const temas: Record<Tema, number> = { ia: 0, anuncios: 0, contenido: 0, ventas: 0 };
  for (const [, c] of lista) temas[c.tema] += c.fecha.getUTCFullYear() === now.getUTCFullYear() ? 2 : 1;
  const top = ORDEN_TEMA.filter((t) => temas[t] > 0).sort((a, b) => temas[b] - temas[a]);
  const clave = top.length >= 2 && temas[top[1]] >= temas[top[0]] / 3 ? [top[0], top[1]].sort((a, b) => ORDEN_TEMA.indexOf(a) - ORDEN_TEMA.indexOf(b)).join("+") : top[0];
  const tt = TEMA_TXT[clave] ?? TEMA_TXT[top[0]];
  const chips = lista.filter(([, c]) => clave.split("+").includes(c.tema)).slice(-3).map(([, c]) => c.nombre.replace(/^Curso (de )?/, ""));

  // Mismo criterio que las cifras de grupo: cursos comprados en 2025-2026.
  const n = lista.filter(([, c]) => c.fecha.getUTCFullYear() >= 2025).length;
  const umbral = Math.min(n, 6);
  const grupo = umbral >= 2 && GRUPO.alMenos[umbral]
    ? { n: GRUPO.alMenos[umbral], texto: `personas con ${umbral} cursos o más.`, pct: `${Math.max(1, Math.round((GRUPO.alMenos[umbral] / GRUPO.total) * 100))} %` }
    : null;

  const tiene = new Set(lista.map(([id]) => id));
  const miembro = await miembroActual(email, orders);
  const reco = recomendar(tiene, temas, miembro || !!diDesde);
  const cupon = miembro ? CUPON_MIEMBROS : CUPON;
  const imgs = await imagenes([...lista.map(([id]) => id), ...(reco ? [reco.id] : [])]);

  const nombre = (orders[orders.length - 1].billing.first_name || "").trim().split(/\s+/)[0] || "";
  return {
    nombre: nombre ? nombre[0].toUpperCase() + nombre.slice(1).toLowerCase() : "",
    llegada: mesAnio(primero.fecha),
    primerCurso: primero.nombre,
    meses,
    cursos: lista.map(([id, c]) => ({ id, nombre: c.nombre, img: imgs[id] ?? null })),
    hitos,
    hitosTitulo,
    frase,
    tema: { titulo: tt.titulo, chips, texto: tt.texto },
    di: diDesde ? { desde: diDesde.getUTCFullYear() === now.getUTCFullYear() ? MESES[diDesde.getUTCMonth()] : mesAnio(diDesde) } : null,
    grupo,
    reco: reco ? { ...reco, img: imgs[reco.id] ?? null } : null,
    miembro,
    cupon,
    urlCompra: `${URL_COMPRA}?cupon=${cupon}${reco ? `&quiero=${reco.id}` : ""}`,
    cerrado: now > NAVIDAD_HASTA,
  };
}

/** Solo para la vista previa de Emma: email de un cliente de WooCommerce por su ID. */
export async function emailCliente(id: number): Promise<string | null> {
  const base = process.env.WC_URL || "https://emmallensa.com";
  const auth = Buffer.from(`${process.env.WC_CONSUMER_KEY}:${process.env.WC_CONSUMER_SECRET}`).toString("base64");
  const r = await fetch(`${base}/wp-json/wc/v3/customers/${id}?_fields=email`, { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" });
  if (!r.ok) return null;
  const j = (await r.json()) as { email?: string };
  return j.email?.toLowerCase() || null;
}
