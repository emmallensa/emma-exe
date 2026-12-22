"use client";

import { useEffect, useRef, useState } from "react";
import type { Wrapped } from "@/lib/wrapped";

const DUR = 6500;
const END = Date.parse("2026-12-30T23:59:00+01:00");

type Carta = { bg: string; fg: string; el: React.ReactNode };

function cuentaAtras(now: number) {
  const left = Math.max(0, END - now);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${Math.floor(left / 864e5)}d ${p(Math.floor(left / 36e5) % 24)}h ${p(Math.floor(left / 6e4) % 60)}m`;
}

export default function Historias({ d }: { d: Wrapped }) {
  const [i, setI] = useState(0);
  const [t0, setT0] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [pausa, setPausa] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const pausaDesde = useRef(0);

  const cartas: Carta[] = [];
  cartas.push({
    bg: "#0A0A0A",
    fg: "#fff",
    el: (
      <>
        <div className="sp" />
        <p className="big" style={{ fontSize: "clamp(48px,15vw,68px)" }}>{d.nombre ? `${d.nombre},` : "Hola,"}</p>
        <p className="t" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.2 }}>este es tu 2026 en la academia.</p>
        <p className="sm">Lo que has hecho conmigo, en tarjetas. Y al final, un regalo.</p>
        <div className="sp" />
        <p className="lbl" style={{ opacity: 0.7 }}>Toca para seguir →</p>
      </>
    ),
  });
  cartas.push({
    bg: "#E91E8C",
    fg: "#fff",
    el: (
      <>
        <p className="lbl">Desde cuándo</p>
        <div className="sp" />
        <p className="t" style={{ fontSize: 24, fontWeight: 700 }}>Llegaste en</p>
        <p className="big pop" style={{ fontSize: "clamp(44px,14vw,64px)" }}>{d.llegada}</p>
        <p className="t">
          Con {d.primerCurso}.{" "}
          {d.meses >= 2 ? (
            <>
              Desde entonces, <strong>{d.meses} meses</strong> aprendiendo conmigo.
            </>
          ) : (
            "Y acabas de empezar."
          )}
        </p>
        <div className="sp" style={{ flex: 1.4 }} />
      </>
    ),
  });
  cartas.push({
    bg: "#ffffff",
    fg: "#0A0A0A",
    el: (
      <>
        <p className="lbl" style={{ color: "#9B27AF" }}>Tu biblioteca</p>
        <div className="sp" />
        <p className="big pop" style={{ fontSize: d.cursos.length > 9 ? 120 : 150 }}>{d.cursos.length}</p>
        <p className="t" style={{ fontSize: 24, fontWeight: 800, marginTop: -6 }}>{d.cursos.length === 1 ? "curso en tu cuenta" : "cursos en tu cuenta"}</p>
        <div className={`covs ${d.cursos.length > 6 ? "covs4" : ""}`}>
          {d.cursos.slice(0, 12).map((c) => (
            <div key={c.id}>
              <div className="cov">{c.img ? <img src={c.img} alt="" loading="lazy" /> : <span>{c.nombre}</span>}</div>
              <p className="covn">{c.nombre}</p>
            </div>
          ))}
        </div>
        {d.cursos.length > 12 && <p className="sm">Y {d.cursos.length - 12} más.</p>}
        <div className="sp" style={{ flex: 1.3 }} />
      </>
    ),
  });
  cartas.push({
    bg: "#9B27AF",
    fg: "#fff",
    el: (
      <>
        <p className="lbl">{d.hitosTitulo}</p>
        <div className="sp" />
        <div className="hitos">
          {d.hitos.map((h) => (
            <div key={h.fecha + h.texto}>
              <p className="lbl" style={{ opacity: 0.8 }}>{h.fecha}</p>
              <p className="t" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.2, marginTop: 4 }}>{h.texto}</p>
            </div>
          ))}
        </div>
        <div className="sp" style={{ flex: 0.6 }} />
        <p className="big" style={{ fontSize: 38, lineHeight: 1.02 }}>{d.frase}</p>
        <div className="sp" />
      </>
    ),
  });
  cartas.push({
    bg: "#FFD166",
    fg: "#0A0A0A",
    el: (
      <>
        <p className="lbl">Tu tema del año</p>
        <div className="sp" />
        <p className="big pop" style={{ fontSize: "clamp(46px,15vw,64px)" }}>{d.tema.titulo}</p>
        <div className="chips">
          {d.tema.chips.map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
        <p className="t" style={{ marginTop: 6 }}>{d.tema.texto}</p>
        <div className="sp" style={{ flex: 1.2 }} />
      </>
    ),
  });
  if (d.di) {
    cartas.push({
      bg: "#0A0A0A",
      fg: "#fff",
      el: (
        <>
          <p className="lbl" style={{ color: "#E91E8C" }}>Diffuze Inside</p>
          <div className="sp" />
          <p className="t" style={{ fontSize: 24, fontWeight: 700 }}>Dentro desde {d.di.desde}.</p>
          <p className="big pop" style={{ fontSize: 120, color: "#E91E8C" }}>80+</p>
          <p className="t" style={{ fontSize: 22, fontWeight: 800 }}>lecciones a tu alcance.</p>
          <p className="t" style={{ color: "#d6d6d6" }}>
            Lo último: el apartado de Estrategia, el skill que escribe tus posts y los sube a tu web y el curso de vídeo con IA.
          </p>
          <div className="sp" style={{ flex: 1.2 }} />
        </>
      ),
    });
  }
  if (d.grupo) {
    cartas.push({
      bg: "#E91E8C",
      fg: "#fff",
      el: (
        <>
          <p className="lbl">Tú y el resto</p>
          <div className="sp" />
          <p className="t" style={{ fontSize: 24, fontWeight: 700 }}>Estás entre las</p>
          <p className="big pop" style={{ fontSize: 150 }}>{d.grupo.n}</p>
          <p className="t" style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.2 }}>{d.grupo.texto}</p>
          <p className="sm" style={{ marginTop: 8 }}>De las 1.384 personas que compraron algo en 2025 o 2026. El {d.grupo.pct}.</p>
          <div className="sp" style={{ flex: 1.2 }} />
        </>
      ),
    });
  }
  if (d.reco && !d.cerrado) {
    cartas.push({
      bg: "#ffffff",
      fg: "#0A0A0A",
      el: (
        <>
          <p className="lbl" style={{ color: "#9B27AF" }}>Lo que haría yo en tu lugar</p>
          <div className="sp" />
          {d.reco.img && (
            <div className="cov reco">
              <img src={d.reco.img} alt="" />
            </div>
          )}
          <p className="big" style={{ fontSize: 34, lineHeight: 1.02, marginTop: 4 }}>{d.reco.nombre}</p>
          <p className="t" style={{ fontSize: 17 }}>{d.reco.porque}</p>
          <p style={{ margin: 0, fontSize: 18 }}>
            <span style={{ textDecoration: "line-through", opacity: 0.55 }}>{d.reco.precio}</span>{" "}
            <strong style={{ fontSize: 24, color: "#E91E8C" }}>{d.reco.precioDto}</strong>{" "}
            <span className="sm">{d.reco.esDI ? "la primera cuota, con tu descuento" : "con tu descuento"}</span>
          </p>
          <div className="sp" style={{ flex: 1.3 }} />
        </>
      ),
    });
  }
  cartas.push({
    bg: "#0A0A0A",
    fg: "#fff",
    el: d.cerrado ? (
      <>
        <p className="lbl" style={{ color: "#FFD166" }}>Gracias por este año</p>
        <div className="sp" />
        <p className="big" style={{ fontSize: 48, lineHeight: 1 }}>Nos vemos en 2027.</p>
        <p className="t">La oferta de Navidad ya ha terminado, pero tu biblioteca sigue ahí, esperándote.</p>
        <a className="cta" href="https://academia.emmallensa.com" style={{ background: "#E91E8C", color: "#fff" }}>
          Ir a mis cursos
        </a>
        <div className="sp" style={{ flex: 1.2 }} />
      </>
    ) : (
      <>
        <p className="lbl" style={{ color: "#FFD166" }}>Tu regalo de Navidad</p>
        <div className="sp" style={{ flex: 0.6 }} />
        <p className="big pop" style={{ fontSize: 120, color: "#E91E8C" }}>15 %</p>
        <p className="t" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>
          {d.miembro ? "en el curso suelto que quieras." : "en lo que quieras de la academia."} Y Emma.exe de regalo con tu compra.
        </p>
        <button
          type="button"
          className="code"
          onClick={() => {
            navigator.clipboard?.writeText(d.cupon).then(() => setCopiado(true), () => {});
          }}
        >
          <span>
            <span className="lbl" style={{ opacity: 0.7, fontSize: 11 }}>Tu código</span>
            <span className="codev">{d.cupon}</span>
          </span>
          <span className="sm" style={{ textAlign: "right", fontSize: 12 }}>{copiado ? "Copiado" : "Ya va aplicado\nen el botón"}</span>
        </button>
        <a className="cta" href={d.urlCompra} style={{ background: "#E91E8C", color: "#fff" }}>
          Comprar con mi 15 % ya aplicado
        </a>
        <p className="sm" style={{ textAlign: "center", fontWeight: 700 }}>No tienes que copiar ni escribir nada: al pulsar, el descuento ya está puesto en el pago.</p>
        <p className="sm" style={{ textAlign: "center" }}>
          Hasta el 30 de diciembre a las 23:59 · quedan <span className="mono">{cuentaAtras(now)}</span>
        </p>
        <p className="sm" style={{ textAlign: "center", fontSize: 12, opacity: 0.65 }}>{d.miembro ? "Solo funciona con tu email. Vale para los cursos sueltos, no para tu cuota de Diffuze Inside." : "Solo funciona con tu email. En Diffuze Inside, el descuento es en la primera cuota."}</p>
        <div className="sp" style={{ flex: 1 }} />
      </>
    ),
  });

  const total = cartas.length;
  const ultima = i === total - 1;

  useEffect(() => {
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (!pausa && !ultima && n - t0 > DUR) {
        setI((x) => Math.min(total - 1, x + 1));
        setT0(n);
      }
    }, 100);
    return () => clearInterval(id);
  }, [pausa, ultima, t0, total]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") ir(i + 1);
      if (e.key === "ArrowLeft") ir(i - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  function ir(n: number) {
    setI(Math.max(0, Math.min(total - 1, n)));
    setT0(Date.now());
  }
  const p = pausa ? Math.min(1, (pausaDesde.current - t0) / DUR) : Math.min(1, (now - t0) / DUR);
  const c = cartas[i];

  return (
    <div className="wr" style={{ background: c.bg, color: c.fg }}>
      <style>{CSS}</style>
      <div className="bars">
        {cartas.map((_, k) => (
          <div key={k} className="bar">
            <div style={{ background: c.fg, width: `${k < i ? 100 : k === i ? (ultima ? 100 : Math.round(p * 100)) : 0}%` }} />
          </div>
        ))}
      </div>
      <p className="lbl brand">Academia Diffuze · Wrapped 2026</p>
      <button
        type="button"
        className="tap"
        style={{ left: 0, width: "32%" }}
        aria-label="Anterior"
        onClick={() => ir(i - 1)}
        onPointerDown={() => {
          pausaDesde.current = Date.now();
          setPausa(true);
        }}
        onPointerUp={() => {
          setT0((x) => x + (Date.now() - pausaDesde.current));
          setPausa(false);
        }}
      />
      <button
        type="button"
        className="tap"
        style={{ right: 0, width: "68%" }}
        aria-label="Siguiente"
        onClick={() => ir(i + 1)}
        onPointerDown={() => {
          pausaDesde.current = Date.now();
          setPausa(true);
        }}
        onPointerUp={() => {
          setT0((x) => x + (Date.now() - pausaDesde.current));
          setPausa(false);
        }}
      />
      <div className="card" key={i} style={{ color: c.fg }}>
        {c.el}
      </div>
    </div>
  );
}

const CSS = `
html,body{background:#0A0A0A}
.wr{position:fixed;inset:0;max-width:480px;margin:0 auto;overflow:hidden;font-family:'DM Sans',system-ui,sans-serif;user-select:none;-webkit-user-select:none;transition:background .4s;z-index:10}
.wr .lbl{margin:0;font-family:ui-monospace,'SFMono-Regular',Menlo,monospace;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.wr .brand{position:absolute;top:28px;left:24px;z-index:2;opacity:.55;font-size:10px}
.wr .bars{position:absolute;top:14px;left:14px;right:14px;z-index:5;display:flex;gap:4px}
.wr .bar{flex:1;height:3px;border-radius:3px;background:rgba(127,127,127,.35);overflow:hidden}
.wr .bar>div{height:100%}
.wr .card{position:absolute;inset:0;padding:60px 24px calc(28px + env(safe-area-inset-bottom,0px));box-sizing:border-box;display:flex;flex-direction:column;gap:14px;overflow:hidden}
.wr .sp{flex:1}
.wr .big{margin:0;font-weight:900;letter-spacing:-0.04em;line-height:.9}
.wr .t{margin:0;font-size:19px;line-height:1.45}
.wr .sm{margin:0;font-size:14px;line-height:1.45;opacity:.85;white-space:pre-line}
.wr .mono{font-family:ui-monospace,Menlo,monospace}
@keyframes wrrise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
.wr .card>*{animation:wrrise .55s cubic-bezier(.2,.8,.2,1) both}
.wr .card>*:nth-child(2){animation-delay:.08s}.wr .card>*:nth-child(3){animation-delay:.16s}.wr .card>*:nth-child(4){animation-delay:.24s}.wr .card>*:nth-child(5){animation-delay:.32s}.wr .card>*:nth-child(6){animation-delay:.4s}.wr .card>*:nth-child(7){animation-delay:.48s}
@keyframes wrpop{0%{opacity:0;transform:scale(.6)}70%{transform:scale(1.05)}100%{opacity:1;transform:none}}
.wr .pop{animation:wrpop .7s .15s cubic-bezier(.2,.8,.2,1) both!important}
.wr .tap{position:absolute;top:0;bottom:0;z-index:3;background:transparent;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.wr .covs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px}
.wr .covs4{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.wr .cov{aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#f3f3f1;display:flex;align-items:center;justify-content:center}
.wr .cov img{width:100%;height:100%;object-fit:contain;display:block}
.wr .cov span{font-size:11px;font-weight:700;padding:6px;text-align:center;color:#0A0A0A}
.wr .cov.reco{aspect-ratio:16/9;background:#04040e}
.wr .covn{margin:6px 0 0;font-size:12px;line-height:1.25;font-weight:700}
.wr .covs4 .covn{font-size:10px}
.wr .hitos{display:flex;flex-direction:column;gap:18px;border-left:3px solid rgba(255,255,255,.5);padding-left:18px}
.wr .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.wr .chip{display:inline-block;padding:8px 14px;border-radius:999px;font-weight:700;font-size:15px;background:#0A0A0A;color:#FFD166}
.wr .code{position:relative;z-index:4;width:100%;border:2px dashed rgba(255,255,255,.5);border-radius:14px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.wr .code>span:first-child{display:flex;flex-direction:column;gap:4px}
.wr .codev{font-family:ui-monospace,Menlo,monospace;font-size:22px;font-weight:600;letter-spacing:.04em}
.wr .cta{position:relative;z-index:4;display:block;text-align:center;text-decoration:none;font-weight:800;font-size:18px;padding:16px;border-radius:14px}
@media (prefers-reduced-motion:reduce){.wr .card>*,.wr .pop{animation:none!important}}
.wr-vacio{max-width:520px;margin:0 auto;padding:64px 24px;font-family:'DM Sans',system-ui,sans-serif;color:#fff}
`;
