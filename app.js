/* ============================================================
   VIERNES MARK V · app.js · Cerebro principal
   Reescrito completamente para estabilidad absoluta.
   ============================================================ */
"use strict";

/* ────────────────────────────────────────────────────────────
   CONFIGURACIÓN POR DEFECTO
   ──────────────────────────────────────────────────────────── */
const DEFAULTS = {
  provider: "groq",
  apiKey: "",
  rememberKey: true,
  preferServerKey: false,
  connectionMode: "auto",
  baseUrl: "https://api.groq.com/openai/v1",
  proxyBase: "",
  model: "openai/gpt-oss-120b",
  reasoning: "high",
  groqVisionModel: "meta-llama/llama-4-scout-17b-16e-instruct",
  maxTokens: 8192,
  webSearch: true,
  xSearch: false,
  voiceEngine: "browser",
  xaiVoice: "eve",
  xaiLang: "es-MX",
  browserVoice: "",
  ttsVoz: "es-MX-DaliaNeural",
  rate: 1.0,
  pitch: 1.0,
  autoSpeak: true,
  sounds: true,
  userName: "Señor Daniel",
  altName: "Jefe",
  wakeWords: "viernes",
  escuchaModo: "conversacion",
  language: "es-MX",
  followUp: 12,
  handsFree: true,
  autoStartMic: false,
  cameraDevice: "",
  imageDetail: "auto",
  maxImage: "1280",
  autoAttach: false,
  mirror: false,
  memory: true,
  passLock: false,
  passphrase: "papá llegó",
  passTimeout: 10,
  outlookPrimero: false,
  motorVoz: "webspeech"
};
let cfg = { ...DEFAULTS };
let passUnlocked = false;
let passUnlockTime = 0;

/* ────────────────────────────────────────────────────────────
   ESTADO GLOBAL DEL RECONOCEDOR
   ──────────────────────────────────────────────────────────── */
let recognition = null;
let listening = false;
let speaking = false;
let busy = false;
let textoEnCurso = "";
let ultimaRespuesta = 0;
let finHablaTime = 0;
let ultimoTranscript = "";
let ultimoTranscriptTime = 0;
let pendientePeticion = 0;
let bufferFin = "";
let bufferTimer = null;
let bufferConf = 0;
let bufferConfN = 0;
let reintentosRed = 0;
const MAX_REINTENTOS_RED = 3;
const VENTANA_CONVERSACION = 45000;
const SEGUNDOS_ANTI_ECO = 400;
const SEGUNDOS_SILENCIO = 800;
const SEGUNDOS_VENTANA_VOZ = 1000;
let ultimoResultadoInterino = 0;
let aprendiendoVoz = false;
let avisoValvulaVoz = false;
let contextoImagen = null;
let historial = [];

/* ────────────────────────────────────────────────────────────
   UTILIDADES BÁSICAS
   ──────────────────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const log = (txt, tipo = "ok") => {
  const box = $("log");
  if (!box) return console.log("[VIERNES]", txt);
  const d = new Date();
  const hh = String(d.getHours()).padStart(2,"0"), mm = String(d.getMinutes()).padStart(2,"0");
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
const save = () => {
  try { localStorage.setItem("viernes_cfg", JSON.stringify(cfg)); } catch (e) {}
};
const normalizar = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const WORKER_URL =
  (window.VIERNES_PROXY_URL ||
    "https://viernes-proxy.danielnaula156.workers.dev").replace(/\/$/, "");

/* ────────────────────────────────────────────────────────────
   TRATO (Señor, Jefe, etc.)
   ──────────────────────────────────────────────────────────── */
const TRATOS_FIJOS = ["Señor", "Señor Daniel", "Jefe"];
function listaTratos() {
  const lista = [];
  for (const t of TRATOS_FIJOS)
    if (!lista.some((x) => x.toLowerCase() === t.toLowerCase())) lista.push(t);
  for (const t of [cfg.userName, cfg.altName]) {
    const limp = (t || "").trim().replace(/[,;:]$/, "");
    if (limp && !lista.some((x) => x.toLowerCase() === limp.toLowerCase()))
      lista.push(limp);
  }
  return lista;
}
let tratoEstado = { pesos: null, ultimo: "", seguidos: 0, aprendido: false };
try {
  const g = JSON.parse(localStorage.getItem("viernes_trato3") || "null");
  if (g && typeof g === "object") tratoEstado = g;
} catch (e) {}
if (!tratoEstado.pesos || typeof tratoEstado.pesos !== "object")
  tratoEstado.pesos = { señor: 0.45, "señor daniel": 1.2, jefe: 1.25 };
tratoEstado.ultimo = tratoEstado.ultimo || "";
tratoEstado.seguidos = Number(tratoEstado.seguidos) || 0;
function guardarTratoEstado() {
  try { localStorage.setItem("viernes_trato3", JSON.stringify(tratoEstado)); } catch (e) {}
}
const ajustarPeso = (nombre, factor) => {
  const k = String(nombre).toLowerCase();
  if (!k) return;
  tratoEstado.pesos[k] = Math.max(
    0.15,
    Math.min(3, (Number(tratoEstado.pesos[k]) || 1) * factor)
  );
};
function tratarTurno(tipo = "informativo") {
  const lista = listaTratos();
  const opciones = lista.map((t) => {
    const k = t.toLowerCase();
    let peso = Number(tratoEstado.pesos[k]) || 1;
    if (tipo === "urgente") {
      if (k === "jefe") peso *= 1.8;
      else if (k === "señor") peso *= 0.5;
    } else if (tipo === "conversa") {
      if (k === "señor") peso *= 0.45;
      else if (k === "jefe") peso *= 1.25;
    } else {
      if (k === "señor daniel" || k === (cfg.userName || "").toLowerCase())
        peso *= 1.35;
      if (k === "jefe") peso *= 0.8;
    }
    if (k === tratoEstado.ultimo.toLowerCase())
      peso *= tratoEstado.seguidos >= 1 ? 0.35 : 0.6;
    return { t, peso: Math.max(0.02, peso) };
  });
  const total = opciones.reduce((a, o) => a + o.peso, 0);
  let pick = opciones[0];
  let dardo = Math.random() * total;
  for (const o of opciones) {
    dardo -= o.peso;
    if (dardo <= 0) {
      pick = o;
      break;
    }
  }
  if (pick.t.toLowerCase() === tratoEstado.ultimo.toLowerCase())
    tratoEstado.seguidos++;
  else {
    tratoEstado.ultimo = pick.t;
    tratoEstado.seguidos = 0;
  }
  guardarTratoEstado();
  return pick.t;
}
function tratoInicio(tipo = "informativo") {
  return (tratarTurno(tipo) || "").trim();
}
function prepararRespuesta(respuesta) {
  const pats = listaTratos()
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const m = String(respuesta)
    .match(new RegExp("^(" + pats + ")\\s*,\\s*(.+)$", "is"));
  const cuerpo = m ? m[2].trim() : "";
  const trato = m ? m[1] : tratarTurno("conversa");
  if (!cuerpo) return trato + ", estamos en línea.";
  return trato + ", " + cuerpo.charAt(0).toLowerCase() + cuerpo.slice(1);
}
function pulirTrato(s) {
  return s;
}

/* ────────────────────────────────────────────────────────────
   TTS (Web Speech API)
   ──────────────────────────────────────────────────────────── */
let audioActual = null;
let hablarGen = 0;
function hablar(texto) {
  if (!cfg.autoSpeak || !texto) {
    setEstado(listening ? "listening" : "standby");
    return;
  }
  const miGen = ++hablarGen;
  if (audioActual) {
    try { audioActual.pause(); } catch (e) {}
    audioActual = null;
  }
  const synth = window.speechSynthesis;
  if (synth) {
    try { synth.cancel(); } catch (e) {}
  }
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
      audioActual = null;
      setEstado(listening ? "listening" : "standby");
      reanudarEscucha();
      return;
    }
    const parte = partes[idx];
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(parte);
      u.rate = cfg.rate || 1;
      u.pitch = cfg.pitch || 1;
      const v =
        synth2.getVoices().find((v) => v.name === cfg.browserVoice) ||
        synth2.getVoices().find((v) => v.lang.startsWith("es")) ||
        synth2.getVoices()[0];
      if (v) u.voice = v;
      u.lang = v ? v.lang : "es-MX";
      u.onstart = () => setEstado("speaking");
      u.onend = () => {
        audioActual = null;
        procesarParte(idx + 1).then(resolve);
      };
      u.onerror = () => {
        audioActual = null;
        procesarParte(idx + 1).then(resolve);
      };
      synth2.speak(u);
    });
  };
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
   RECONOCEDOR DE VOZ (Web Speech API)
   ──────────────────────────────────────────────────────────── */
function iniciarReconocimiento() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    log("Reconocimiento de voz no soportado en este navegador", "error");
    return;
  }
  if (recognition) {
    try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch (e) {}
    recognition = null;
  }
  recognition = new SR();
  recognition.lang = cfg.language || "es-MX";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    listening = true;
    setEstado("listening");
    lastReconSenal = Date.now();
  };
  recognition.onend = () => {
    if (!listening || speaking || document.hidden) return;
    const haceResultado = Date.now() - lastReconSenal;
    const reinicioMs = haceResultado < 800 ? 900 : 200;
    setTimeout(() => {
      if (listening && !speaking && !document.hidden) {
        try { recognition.start(); } catch (e) {}
      }
    }, reinicioMs);
  };
  recognition.onresult = (e) => {
    if (speaking) return;
    lastReconSenal = Date.now();
    let fin = "";
    let inter = "";
    let confSum = 0;
    let confN = 0;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) {
        fin += r[0].transcript + " ";
        if (r[0].confidence && r[0].confidence > 0) {
          confSum += r[0].confidence;
          confN++;
        }
      } else {
        inter += r[0].transcript;
        ultimoResultadoInterino = Date.now();
      }
    }
    if (fin) acumularFinal(fin.trim(), confN ? confSum / confN : 0);
  };
  recognition.onerror = (e) => {
    if (e.error !== "no-speech" && e.error !== "aborted")
      log("Micrófono: error «" + e.error + "»", "warn");
    if (e.error === "network") {
      reintentosRed++;
      const retraso = Math.min(
        1000 * Math.pow(2, Math.min(reintentosRed - 1, 4)),
        30000
      );
      toast(
        "Sin conexión con el servicio de voz. Reintentando en " +
          Math.round(retraso / 1000) +
          " s…"
      );
      log("Error de red en reconocedor (intento " + reintentosRed + ")", "warn");
      if (reintentosRed >= MAX_REINTENTOS_RED) {
        reintentosRed = 0;
        log("Web Speech falló por red", "error");
        toast("Servicio de voz no disponible. Verifica conexión a internet.");
        return;
      }
      setTimeout(() => {
        if (!listening || speaking || document.hidden) return;
        try {
          recognition = null;
          iniciarReconocimiento();
          if (recognition) recognition.start();
        } catch (e2) {}
      }, retraso);
      return;
    }
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      listening = false;
      setEstado("standby");
      log("Micrófono denegado", "error");
      toast("Permiso de micrófono denegado. Otorga permiso en el navegador.");
    }
  };
  recognition.addEventListener("start", () => {
    lastReconSenal = Date.now();
  });
}

/* ────────────────────────────────────────────────────────────
   PROCESAMIENTO DE VOZ (canal principal)
   ──────────────────────────────────────────────────────────── */
function procesarVoz(texto) {
  if (speaking) return;
  if (Date.now() - finHablaTime < 400) return;
  const n = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const w = cfg.wakeWords
    .split(",")
    .map((s) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const wake = extraerDespertar(texto, n, w);

  if (Date.now() - ultimaRespuesta < cfg.followUp * 1000) {
    if (!verificarPassphrase(texto)) {
      setEstado("listening");
      toast("🔒 Bloqueado. Diga la frase de acceso.");
      return;
    }
    enviarTexto(texto);
    ultimaRespuesta = Date.now();
    return;
  }

  if (wake) {
    let cmd = wake.cmd;
    if (!cmd) {
      pendientePeticion = Date.now();
      setEstado("listening");
      toast("¿Sí? Diga su petición");
      return;
    }
    if (!verificarPassphrase(cmd)) {
      setEstado("listening");
      toast("🔒 Bloqueado. Diga la frase de acceso.");
      hablarLocal(tratoInicio("urgente") + ", bloqueado. Diga la frase de acceso.");
      return;
    }
    enviarTexto(cmd);
    ultimaRespuesta = Date.now();
    return;
  } else if (cfg.handsFree) {
    const ahora = Date.now();
    const enVentanaConversacion =
      cfg.escuchaModo === "conversacion" &&
      ahora - ultimaRespuesta < VENTANA_CONVERSACION;
    const modo = String(cfg.escuchaModo || "despertar");

    if (enVentanaConversacion) {
      if (palabras.length < 2 && n.replace(/\s/g, "").length < 8) {
        log("Conversación: blip descartado («" + n + "»)", "warn");
        return;
      }
      if (!verificarPassphrase(texto)) {
        setEstado("listening");
        toast("🔒 Bloqueado. Diga la frase de acceso.");
        return;
      }
      enviarTexto(texto);
      ultimaRespuesta = Date.now();
      return;
    }

    if (modo === "libre") {
      if (palabras.length < 2 && n.replace(/\s/g, "").length < 8) {
        log("Escucha: blip descartado («" + n + "»)", "warn");
        return;
      }
      if (!verificarPassphrase(texto)) {
        setEstado("listening");
        toast("🔒 Bloqueado. Diga la frase de acceso.");
        return;
      }
      enviarTexto(texto);
      ultimaRespuesta = Date.now();
      return;
    }

    if (Date.now() - pendientePeticion < 12000) {
      pendientePeticion = 0;
      if (!verificarPassphrase(texto)) {
        setEstado("listening");
        toast("🔒 Bloqueado. Diga la frase de acceso.");
        return;
      }
      enviarTexto(texto);
      ultimaRespuesta = Date.now();
      return;
    }
    log("Escucha continua: ignorado «" + n.slice(0, 44) + "» — sin palabra de activación", "warn");
    return;
  } else if (Date.now() - pendientePeticion < 12000) {
    pendientePeticion = 0;
    enviarTexto(texto);
  }
}

function extraerDespertar(texto, n, lista) {
  const variantesDe = (k) => {
    if (k === "viernes")
      return ["viernes", "biernes", "bierne", "birne", "virne", "vierne", "viern", "vierns"];
    return [k];
  };
  const cortesias =
    "(?:\\s*(?:oye\\b|hey\\b|h[eé]y\\b|eh\\b|bien\\b|bueno\\b|buena\\b|buenas\\b|hola\\b|disculpa\\b|perd[oó]n\\w*\\b|jefe\\b|daniel\\b|se[nñ]or\\b|oks?\\b|mmm+\\b)\\s*)?";
  const inicio = "^[¿¡\"'««]*";
  for (const k of lista) {
    for (const v of variantesDe(k)) {
      const m = new RegExp(inicio + cortesias + v + "\\b", "i").exec(n);
      if (m) {
        const cort = m[0].length;
        let cmd;
        if (cort <= texto.length) cmd = texto.slice(cort).trim();
        else cmd = n.slice(cort).trim();
        cmd = cmd.replace(/^(?:,\s*|,\s*)/, "");
        return { cmd };
      }
    }
  }
  for (const k of lista) {
    for (const v of variantesDe(k)) {
      const fin = v + "\\b[¿¡\"'««.,;!?]*$";
      const m = new RegExp(fin, "i").exec(n);
      if (m) {
        const idx = m.index;
        let cmd = texto.slice(0, idx).trim();
        cmd = cmd.replace(/^[¿¡\"'««\s]+/, "").replace(/[,\s.!?;:]+$/, "");
        if (cmd) return { cmd };
      }
    }
  }
  return null;
}

/* ────────────────────────────────────────────────────────────
   ENVÍO DE TEXTO AL CEREBRO (Groq)
   ──────────────────────────────────────────────────────────── */
async function enviarTexto(texto) {
  texto = (texto || "").trim();
  if (!texto && !contextoImagen) return;
  busy = true;
  textoEnCurso = texto;
  const btnStop = $("btnStop");
  if (btnStop) btnStop.disabled = false;
  setEstado("speaking");
  log("Usuario: " + (texto || "[imagen]"), "ok");
  const t0 = Date.now();

  try {
    let resp;

    // Comandos locales instantáneos
    if (!contextoImagen) resp = comandoLocal(texto);
    if (!resp && !contextoImagen) {
      try { resp = aprendeTrato(texto); } catch (e) { log("Trato: " + e.message, "warn"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoAprender(texto); } catch (e) { log("Aprendizaje: " + e.message, "warn"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoNota(texto); } catch (e) { log("Notas: " + e.message, "error"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoMemoria(texto); } catch (e) { log("Memoria: " + e.message, "warn"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoAgenda(texto); } catch (e) { log("Agenda: " + e.message, "warn"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoRecordatorio(texto); } catch (e) { log("Recordatorios: " + e.message, "warn"); }
    }
    if (!resp && !contextoImagen) {
      try { resp = await comandoCorreo(texto); } catch (e) { resp = tratoInicio() + ", " + e.message; }
    }
    if (!resp && !contextoImagen && /temperatura|clima|tiempo hace|que tiempo|grados|lluvia|llueve|llover|llovizn|humedad|calor|frio|nevando|pronostico|tormenta|chubascos|viento|soleado|va a hacer/.test(normalizar(texto))) {
      try { resp = await comandoClima(texto); } catch (e) { log("Clima: " + e.message, "warn"); }
    }
    if (!resp) {
      const memoriaRel = await memoriaRelevante(texto);
      const { effort, temperature } = perfilRazonamiento(texto, !!contextoImagen);
      const msgs = [
        { role: "system", content: systemPrompt(memoriaRel, texto) },
        ...historial.slice(-16),
        { role: "user", content: texto || "Describa esta imagen con detalle." },
      ];
      resp = await groqChat(msgs, { effort, temperature, imagen: contextoImagen || null });
      resp = prepararRespuesta(resp);
      if (!contextoImagen && ++turnoAprender % 4 === 0) setTimeout(destilarAprendizajes, 600);
    }
    resp = pulirTrato(resp);
    if (Mi && texto && texto.length >= 15 && !contextoImagen) Mi.almacenar("mensaje", texto);
    historial.push({ role: "user", content: texto || "[imagen]" });
    historial.push({ role: "assistant", content: resp });
    if (cfg.memory) {
      try { localStorage.setItem("viernes_hist", JSON.stringify(historial.slice(-30))); } catch (e) {}
    }
    $("tLatency").textContent = (Date.now() - t0) + " ms";
    $("tTokens").textContent = "≈" + Math.round(resp.length / 4);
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
    contextoImagen = null;
    const ap = $("attachPreview");
    if (ap) ap.hidden = true;
  }
}

/* ────────────────────────────────────────────────────────────
   STUBS (funciones que dependen de otros módulos)
   ──────────────────────────────────────────────────────────── */
let Mi = {
  inicializar: function() {},
  configurar: function(cb) { cb(function(ruta) { return Promise.resolve(null); }); },
  almacenar: function(tipo, texto, meta) {}
};
let pinNotas = null;
let apiMemoria = function(ruta) { return Promise.resolve(null); };
let ubicacionActual = null;

function comandoLocal(texto) { return null; }
function comandoAprender(texto) { return null; }
function comandoNota(texto) { return null; }
function comandoMemoria(texto) { return null; }
function comandoAgenda(texto) { return null; }
function comandoRecordatorio(texto) { return null; }
function comandoCorreo(texto) { return null; }
function comandoClima(texto) { return null; }
function memoriaRelevante(texto) { return ""; }
function pulirTrato(s) {
  return s;
}

function perfilRazonamiento(texto, conImagen) {
  const n = normalizar(texto || "");
  const profundo = /analiza|analisis|compara|decid|conviene|recomienda|por que|porque|como puedo|estrategia|plan|calcula|cuanto|riesgo|ventaja|diferencia|explica|resuelve|problema|deberia|mejor|peor|opcion|alternativa|costo|coste|presupuesto|invierta|invertir|ahorra|ahorrar|prioriza|priorizar|organiza|organizar|estructura|valora|vale la pena|conviene mas|cuál|cual es mejor|si compro|si contrato|si cambio/.test(n);
  const charla = n.length < 40 && !profundo && !conImagen;
  if (cfg.reasoning === "low") return { effort: "low", temperature: 0.8, profundo: false };
  if (conImagen || profundo || (n.length > 180)) return { effort: cfg.reasoning === "medium" ? "medium" : "high", temperature: 0.6, profundo: profundo };
  if (charla) return { effort: "low", temperature: 0.85, profundo: false };
  return { effort: "medium", temperature: 0.75, profundo: profundo };
}
async function groqChat(mensajes, opts = {}) {
  const visModel = opts.imagen ? (cfg.groqVisionModel || "meta-llama/llama-4-scout-17b-16e-instruct") : cfg.model;
  const body = { model: visModel, messages: mensajes, temperature: opts.temperature != null ? opts.temperature : 0.6, max_tokens: cfg.maxTokens };
  if (opts.effort && /gpt-oss|qwen3|llama-4|deepseek-r1/i.test(visModel)) body.reasoning_effort = opts.effort;
  if (opts.imagen) {
    const u = body.messages[body.messages.length - 1];
    const txt = typeof u.content === "string" ? u.content : "Describa la imagen.";
    u.content = [{ type: "text", text: txt }, { type: "image_url", image_url: { url: opts.imagen } }];
    delete body.reasoning_effort;
  }
  let r = await fetch(WORKER_URL + "/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    throw new Error("Worker Groq HTTP " + r.status + ": " + t.slice(0,150));
  }
  const j = await r.json();
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (!c) throw new Error("Respuesta vacía de Groq");
  return c;
}

/* ────────────────────────────────────────────────────────────
   ACTIVAR / DESACTIVAR MICRÓFONO
   ──────────────────────────────────────────────────────────── */
async function activarMicrofono() {
  if (recognition) {
    try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch (e) {}
    recognition = null;
  }
  iniciarReconocimiento();
  if (!recognition) {
    log("Reconocimiento no soportado", "error");
    return;
  }
  listening = true;
  setEstado("listening");
  lastReconSenal = Date.now();

  const motor = String(cfg.motorVoz || "webspeech");
  let iniciadoOk = false;

  if (motor === "vosk" && window.VoskSTT) {
    try {
      const r = await window.VoskSTT.iniciar((texto) => {
        if (speaking) return;
        acumularFinal(texto, 0);
      });
      if (r.ok) {
        log("Vosk offline activado — reconocimiento sin internet", "ok");
        iniciadoOk = true;
      } else {
        log("Vosk falló: " + (r.error || "error desconocido"), "error");
        toast("Vosk no pudo iniciar: " + (r.error || "error desconocido"));
      }
    } catch (e) {
      log("Vosk error: " + e.message, "error");
    }
  } else {
    try {
      recognition.start();
      iniciadoOk = true;
    } catch (e) {
      log("Error al iniciar micrófono: " + e.message, "error");
      try {
        recognition = null;
        iniciarReconocimiento();
        if (recognition) {
          recognition.start();
          iniciadoOk = true;
          log("Micrófono reiniciado tras error de start()", "ok");
        }
      } catch (e2) {
        log("Error reiniciando micrófono: " + e2.message, "error");
      }
    }
  }

  if (!iniciadoOk) {
    listening = false;
    setEstado("standby");
    toast("No se pudo activar el micrófono. Verifica permisos.");
    log("Fallo al iniciar micrófono", "error");
    return;
  }

  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.add("active");
  if (btnPower) btnPower.classList.add("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVO";
  log("Escucha activa. Di «Viernes»…", "ok");
  pedirCandado();
  if (!ubicacionActual || Date.now() - ubicacionActual.t > 6 * 3600 * 1000) {
    actualizarUbicacion().then((u) => log("Ubicación: " + u.nombre, "ok")).catch((e) => log("Ubicación: " + e.message, "warn"));
  }
  try {
    if (window.Notification && Notification.permission === "default")
      Notification.requestPermission();
  } catch (e) {}
}

function desactivarMicrofono() {
  listening = false;
  if (window.VoskSTT && window.VoskSTT.activo) {
    try { window.VoskSTT.detener(); } catch (e) {}
  }
  if (window.ViernesNativo) {
    try { window.ViernesNativo.detenerEscucha(); } catch (e) {}
  }
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
  }
  setEstado("standby");
  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.remove("active");
  if (btnPower) btnPower.classList.remove("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVAR";
  log("Escucha desactivada", "warn");
  soltarCandado();
  if (VE) VE.cerrar();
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
  starfield();
  brainNetwork();
  actualizarReloj();
  setInterval(actualizarReloj, 1000);
  aplicarUI();
  bindAjustes();
  initEagleUI();
  initMailUI();
  initOutlookUI();
  if (Mi) {
    Mi.inicializar();
    Mi.configurar((ruta) => {
      if (!pinNotas) throw new Error("sin pin");
      return apiMemoria(ruta);
    });
  }
  if (pinNotas) {
    subirColaNotas().then((n) => {
      if (n) log("Notas pendientes subidas: " + n, "ok");
    });
  }
  setTimeout(() => sincronizarBitacora(false), 2500);
  setTimeout(() => sincronizarPendientes(false), 4000);
  setInterval(() => sincronizarPendientes(true), 5 * 60 * 1000);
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
function perfilRazonamiento(texto, conImagen) {
  const n = normalizar(texto || "");
  const profundo = /analiza|analisis|compara|decid|conviene|recomienda|por que|porque|como puedo|estrategia|plan|calcula|cuanto|riesgo|ventaja|diferencia|explica|resuelve|problema|deberia|mejor|peor|opcion|alternativa|costo|coste|presupuesto|invierta|invertir|ahorra|ahorrar|prioriza|priorizar|organiza|organizar|estructura|valora|vale la pena|conviene mas|cuál|cual es mejor|si compro|si contrato|si cambio/.test(n);
  const charla = n.length < 40 && !profundo && !conImagen;
  if (cfg.reasoning === "low") return { effort: "low", temperature: 0.8, profundo: false };
  if (conImagen || profundo || (n.length > 180)) return { effort: cfg.reasoning === "medium" ? "medium" : "high", temperature: 0.6, profundo: profundo };
  if (charla) return { effort: "low", temperature: 0.85, profundo: false };
  return { effort: "medium", temperature: 0.75, profundo: profundo };
}
async function groqChat(mensajes, opts = {}) {
  const visModel = opts.imagen ? (cfg.groqVisionModel || "meta-llama/llama-4-scout-17b-16e-instruct") : cfg.model;
  const body = { model: visModel, messages: mensajes, temperature: opts.temperature != null ? opts.temperature : 0.6, max_tokens: cfg.maxTokens };
  if (opts.effort && /gpt-oss|qwen3|llama-4|deepseek-r1/i.test(visModel)) body.reasoning_effort = opts.effort;
  if (opts.imagen) {
    const u = body.messages[body.messages.length - 1];
    const txt = typeof u.content === "string" ? u.content : "Describa la imagen.";
    u.content = [{ type: "text", text: txt }, { type: "image_url", image_url: { url: opts.imagen } }];
    delete body.reasoning_effort;
  }
  let r = await fetch(WORKER_URL + "/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    throw new Error("Worker Groq HTTP " + r.status + ": " + t.slice(0,150));
  }
  const j = await r.json();
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (!c) throw new Error("Respuesta vacía de Groq");
  return c;
}

/* ────────────────────────────────────────────────────────────
   ACTIVAR / DESACTIVAR MICRÓFONO
   ──────────────────────────────────────────────────────────── */
async function activarMicrofono() {
  if (recognition) {
    try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch (e) {}
    recognition = null;
  }
  iniciarReconocimiento();
  if (!recognition) {
    log("Reconocimiento no soportado", "error");
    return;
  }
  listening = true;
  setEstado("listening");
  lastReconSenal = Date.now();

  const motor = String(cfg.motorVoz || "webspeech");
  let iniciadoOk = false;

  if (motor === "vosk" && window.VoskSTT) {
    try {
      const r = await window.VoskSTT.iniciar((texto) => {
        if (speaking) return;
        acumularFinal(texto, 0);
      });
      if (r.ok) {
        log("Vosk offline activado — reconocimiento sin internet", "ok");
        iniciadoOk = true;
      } else {
        log("Vosk falló: " + (r.error || "error desconocido"), "error");
        toast("Vosk no pudo iniciar: " + (r.error || "error desconocido"));
      }
    } catch (e) {
      log("Vosk error: " + e.message, "error");
    }
  } else {
    try {
      recognition.start();
      iniciadoOk = true;
    } catch (e) {
      log("Error al iniciar micrófono: " + e.message, "error");
      try {
        recognition = null;
        iniciarReconocimiento();
        if (recognition) {
          recognition.start();
          iniciadoOk = true;
          log("Micrófono reiniciado tras error de start()", "ok");
        }
      } catch (e2) {
        log("Error reiniciando micrófono: " + e2.message, "error");
      }
    }
  }

  if (!iniciadoOk) {
    listening = false;
    setEstado("standby");
    toast("No se pudo activar el micrófono. Verifica permisos.");
    log("Fallo al iniciar micrófono", "error");
    return;
  }

  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.add("active");
  if (btnPower) btnPower.classList.add("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVO";
  log("Escucha activa. Di «Viernes»…", "ok");
  pedirCandado();
  if (!ubicacionActual || Date.now() - ubicacionActual.t > 6 * 3600 * 1000) {
    actualizarUbicacion().then((u) => log("Ubicación: " + u.nombre, "ok")).catch((e) => log("Ubicación: " + e.message, "warn"));
  }
  try {
    if (window.Notification && Notification.permission === "default")
      Notification.requestPermission();
  } catch (e) {}
}

function desactivarMicrofono() {
  listening = false;
  if (window.VoskSTT && window.VoskSTT.activo) {
    try { window.VoskSTT.detener(); } catch (e) {}
  }
  if (window.ViernesNativo) {
    try { window.ViernesNativo.detenerEscucha(); } catch (e) {}
  }
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
  }
  setEstado("standby");
  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.remove("active");
  if (btnPower) btnPower.classList.remove("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVAR";
  log("Escucha desactivada", "warn");
  soltarCandado();
  if (VE) VE.cerrar();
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
  starfield();
  brainNetwork();
  actualizarReloj();
  setInterval(actualizarReloj, 1000);
  aplicarUI();
  bindAjustes();
  initEagleUI();
  initMailUI();
  initOutlookUI();
  if (Mi) {
    Mi.inicializar();
    Mi.configurar((ruta) => {
      if (!pinNotas) throw new Error("sin pin");
      return apiMemoria(ruta);
    });
  }
  if (pinNotas) {
    subirColaNotas().then((n) => {
      if (n) log("Notas pendientes subidas: " + n, "ok");
    });
  }
  setTimeout(() => sincronizarBitacora(false), 2500);
  setTimeout(() => sincronizarPendientes(false), 4000);
  setInterval(() => sincronizarPendientes(true), 5 * 60 * 1000);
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
function perfilRazonamiento(texto, conImagen) {
  const n = normalizar(texto || "");
  const profundo = /analiza|analisis|compara|decid|conviene|recomienda|por que|porque|como puedo|estrategia|plan|calcula|cuanto|riesgo|ventaja|diferencia|explica|resuelve|problema|deberia|mejor|peor|opcion|alternativa|costo|coste|presupuesto|invierta|invertir|ahorra|ahorrar|prioriza|priorizar|organiza|organizar|estructura|valora|vale la pena|conviene mas|cuál|cual es mejor|si compro|si contrato|si cambio/.test(n);
  const charla = n.length < 40 && !profundo && !conImagen;
  if (cfg.reasoning === "low") return { effort: "low", temperature: 0.8, profundo: false };
  if (conImagen || profundo || (n.length > 180)) return { effort: cfg.reasoning === "medium" ? "medium" : "high", temperature: 0.6, profundo: profundo };
  if (charla) return { effort: "low", temperature: 0.85, profundo: false };
  return { effort: "medium", temperature: 0.75, profundo: profundo };
}
async function groqChat(mensajes, opts = {}) {
  const visModel = opts.imagen ? (cfg.groqVisionModel || "meta-llama/llama-4-scout-17b-16e-instruct") : cfg.model;
  const body = { model: visModel, messages: mensajes, temperature: opts.temperature != null ? opts.temperature : 0.6, max_tokens: cfg.maxTokens };
  if (opts.effort && /gpt-oss|qwen3|llama-4|deepseek-r1/i.test(visModel)) body.reasoning_effort = opts.effort;
  if (opts.imagen) {
    const u = body.messages[body.messages.length - 1];
    const txt = typeof u.content === "string" ? u.content : "Describa la imagen.";
    u.content = [{ type: "text", text: txt }, { type: "image_url", image_url: { url: opts.imagen } }];
    delete body.reasoning_effort;
  }
  let r = await fetch(WORKER_URL + "/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    throw new Error("Worker Groq HTTP " + r.status + ": " + t.slice(0,150));
  }
  const j = await r.json();
  const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (!c) throw new Error("Respuesta vacía de Groq");
  return c;
}