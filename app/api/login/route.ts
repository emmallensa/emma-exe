import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/access";
import { makeToken } from "@/lib/session";
import { sendLoginEmail } from "@/lib/mail";
import { underLimit } from "@/lib/store";
import { CATALOGO, ventaActiva } from "@/lib/config";

export async function POST(req: Request) {
  const { email: raw } = (await req.json().catch(() => ({}))) as { email?: string };
  const email = String(raw || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ titulo: "Ese email no me cuadra.", error: "Revísalo, que igual se ha colado una letra." }, { status: 400 });
  }
  try {
    return await enviar(req, email);
  } catch (e) {
    console.error("login", e);
    return NextResponse.json(
      {
        titulo: "Emma.exe se ha colgado un momento.",
        error: "Sí, como los ordenadores de antes. Prueba otra vez en un minuto.",
      },
      { status: 500 },
    );
  }
}

async function enviar(req: Request, email: string) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (!(await underLimit(`login:${email}`, 5, 3600)) || !(await underLimit(`loginip:${ip}`, 20, 3600))) {
    return NextResponse.json(
      { titulo: "Demasiados intentos.", error: "Dale un respiro a Emma.exe y prueba de nuevo en una hora." },
      { status: 429 },
    );
  }
  const acc = await checkAccess(email);
  if (!acc.ok) {
    if (acc.motivo === "cerrado") {
      return NextResponse.json(
        {
          titulo: "Emma.exe ya se ha apagado.",
          error: "Estuvo encendida hasta el 31 de enero para las compras de Black Friday y de Navidad.",
        },
        { status: 403 },
      );
    }
    if (acc.motivo === "sin-comprobar") {
      return NextResponse.json(
        {
          titulo: "No he podido comprobar tu compra.",
          error: "La tienda está tardando en contestar. Prueba otra vez en un par de minutos.",
        },
        { status: 503 },
      );
    }
    const venta = ventaActiva();
    return NextResponse.json(
      {
        titulo: "¿Seguro que compraste con este email?",
        error:
          "Emma.exe se enciende con las compras de Black Friday y de la oferta de Navidad, y no encuentro ninguna con este email. Prueba con el que usaste al pagar. Y si acabas de comprar, dale un par de minutos y vuelve a intentarlo.",
        link: venta
          ? { texto: venta.nombre === "Navidad" ? "Ver la oferta de Navidad" : "Ver lo que hay en Black Friday", url: venta.landing }
          : { texto: "Ver los cursos", url: CATALOGO },
      },
      { status: 404 },
    );
  }

  // El enlace va al email que ha escrito (en Gmail es el mismo buzón), pero la sesión queda con el de Kit,
  // para que las etiquetas del diagnóstico caigan en su ficha de siempre.
  const token = await makeToken(acc.email, "login", "30m");
  const origin = process.env.APP_URL || new URL(req.url).origin;
  await sendLoginEmail(email, `${origin}/entrar?t=${encodeURIComponent(token)}`);
  return NextResponse.json({ ok: true });
}
