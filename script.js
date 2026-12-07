/* ==========================================================
   DAB · script.js
   - Todo el contenido es visible por defecto; JS solo lo mejora.
   - El estado oculto solo existe con la clase "js" (ver styles.css).
   ========================================================== */
"use strict";

/* ---- ÚNICA constante del número de WhatsApp (formato internacional sin +) ---- */
const WA_NUMERO = "524442925872";

window.__dab = true;

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const RM = root.classList.contains("rm");
const lerp = (a, b, t) => a + (b - a) * t;

/* =================== WhatsApp =================== */
function waURL(msg) {
  return "https://wa.me/" + WA_NUMERO + "?text=" + encodeURIComponent(msg);
}
function iniciarWhatsApp() {
  const botones = $$("[data-wa]");
  if (!WA_NUMERO) {
    botones.forEach((b) => b.classList.add("wa-oculto"));
    const f = $("#btnEnviar");
    if (f) f.classList.add("wa-oculto");
    return;
  }
  botones.forEach((b) => {
    b.setAttribute("href", waURL(b.dataset.wa));
    b.setAttribute("target", "_blank");
    b.setAttribute("rel", "noopener");
  });
  const fl = $("#waFlot");
  if (fl) setTimeout(() => fl.classList.add("etq"), 3000);
}

/* =================== Cargador =================== */
let cargadorTerminado = false;
function terminarCargador() {
  if (cargadorTerminado) return;
  cargadorTerminado = true;
  const c = $("#cargador");
  if (c) {
    c.classList.add("sale");
    setTimeout(() => { c.classList.add("fuera"); }, 650);
    setTimeout(() => { c.remove(); }, 900);
  }
  root.classList.add("ent-ok");
  iniciarRotor();
}
function iniciarCargador() {
  const num = $("#cargNum");
  const dur = RM ? 300 : 1600;
  if (window.anime && num && !RM) {
    const o = { v: 0 };
    window.anime({
      targets: o, v: 100, duration: dur, easing: "easeInOutQuad", round: 1,
      update: () => { num.textContent = String(Math.round(o.v)).padStart(3, "0"); },
      complete: () => setTimeout(terminarCargador, 120)
    });
  } else {
    const t0 = performance.now();
    (function paso(t) {
      const p = clamp((t - t0) / dur);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (p < 1) requestAnimationFrame(paso); else setTimeout(terminarCargador, 120);
    })(t0);
  }
  /* Respaldo: nunca más de 2.4 s */
  setTimeout(terminarCargador, RM ? 700 : 2300);
}

/* =================== Cabecera, menú, progreso =================== */
function iniciarCabecera() {
  const cab = $("#cabecera"), burger = $("#burger"), menu = $("#menuMovil");
  let ultimo = 0;
  const evaluar = () => {
    const y = window.scrollY;
    cab.classList.toggle("solida", y > 40);
    if (!document.body.classList.contains("menu-abierto")) {
      cab.classList.toggle("fuera", y > ultimo && y > 220);
    }
    ultimo = y;
  };
  window.addEventListener("scroll", evaluar, { passive: true });
  evaluar();
  function cerrar() {
    document.body.classList.remove("menu-abierto");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú");
    menu.classList.remove("abierto");
    setTimeout(() => { if (!menu.classList.contains("abierto")) menu.hidden = true; }, 600);
  }
  burger.addEventListener("click", () => {
    const abrir = burger.getAttribute("aria-expanded") !== "true";
    if (abrir) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add("abierto"));
      document.body.classList.add("menu-abierto");
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Cerrar menú");
    } else cerrar();
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", cerrar));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
}

/* =================== Cursor anillo y botones magnéticos =================== */
function iniciarCursor() {
  if (RM || !window.matchMedia("(pointer:fine)").matches) return;
  const cur = $("#cursor");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  window.addEventListener("pointermove", (e) => {
    x = e.clientX; y = e.clientY; cur.classList.add("on");
    const grande = e.target.closest && e.target.closest("a,button,.pilar,.salud-card,.telefono");
    cur.classList.toggle("grande", !!grande);
  }, { passive: true });
  document.addEventListener("mouseleave", () => cur.classList.remove("on"));
  (function bucle() {
    cx = lerp(cx, x, .2); cy = lerp(cy, y, .2);
    cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
    requestAnimationFrame(bucle);
  })();
  $$("[data-magnet]").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width * 16;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height * 16;
      b.style.transform = "translate(" + clamp(dx, -8, 8) + "px," + clamp(dy, -8, 8) + "px)";
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}

/* =================== Revelado con respaldos =================== */
function iniciarRevelado() {
  const els = $$(".rv, [data-pilar], .sellos");
  const revelar = (el) => {
    if (el.classList.contains("sellos")) { el.classList.add("on"); return; }
    el.classList.add("in");
  };
  const ya = (el) => el.classList.contains("in") || el.classList.contains("on");
  if (RM) { els.forEach(revelar); return; }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: .15 });
    els.forEach((el) => io.observe(el));
  }
  /* Respaldo por geometría */
  let pend = false;
  const geo = () => {
    pend = false;
    const h = innerHeight;
    els.forEach((el) => {
      if (ya(el)) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * .95 && r.bottom > 0) revelar(el);
    });
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(geo); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  setTimeout(geo, 2000);
  setTimeout(geo, 3500);
  geo();
}

/* =================== Estado abierto / horarios =================== */
function iniciarHorario() {
  let dia = 1, hora = 12, min = 0;
  try {
    const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    const g = (t) => (partes.find((p) => p.type === t) || {}).value;
    dia = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g("weekday")];
    hora = parseInt(g("hour"), 10) % 24; min = parseInt(g("minute"), 10);
  } catch (e) { const d = new Date(); dia = d.getDay(); hora = d.getHours(); min = d.getMinutes(); }
  const t = $("#textoEstado"), p = $("#puntoEstado");
  const abre = 9, cierra = dia === 6 ? 16 : 18, etCierre = dia === 6 ? "4:00 pm" : "6:00 pm";
  const dec = hora + min / 60;
  let txt, abierto = false;
  if (dia === 0) txt = "Domingo · escríbenos por WhatsApp";
  else if (dec >= abre && dec < cierra) { txt = "Abierto ahora · cierra " + etCierre; abierto = true; }
  else if (dec < abre) txt = "Cerrado · abrimos hoy 9:00 am";
  else if (dia === 6) txt = "Cerrado por hoy · escríbenos por WhatsApp";
  else txt = "Cerrado · abrimos mañana 9:00 am";
  if (t) t.textContent = txt;
  if (p) p.classList.toggle("cerrado", !abierto);
  $$(".horarios tr").forEach((tr) => {
    if (tr.dataset.dias.split(",").includes(String(dia))) tr.classList.add("hoy");
  });
}

/* =================== Palabra rotatoria del H1 =================== */
let rotorIniciado = false;
function iniciarRotor() {
  if (rotorIniciado || RM) return;
  rotorIniciado = true;
  const lista = $("#rotorLista");
  if (!lista) return;
  const n = lista.children.length;
  let i = 0;
  setInterval(() => {
    i++;
    lista.style.transition = "transform .7s cubic-bezier(.22,.8,.2,1)";
    lista.style.setProperty("--w", i);
    if (i === n) {
      /* regresar al primero sin salto visible: la lista se duplica lógicamente */
      setTimeout(() => {
        lista.style.transition = "none";
        i = 0;
        lista.style.setProperty("--w", 0);
      }, 720);
    }
  }, 2400);
  /* Clon del primero al final para el bucle continuo */
  const clon = lista.children[0].cloneNode(true);
  clon.setAttribute("aria-hidden", "true");
  lista.appendChild(clon);
}

/* =================== Tarjeta 3D del hero (mouse / giroscopio) =================== */
function iniciarTilt() {
  if (RM) return;
  const t = $("#tarjetaTilt"), vis = $(".hero-vis");
  if (!t) return;
  const poner = (nx, ny) => {
    t.style.setProperty("--tx", (nx * 8).toFixed(2) + "deg");
    t.style.setProperty("--ty", (-ny * 8).toFixed(2) + "deg");
  };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    poner((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2);
  }, { passive: true });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    poner(clamp(e.gamma / 30, -1, 1), clamp((e.beta - 45) / 30, -1, 1));
  }, { passive: true });
  /* Estante Nupec */
  const est = $("#estanteIn");
  if (est && window.matchMedia("(pointer:fine)").matches) {
    est.addEventListener("pointermove", (e) => {
      const r = est.getBoundingClientRect();
      est.style.setProperty("--ex", (((e.clientX - r.left) / r.width - .5) * 8).toFixed(2) + "deg");
      est.style.setProperty("--ey", (-((e.clientY - r.top) / r.height - .5) * 8).toFixed(2) + "deg");
    });
    est.addEventListener("pointerleave", () => { est.style.setProperty("--ex", "0deg"); est.style.setProperty("--ey", "0deg"); });
  }
}

/* =================== Partículas (croquetas) =================== */
function iniciarParticulas() {
  const c = $("#particulas");
  if (!c || RM) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  let w = 0, h = 0, visible = true, mx = 0, my = 0, raf = 0, t = 0;
  const colores = ["251,4,4", "255,255,255", "255,198,41"];
  let ps = [];
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function crear() {
    const n = innerWidth < 700 ? 35 : 70;
    ps = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 2 + Math.random() * 4, vx: .12 + Math.random() * .3, vy: -(.1 + Math.random() * .35),
      ph: Math.random() * 6.28, amp: 10 + Math.random() * 24,
      col: colores[(Math.random() * 3) | 0], a: .25 + Math.random() * .35,
      cap: Math.random() > .5, rot: Math.random() * 3.14, d: .3 + Math.random() * .9
    }));
  }
  function dibujar() {
    t += .01;
    ctx.clearRect(0, 0, w, h);
    ps.forEach((p) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
      const x = p.x + Math.sin(t * 2 + p.ph) * p.amp + mx * 30 * p.d;
      const y = p.y + Math.cos(t * 1.4 + p.ph) * p.amp * .5 + my * 30 * p.d;
      ctx.fillStyle = "rgba(" + p.col + "," + p.a + ")";
      ctx.beginPath();
      if (p.cap) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + t);
        ctx.roundRect ? ctx.roundRect(-p.r * 1.6, -p.r * .7, p.r * 3.2, p.r * 1.4, p.r * .7) : ctx.rect(-p.r * 1.6, -p.r * .7, p.r * 3.2, p.r * 1.4);
        ctx.fill(); ctx.restore();
      } else { ctx.arc(x, y, p.r, 0, 6.283); ctx.fill(); }
    });
    raf = requestAnimationFrame(dibujar);
  }
  medir(); crear();
  window.addEventListener("resize", () => { medir(); crear(); });
  window.addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5);
  }, { passive: true });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => {
      const v = es[0].isIntersecting;
      if (v && !visible) raf = requestAnimationFrame(dibujar);
      if (!v) cancelAnimationFrame(raf);
      visible = v;
    }).observe(c);
  }
  raf = requestAnimationFrame(dibujar);
}

/* =================== Motor de scroll (--p) =================== */
function iniciarScroll() {
  const barra = $("#barra");
  const manif = $("[data-manif]");
  const palabras = [];
  /* Convierte el texto del manifiesto en palabras individuales */
  if (manif && !RM) {
    const rojas = ["balanceado", "accesorios", "veterinario"];
    const nodos = Array.from(manif.childNodes);
    manif.textContent = "";
    nodos.forEach((n) => {
      const esEm = n.nodeType === 1;
      const texto = n.textContent;
      texto.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { manif.appendChild(document.createTextNode(" ")); return; }
        const s = document.createElement("span");
        s.className = "w" + (esEm || rojas.includes(tok.replace(/[.,:]/g, "").toLowerCase()) ? " r" : "");
        s.textContent = tok;
        manif.appendChild(s);
        palabras.push(s);
      });
    });
  }

  const manifW = $(".manif"), manifEmb = $("#manifEmblema"), sellos = $("#sellos");
  const pilares = $$("[data-pilar]");
  const esp = $(".especies"), carril = $("#espCarril"), paneles = $$("[data-panel]");
  const domi = $("#domicilio"), promo = $("#promo"), rutaPath = $("#rutaPath"), rutaMarca = $("#rutaMarca"), pasos = $$(".paso");
  const calm = $("#calm");
  const saludCards = $$("[data-salud]");
  const casasMarco = $("#casasMarco");
  const comuImg = $("#comuImg"), comuBox = $(".comu-portada");
  const pie = $("#pieDab");
  const mqs = $$(".mq-pista");
  let rutaLen = rutaPath ? rutaPath.getTotalLength() : 0;
  if (rutaPath) { rutaPath.style.strokeDasharray = rutaLen; rutaPath.style.strokeDashoffset = rutaLen; }

  const pinP = (wrap) => {
    const r = wrap.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 1 ? clamp(-r.top / total) : 1;
  };
  const esPin = (wrap) => {
    const p = $(".pin", wrap);
    return p && getComputedStyle(p).position === "sticky";
  };
  const cruce = (el) => {
    const r = el.getBoundingClientRect();
    return clamp((innerHeight - r.top) / (innerHeight + r.height));
  };
  const progresoSeccion = (wrap) => (esPin(wrap) ? pinP(wrap) : cruce(wrap));

  let ultimoY = window.scrollY, vel = 0;
  function actualizar() {
    const y = window.scrollY;
    vel = lerp(vel, y - ultimoY, .2); ultimoY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (barra) barra.style.setProperty("--sp", max > 0 ? clamp(y / max) : 0);

    /* Marquesina: se acelera con la velocidad de scroll */
    const rate = 1 + Math.min(Math.abs(vel) * .35, 6);
    mqs.forEach((m) => {
      const an = m.getAnimations && m.getAnimations()[0];
      if (an) an.playbackRate = rate;
    });

    /* S2 Manifiesto */
    if (manifW) {
      const p = progresoSeccion(manifW);
      manifW.style.setProperty("--p", p.toFixed(4));
      const n = palabras.length;
      palabras.forEach((w, i) => w.classList.toggle("on", i / n < p * 1.18));
      if (sellos) sellos.classList.toggle("on", p > .78);
    }

    /* S3 Pilares apilados */
    pilares.forEach((card, i) => {
      const sig = pilares[i + 1];
      let p = 0;
      if (sig) {
        const top = sig.getBoundingClientRect().top;
        const inicio = innerHeight, fin = parseFloat(getComputedStyle(sig).top) || 90;
        p = clamp((inicio - top) / Math.max(1, (inicio - fin)));
      }
      card.style.setProperty("--p", p.toFixed(3));
    });

    /* S4 Especies (carril horizontal pinned) */
    if (esp && carril) {
      const pinned = esPin(esp) && innerWidth >= 900;
      if (pinned) {
        const p = pinP(esp);
        const recorrido = Math.max(0, carril.scrollWidth - innerWidth);
        carril.style.setProperty("--tx", (-recorrido * p).toFixed(1) + "px");
        esp.style.setProperty("--p", p.toFixed(4));
        paneles.forEach((pn) => {
          const r = pn.getBoundingClientRect();
          const centro = r.left + r.width / 2;
          const f = clamp(1 - Math.abs(centro - innerWidth * .5) / (innerWidth * .38));
          pn.style.setProperty("--f", f.toFixed(3));
        });
      } else {
        carril.style.removeProperty("--tx");
        esp.style.setProperty("--p", cruce(esp).toFixed(3));
        paneles.forEach((pn) => {
          const r = pn.getBoundingClientRect();
          const f = clamp(1 - Math.abs((r.left + r.width / 2) - innerWidth / 2) / (innerWidth * .6));
          pn.style.setProperty("--f", (f > .35 ? 1 : f / .35).toFixed(3));
        });
      }
    }

    /* S6 A domicilio */
    if (domi) {
      const p = progresoSeccion(domi);
      domi.style.setProperty("--p", p.toFixed(4));
      if (rutaPath) {
        const q = clamp(p / .9);
        rutaPath.style.strokeDashoffset = rutaLen * (1 - q);
        const pt = rutaPath.getPointAtLength(rutaLen * q);
        rutaMarca.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
      }
      pasos.forEach((el, i) => el.classList.toggle("on", p >= [.2, .5, .8][i] - .15));
      if (promo) {
        const r = domi.getBoundingClientRect();
        promo.style.setProperty("--py", ((.5 - cruce(domi)) * 60).toFixed(1) + "px");
      }
    }

    /* S7 Calm */
    if (calm) calm.style.setProperty("--p", pinP(calm).toFixed(4));

    /* S8 Salud */
    saludCards.forEach((c) => {
      const r = c.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight * .6));
      c.style.setProperty("--cp", p.toFixed(3));
    });

    /* S9 Casas: zoom suave */
    if (casasMarco) casasMarco.style.setProperty("--zp", clamp(cruce(casasMarco) / .55).toFixed(3));

    /* S11 parallax portada */
    if (comuBox && comuImg) comuImg.style.setProperty("--py", ((.5 - cruce(comuBox)) * 50).toFixed(1) + "px");

    /* S14 Pie: DAB se rellena */
    if (pie) {
      const r = pie.getBoundingClientRect();
      pie.style.setProperty("--fp", clamp((innerHeight - r.top) / (innerHeight * .75)).toFixed(3));
    }
  }

  if (RM) return;
  let pend = false;
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; actualizar(); }); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  /* Decaimiento de la velocidad cuando no hay scroll */
  setInterval(() => { if (Math.abs(vel) > .05) pedir(); }, 100);
  actualizar();
}

/* =================== Nupec: pestañas =================== */
function iniciarNupec() {
  const pills = $$(".pill"), est = $("#estanteIn"), dim = $("#estanteDim"), nota = $("#notaEtapa");
  if (!pills.length || !est) return;
  const v = {
    cachorro: [13, 24, 53, 63], adulto: [26, 37, 66, 76], senior: [40, 50, 79, 89]
  };
  const txt = {
    todas: "Mostrando toda la línea.",
    cachorro: "Etapa cachorro: nutrición para crecer fuerte.",
    adulto: "Etapa adulto: energía y equilibrio de todos los días.",
    senior: "Etapa senior: cuidado para sus años dorados."
  };
  pills.forEach((b) => b.addEventListener("click", () => {
    const e = b.dataset.etapa;
    pills.forEach((x) => { x.classList.toggle("activa", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    if (e === "todas") est.classList.remove("filtra");
    else {
      const [a1, b1, a2, b2] = v[e];
      dim.style.setProperty("--a1", a1 + "%"); dim.style.setProperty("--b1", b1 + "%");
      dim.style.setProperty("--a2", a2 + "%"); dim.style.setProperty("--b2", b2 + "%");
      est.classList.add("filtra");
    }
    nota.textContent = txt[e];
  }));
}

/* =================== Hotspots de casas =================== */
function iniciarHotspots() {
  const hs = $$(".hot");
  hs.forEach((h) => {
    h.addEventListener("click", (e) => {
      e.stopPropagation();
      const abrir = h.getAttribute("aria-expanded") !== "true";
      hs.forEach((o) => o.setAttribute("aria-expanded", "false"));
      h.setAttribute("aria-expanded", abrir ? "true" : "false");
    });
  });
  document.addEventListener("click", () => hs.forEach((o) => o.setAttribute("aria-expanded", "false")));
}

/* =================== Reel de videos =================== */
function iniciarReel() {
  const vids = $$(".pantalla video");
  vids.forEach((v) => {
    v.addEventListener("error", () => v.remove());
  });
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= .6 && !RM) {
        if (v.preload === "none") v.preload = "auto";
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else v.pause();
    });
  }, { threshold: [0, .6, 1] });
  vids.forEach((v) => io.observe(v));
}

/* =================== Contadores =================== */
function iniciarContadores() {
  const nums = $$(".num");
  const animar = (el) => {
    if (el.dataset.hecho) return;
    el.dataset.hecho = "1";
    const fin = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10), suf = el.dataset.suf || "";
    if (RM) { el.textContent = fin.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1800;
    (function paso(t) {
      const p = clamp((t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (fin * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(paso);
    })(t0);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { animar(e.target); io.unobserve(e.target); } }), { threshold: .4 });
    nums.forEach((n) => io.observe(n));
  }
  const geo = () => nums.forEach((n) => {
    const r = n.getBoundingClientRect();
    if (r.top < innerHeight * .9 && r.bottom > 0) animar(n);
  });
  window.addEventListener("scroll", geo, { passive: true });
  setTimeout(geo, 2500);
}

/* =================== Formulario → WhatsApp =================== */
function iniciarFormulario() {
  const f = $("#formulario");
  if (!f) return;
  const err = (id, msg, campo) => {
    $("#" + id).textContent = msg;
    if (campo) campo.classList.toggle("invalido", !!msg);
  };
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = f.nombre.value.trim();
    const esp = (f.querySelector("input[name=especie]:checked") || {}).value || "";
    const nec = f.necesita.value;
    const msg = f.mensaje.value.trim();
    let ok = true;
    err("e-nombre", nombre ? "" : "Dinos cómo te llamas para atenderte mejor.", f.nombre.parentElement);
    err("e-especie", esp ? "" : "Elige para quién es el pedido.", f.querySelector("fieldset"));
    err("e-necesita", nec ? "" : "Elige qué necesitas.", f.necesita.parentElement);
    if (!nombre || !esp || !nec) ok = false;
    if (!ok) { const p = f.querySelector(".invalido input, .invalido select"); if (p) p.focus(); return; }
    if (!WA_NUMERO) return;
    const texto = "Hola, soy " + nombre + ". Busco " + nec + " para mi " + esp + "." + (msg ? " " + msg : "");
    window.open(waURL(texto), "_blank", "noopener");
  });
  f.nombre.addEventListener("input", () => err("e-nombre", "", f.nombre.parentElement));
  f.necesita.addEventListener("change", () => err("e-necesita", "", f.necesita.parentElement));
  $$("input[name=especie]", f).forEach((r) => r.addEventListener("change", () => err("e-especie", "", f.querySelector("fieldset"))));
}

/* =================== Arranque =================== */
function arrancar() {
  iniciarWhatsApp();
  iniciarHorario();
  iniciarCabecera();
  iniciarRevelado();
  iniciarScroll();
  iniciarNupec();
  iniciarHotspots();
  iniciarReel();
  iniciarContadores();
  iniciarFormulario();
  iniciarCursor();
  iniciarTilt();
  iniciarParticulas();
  iniciarCargador();
  if (RM) root.classList.add("ent-ok");
}
/* Si anime.js (CDN) falla, el cargador usa su contador propio; todo lo demás es independiente */
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
