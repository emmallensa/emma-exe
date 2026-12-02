import type { Metadata } from "next";
import { readToken, currentEmail, isAdmin } from "@/lib/session";
import { datosWrapped, emailCliente } from "@/lib/wrapped";
import Historias from "./historias";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tu 2026 en la academia · Academia Diffuze", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ t: string }>; searchParams: Promise<{ email?: string; cliente?: string }> }) {
  const { t } = await params;
  const sp = await searchParams;
  let email = await readToken(decodeURIComponent(t), "wrapped");
  // Vista previa para Emma: /w/prueba?email=... con la sesión de admin de Emma.exe.
  if (!email && t === "prueba" && (sp.email || sp.cliente)) {
    const yo = await currentEmail();
    if (yo && isAdmin(yo)) email = sp.email ? sp.email.trim().toLowerCase() : await emailCliente(Number(sp.cliente));
  }
  let datos = null;
  let fallo = false;
  if (email) {
    try {
      datos = await datosWrapped(email);
    } catch (e) {
      console.error("wrapped", e);
      fallo = true;
    }
  }
  if (!datos) {
    return (
      <main className="wr-vacio">
        <p className="wr-lbl">Academia Diffuze · Wrapped 2026</p>
        <h1>{fallo ? "La tienda está tardando en contestar." : "Este enlace no me cuadra."}</h1>
        <p>
          {fallo
            ? "Vuelve a abrirlo en un par de minutos."
            : "Ábrelo desde el email que te he mandado, tal cual. Si no lo encuentras, mira mi resumen del año, que es para todos."}
        </p>
        <a href="https://emmallensa.com/finalizar-navidad-2026/">Ver mi 2026 en la academia</a>
      </main>
    );
  }
  return <Historias d={datos} />;
}
