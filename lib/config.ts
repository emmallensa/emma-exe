// Todo lo que Emma puede querer cambiar sin tocar la lógica está aquí.

export type Perfil = "ventas" | "marketing" | "mentalidad" | "productividad";

export const PERFILES: Record<
  Perfil,
  { titulo: string; tagId: number; video: string; causa: string; accion: string }
> = {
  ventas: {
    titulo: "Te ven, pero no te compran",
    tagId: 25677934,
    // Pega aquí el enlace de Vimeo del vídeo (p. ej. https://vimeo.com/123456789). Vacío = "Vídeo en camino".
    video: process.env.VIDEO_VENTAS || "https://vimeo.com/1247965839",
    causa:
      "No le falta audiencia. O la oferta no se entiende, o no hay un motivo para comprar ahora (una fecha, un cierre, una razón para decidir).",
    accion:
      "Pedir a la IA las 10 objeciones de su cliente y responder las 3 primeras en su página de venta.",
  },
  marketing: {
    titulo: "Lo que haces es bueno, pero lo ve muy poca gente",
    tagId: 25677935,
    video: process.env.VIDEO_MARKETING || "https://vimeo.com/1247965838",
    causa: "Publicar más no lo arregla. Le falta un sistema que convierta visitas en emails.",
    accion: "Pedir a la IA 10 ideas de regalo a partir de las 5 preguntas que más le hacen sus clientes.",
  },
  mentalidad: {
    titulo: "Por qué no consigues resultados",
    tagId: 25677936,
    video: process.env.VIDEO_MENTALIDAD || "https://vimeo.com/1247965840",
    causa:
      "No es falta de técnica ni de herramientas. Es perfeccionismo y miedo a molestar, disfrazados de «aún no está listo».",
    accion: "Escribir hoy, con la IA, ese email que lleva semanas posponiendo, y dejarlo programado.",
  },
  productividad: {
    titulo: "No llegas a todo",
    tagId: 25677937,
    video: process.env.VIDEO_PRODUCTIVIDAD || "https://vimeo.com/1247966696",
    causa: "Hace a mano lo que podría hacer la IA y no tiene la semana planificada.",
    accion: "Apuntar todo lo que hace en un día y preguntar a la IA qué podría hacer ella.",
  },
};

export const KIT_TAGS = {
  compraBF: Number(process.env.TAG_COMPRA_BF || 25677681), // "compra black friday 2026" (la pone Make)
  compraNavidad: Number(process.env.TAG_COMPRA_NAVIDAD || 26746805), // "compra navidad 2026" (la pone Make, secuencia 2995717)
  accesoManual: Number(process.env.TAG_ACCESO || 25677938), // "acceso emmaexe" (dar acceso a mano)
  diagnosticoHecho: Number(process.env.TAG_HECHO || 25677746), // "emmaexe diagnostico hecho" (regla de Kit: sale de la secuencia 2965167)
  // Miembros de Diffuze Inside (al darse de baja se les quita la etiqueta del plan): no se les recomienda la membresía.
  miembroDI: [19230784, 19230783, 20360631, 25038999], // trimestral, anual, mensual, anual skool
};

// Fechas en hora de España (CET, UTC+1 en estas fechas).
export const BF_DESDE = new Date("2026-11-26T00:00:00+01:00");
export const BF_HASTA = new Date("2026-11-30T23:59:59+01:00");
export const NAVIDAD_DESDE = new Date("2026-12-26T00:00:00+01:00");
export const NAVIDAD_HASTA = new Date("2026-12-30T23:59:59+01:00");
// Ventanas de compra que dan acceso a Emma.exe (Black Friday y oferta de Navidad del wrapped).
export const VENTANAS = [
  { desde: BF_DESDE, hasta: BF_HASTA, landing: "https://emmallensa.com/finalizar-bf-2026/", nombre: "Black Friday" },
  { desde: NAVIDAD_DESDE, hasta: NAVIDAD_HASTA, landing: "https://emmallensa.com/finalizar-navidad-2026/", nombre: "Navidad" },
];
export const enVentana = (t: number) => VENTANAS.some((v) => t >= v.desde.getTime() && t <= v.hasta.getTime());
/** La venta abierta ahora mismo (o null si no hay ninguna). */
export const ventaActiva = (now = new Date()) => VENTANAS.find((v) => now >= v.desde && now <= v.hasta) || null;
// Abierto hasta el 31 ene 2027 (una variable ABIERTO_HASTA en Vercel solo sirve para alargarlo, no para acortarlo).
const ABIERTO_MIN = Date.parse("2027-01-31T23:59:59+01:00");
export const ABIERTO_HASTA = new Date(Math.max(ABIERTO_MIN, Date.parse(process.env.ABIERTO_HASTA || "") || 0));

export const LIMITES = {
  mensajesPorDiagnostico: 20,
  diagnosticos: 2, // el primero + rehacerlo una vez
  mensajesPorDia: 60,
};

export const LANDING_BF = "https://emmallensa.com/finalizar-bf-2026/";
export const CATALOGO = "https://emmallensa.com/academia-marketing-digital/";
export const DIFFUZE_INSIDE = "https://emmallensa.com/diffuze-inside/";
// Productos de WooCommerce de la membresía (trimestral y anual).
export const DI_TRIMESTRAL = 29903;
export const DI_ANUAL = 29907;

export const bfActivo = (now = new Date()) => !!ventaActiva(now);
/** Landing de la venta abierta ahora, o la del BF si no hay ninguna. */
export const landingActiva = (now = new Date()) => ventaActiva(now)?.landing || LANDING_BF;
