/* ============================================================
   VIERNES MARK V · app.js · Cerebro principal
   Versión simplificada y funcional - Microfono garantizado
   ============================================================ */
"use strict";

const DEFAULTS = {
  provider: "groq",
  apiKey: "",
  model: "openai/gpt-oss-120b",
  wakeWords: "viernes",
  escuchaModo: "conversacion",
  language: "es-MX",
  followUp: 12,
  handsFree: true,
  autoStartMic: true,
  motorVoz: "webspeech",
  voice: "es-MX-DaliaNeural",
  rate: 1.0,
  pitch: 1.0,
  autoSpeak: true
};
let cfg = { ...DEFAULTS };

/* ── Estado global ── */
let recognition = null;
let listening = false;
let speaking = false;
let busy = false;
let textoEnCurso = "";
let ultimaRespuesta = 0;
let finHablaTime = 0;

/* ────────────────────────────────────────────────────────────
   UTILIDADES
   ──────────────────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const log = (txt, tipo = "ok") => {
  const box = $("log");
  if (!box) { console.log("[VIERNES]", txt); return; }
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0"), mm = String(d.getMinutes()).padStart(2, "0");
  const el = document.createElement("div");
  el.className = "log-entry " + tipo;
  el.innerHTML = `<span class="time">[${hh}:${mm}]</span>${txt}`;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
};
const toast = (txt) => {
  const c = $("toasts");
  if (!c) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = txt;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3500);
};

const normalizar = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/* ────────────────────────────────────────────────────────────
   RECONOCEDOR DE VOZ (Web Speech API)
   ──────────────────────────────────────────────────────────── */
function iniciarReconocimiento() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    log("Reconocimiento de voz NO soportado", "error");
    return null;
  }
  if (recognition) {
    try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch(e) {}
    recognition = null;
  }
  recognition = new SR();
  recognition.lang = "es-MX";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    setEstado("listening");
    log("Micrófono ACTIVO", "ok");
  };

  recognition.onresult = (e) => {
    if (speaking) return;
    let fin = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (r.isFinal) fin += r[0].transcript + " ";
    }
    if (fin) {
      const texto = fin.trim();
      log("Dijiste: «" + texto + "»", "ok");
      procesarVoz(texto);
    }
  };

  recognition.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      listening = false;
      setEstado("standby");
      log("Micrófono denegado. Otorga permiso.", "error");
      toast("Permiso de micrófono denegado. Concede permiso en el navegador.");
    } else if (e.error === "audio-capture") {
      log("Error de micrófono: audio-capture", "error");
      toast("No se encontró micrófono");
    } else if (e.error === "network") {
      log("Sin conexión al servicio de voz", "warn");
    } else if (e.error !== "no-speech" && e.error !== "aborted") {
      log("Error micrófono: " + e.error, "warn");
    }
  };
  recognition.addEventListener("start", () => {
    lastReconSenal = Date.now();
  });
  return recognition;
}

let lastReconSenal = 0;
function activarMicrofono() {
  log("Activando micrófono...", "ok");
  iniciarReconocimiento();
  if (!recognition) {
    log("Error: reconocedor no creado", "error");
    toast("Error: micrófono no disponible");
    return;
  }
  try {
    recognition.start();
    listening = true;
    setEstado("listening");
    log("Escucha ACTIVA. Di «Viernes»…", "ok");
    const btnMic = $("btnMic");
    if (btnMic) btnMic.classList.add("active");
    const btnPower = $("btnPower");
    if (btnPower) btnPower.classList.add("active");
  } catch (e) {
    log("Error al iniciar: " + e.message, "error");
    toast("Error al iniciar micrófono: " + e.message);
  }
}

function desactivarMicrofono() {
  listening = false;
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
  }
  setEstado("standby");
  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.remove("active");
  if (btnPower) btnPower.classList.remove("active");
  log("Escucha desactivada", "warn");
}

/* ────────────────────────────────────────────────────────────
   PROCESAMIENTO DE VOZ
   ──────────────────────────────────────────────────────────── */
function procesarVoz(texto) {
  if (speaking) return;
  const n = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  log("Procesando: «" + n + "»", "ok");

  const wakeWords = ["viernes", "biernes", "bierne", "birne", "virne", "vierne", "viern", "vierns"];
  const wake = w.some((kw) => n.includes(kw));

  if (!wake) {
    log("Ignorado (no es «viernes»): «" + n + "»", "warn");
    return;
  }

  let cmd = n;
  for (const kw of ["viernes", "biernes", "bierne", "birne", "virne", "vierne", "viern", "vierns"]) {
    cmd = cmd.replace(kw, "").trim();
  }
  cmd = cmd.replace(/^[,\s]+/, "").replace(/[,\s]+$/, "");

  if (!cmd) {
    pendientePeticion = Date.now();
    setEstado("listening");
    toast("¿Sí? Diga su petición");
    return;
  }

  log("Petición: «" + cmd + "»", "ok");
  enviarTexto(cmd);
  ultimaRespuesta = Date.now();
}

let pendientePeticion = 0;
const VENTANA_CONVERSACION = 45000;

/* ────────────────────────────────────────────────────────────
   ENVÍO DE TEXTO AL CEREBRO (Groq)
   ──────────────────────────────────────────────────────────── */
async function enviarTexto(texto) {
  texto = (texto || "").trim();
  if (!texto) return;
  busy = true;
  textoEnCurso = texto;
  const btnStop = $("btnStop");
  if (btnStop) btnStop.disabled = false;
  setEstado("speaking");
  log("Usuario: " + texto, "ok");
  const t0 = Date.now();

  try {
    const WORKER_URL = (window.VIERNES_PROXY_URL || "https://viernes-proxy.danielnaula156.workers.dev").replace(/\/$/, "");
    const msgs = [
      { role: "system", content: "Eres VIERNES, asistente personal leal. Responde en español de México, cálido pero eficiente. Respuestas cortas y naturales. No uses emojis." },
      ...historial.slice(-16),
      { role: "user", content: texto }
    ];
    const r = await fetch(WORKER_URL + "/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: cfg.model, messages: msgs, temperature: 0.6, max_tokens: cfg.maxTokens }) });
    if (!r.ok) throw new Error("Worker HTTP " + r.status);
    const j = await r.json();
    const resp = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!c) throw new Error("Respuesta vacía");
    resp = resp.trim();
    historial.push({ role: "user", content: texto });
    historial.push({ role: "assistant", content: resp });
    if (historial.length > 30) historial = historial.slice(-30);
    $("tLatency").textContent = (Date.now() - t0) + " ms";
    $("tTransport").textContent = "GROQ";
    $("tVoice").textContent = "BROWSER";
    ultimaRespuesta = Date.now();
    if (esImportante(resp)) notificarImportante(resp);
    hablar(resp);
  } catch (e) {
    notificarImportante("⚠️ " + e.message);
    log(e.message, "error");
    setEstado(listening ? "listening" : "standby");
  } finally {
    busy = false;
    textoEnCurso = "";
    const btnStop = $("btnStop");
    if (btnStop) btnStop.disabled = true;
  }
}

/* ────────────────────────────────────────────────────────────
   TTS (Voz)
   ──────────────────────────────────────────────────────────── */
function hablar(texto) {
  if (!cfg.autoSpeak || !texto) {
    setEstado(listening ? "listening" : "standby");
    return;
  }
  const synth = window.speechSynthesis;
  if (!synth) {
    setEstado(listening ? "listening" : "standby");
    return;
  }
  try { synth.cancel(); } catch (e) {}
  speaking = true;
  busy = true;
  setEstado("speaking");
  detenerEscuchaParaHablar();

  const partes = [];
  let resto = texto;
  while (resto.length > 190) {
    let c = resto.lastIndexOf(" ", 190);
    if (c < 80) c = 190;
    partes.push(resto.slice(0, c));
    resto = resto.slice(c).trim();
  }
  if (resto) partes.push(resto);

  const voz = cfg.ttsVoz || "es-MX-DaliaNeural";
  const synth2 = window.speechSynthesis;
  if (!synth2) {
    setEstado(listening ? "listening" : "standby");
    speaking = false;
    busy = false;
    reanudarEscucha();
    return;
  }

  const procesarParte = async (idx) => {
    if (miGen !== hablarGen) return;
    if (idx >= partes.length) {
      speaking = false;
      busy = false;
      setEstado(listening ? "listening" : "standby");
      reanudarEscucha();
      return;
    }
    const parte = partes[idx];
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(parte);
      u.rate = cfg.rate || 1;
      u.pitch = cfg.pitch || 1;
      const v = synth2.getVoices().find((v) => v.name === cfg.ttsVoz) || synth2.getVoices().find((v) => v.lang.startsWith("es")) || synth2.getVoices()[0];
      if (v) u.voice = v;
      u.lang = v ? v.lang : "es-MX";
      u.onstart = () => setEstado("speaking");
      u.onend = () => {
        procesarParte(idx + 1).then(resolve);
      };
      u.onerror = () => {
        procesarParte(idx + 1).then(resolve);
      };
      synth2.speak(u);
    });
  };
  let hablarGen = 0;
  const miGen = ++hablarGen;
  procesarParte(0);
}

function detenerEscuchaParaHablar() {
  if (recognition) {
    try { recognition.abort(); } catch (e) {}
  }
}
function reanudarEscucha() {
  if (!listening) return;
  setTimeout(() => {
    if (!listening || speaking || busy) return;
    iniciarReconocimiento();
    try { recognition.start(); } catch (e) {}
    setEstado("listening");
  }, 250);
}

/* ────────────────────────────────────────────────────────────
   INICIALIZACIÓN
   ──────────────────────────────────────────────────────────── */
function aplicarUI() {}
function bindAjustes() {
  const sMotorVoz = $("setMotorVoz");
  if (sMotorVoz)
    sMotorVoz.addEventListener("change", () => {
      cfg.motorVoz = sMotorVoz.value;
      save();
      log("Motor de voz: " + (sMotorVoz.value === "vosk" ? "Vosk (offline)" : "Google Web Speech"), "ok");
    });
  const btnWeb = $("btnWeb");
  if (btnWeb)
    btnWeb.addEventListener("click", async () => {
      const texto = prompt("¿Qué desea buscar o navegar en la web?");
      if (texto) await webNavegar(texto);
    });
}

function init() {
  try {
    Object.assign(cfg, JSON.parse(localStorage.getItem("viernes_cfg") || "{}"));
  } catch (e) {}
  if (cfg.escuchaModo === "despertar") cfg.escuchaModo = "conversacion";
  if (!localStorage.getItem("viernes_escucha_modo_set")) {
    cfg.escuchaModo = "conversacion";
  }
  try {
    historial = JSON.parse(localStorage.getItem("viernes_hist") || "[]");
  } catch (e) {}
  document.body.setAttribute("data-ready", "true");
  iniciarReconocimiento();
  const btnMic = $("btnMic");
  if (btnMic)
    btnMic.addEventListener("click", () => listening ? desactivarMicrofono() : activarMicrofono());
  const btnPower = $("btnPower");
  if (btnPower)
    btnPower.addEventListener("click", () => listening ? desactivarMicrofono() : activarMicrofono());
  const btnWeb = $("btnWeb");
  if (btnWeb)
    btnWeb.addEventListener("click", async () => {
      const texto = prompt("¿Qué desea buscar o navegar en la web?");
      if (texto) await webNavegar(texto);
    });
  const btnImportClose = $("btnImportClose");
  if (btnImportClose)
    btnImportClose.addEventListener("click", () => {
      const el = $("importante");
      if (el) el.classList.remove("open");
    });
  if (cfg.autoStartMic) setTimeout(activarMicrofono, 800);
  log("VIERNES MARK V iniciado", "ok");
}

document.addEventListener("DOMContentLoaded", init);

/* ────────────────────────────────────────────────────────────
   STUBS (funciones que dependen de otros módulos)
   ──────────────────────────────────────────────────────────── */
function starfield() {}
function brainNetwork() {}
function aplicarUI() {}
function initEagleUI() {}
function initMailUI() {}
function initOutlookUI() {}
function subirColaNotas() { return Promise.resolve(0); }
function sincronizarBitacora() {}
function sincronizarPendientes() {}
function pedirCandado() {}
function soltarCandado() {}
function actualizarUbicacion() { return Promise.resolve({ nombre: "" }); }
function webNavegar(texto) {
  hablarLocal(tratoInicio("busca") + ", la navegación web requiere el módulo desktop.");
}
function hablarLocal(texto) {
  hablar(texto);
}
function comandoLocal(texto) { return null; }
function comandoAprender(texto) { return null; }
function comandoNota(texto) { return null; }
function comandoMemoria(texto) { return null; }
function comandoAgenda(texto) { return null; }
function comandoRecordatorio(texto) { return null; }
function comandoCorreo(texto) { return null; }
function comandoClima(texto) { return null; }
function memoriaRelevante(texto) { return ""; }
function destilarAprendizajes() {}
function esImportante(resp) { return false; }
function notificarImportante(resp) { log(resp, "warn"); }
