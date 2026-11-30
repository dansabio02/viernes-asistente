/* ============================================================
   VIERNES MARK V - app.js
   Versión simplificada y funcional
   ============================================================ */
"use strict";

const DEFAULTS = {
  provider: "groq",
  apiKey: "",
  model: "openai/gpt-oss-120b",
  language: "es-MX",
  wakeWords: "viernes",
  motorVoz: "webspeech",
  autoSpeak: true
};
let cfg = { ...DEFAULTS };
let recognition = null;
let listening = false;
let speaking = false;
let busy = false;
let textoEnCurso = "";
let ultimaRespuesta = 0;
let finHablaTime = 0;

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

function normalizar(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
}

function setEstado(e) {
  document.body.setAttribute("data-state", e);
  const btnMic = $("btnMic");
  if (btnMic) btnMic.classList.toggle("listening", e === "listening");
  if (btnMic) btnMic.classList.toggle("speaking", e === "speaking");
};

function iniciarReconocimiento() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { log("Reconocimiento no soportado", "error"); return null; }
  if (recognition) {
    try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch(e) {}
    recognition = null;
  }
  recognition = new SR();
  recognition.lang = cfg.language || "es-MX";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => { listening = true; setEstado("listening"); };
  recognition.onend = () => {
    if (!listening || speaking || document.hidden) return;
    setTimeout(() => {
      if (listening && !speaking && !document.hidden) {
        try { recognition.start(); } catch(e) {}
      }
    }, 300);
  };
  recognition.onresult = (e) => {
    if (speaking) return;
    let fin = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) fin += r[0].transcript + " ";
    }
    if (fin) procesarVoz(fin.trim());
  };
  recognition.onerror = (e) => {
    if (e.error !== "no-speech" && e.error !== "aborted") log("Micrófono: «" + e.error + "»", "warn");
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      listening = false; setEstado("standby");
      log("Micrófono denegado", "error");
    }
  };
  recognition.addEventListener("start", () => { lastReconSenal = Date.now(); });
  return recognition;
}

async function activarMicrofono() {
  if (recognition) { try { recognition.onend = null; recognition.onresult = null; recognition.abort(); } catch(e) {} recognition = null; }
  iniciarReconocimiento();
  if (!recognition) { log("Reconocimiento no soportado", "error"); return; }
  listening = true;
  setEstado("listening");

  try {
    recognition.start();
    log("Micrófono activado", "ok");
  } catch (e) {
    log("Error al iniciar: " + e.message, "error");
    try { recognition = null; iniciarReconocimiento(); if (recognition) recognition.start(); } catch(e2) { log("Error: " + e2.message, "error"); }
  }

  const btnMic = $("btnMic");
  if (btnMic) btnMic.classList.add("active");
  const btnPower = $("btnPower");
  if (btnPower) btnPower.classList.add("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVO";
  log("Escucha activa. Di «Viernes»…", "ok");
}

function desactivarMicrofono() {
  listening = false;
  if (recognition) { try { recognition.stop(); } catch(e) {} }
  setEstado("standby");
  const btnMic = $("btnMic");
  const btnPower = $("btnPower");
  if (btnMic) btnMic.classList.remove("active");
  if (btnPower) btnPower.classList.remove("active");
  const powerLabel = $("powerLabel");
  if (powerLabel) powerLabel.textContent = "ACTIVAR";
  log("Escucha desactivada", "warn");
}

async function enviarTexto(texto) {
  texto = (texto || "").trim();
  if (!texto) return;
  busy = true;
  log("Usuario: " + texto, "ok");

  try {
    const WORKER_URL = (window.VIERNES_PROXY_URL || "https://viernes-proxy.danielnaula156.workers.dev").replace(/\/$/, "");
    const msgs = [
      { role: "system", content: "Eres VIERNES, asistente personal leal. Responde en español de México, cálido pero eficiente. Respuestas cortas y naturales. No uses emojis." },
      ...historial.slice(-10),
      { role: "user", content: texto }
    ];
    const r = await fetch(WORKER_URL + "/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "openai/gpt-oss-120b", messages: msgs, temperature: 0.6, max_tokens: 8192 }) });
    if (!r.ok) throw new Error("Worker HTTP " + r.status);
    const j = await r.json();
    const resp = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!resp) throw new Error("Respuesta vacía");
    resp = resp.trim();
    historial.push({ role: "user", content: texto });
    historial.push({ role: "assistant", content: resp });
    if (historial.length > 30) historial = historial.slice(historial.length - 30);
    $("tLatency").textContent = "≈" + Math.round(resp.length / 4) + " palabras";
    $("tTransport").textContent = "GROQ";
    $("tVoice").textContent = "BROWSER";
    ultimaRespuesta = Date.now();
    hablar(resp);
  } catch (e) {
    log(e.message, "error");
    setEstado(listening ? "listening" : "standby");
  } finally {
    busy = false;
    const btnStop = $("btnStop");
    if (btnStop) btnStop.disabled = true;
  }
}

async function hablar(texto) {
  if (!cfg.autoSpeak || !texto) return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  try { synth.cancel(); } catch(e) {}
  const u = new SpeechSynthesisUtterance(texto);
  u.rate = cfg.rate || 1;
  u.pitch = cfg.pitch || 1;
  const voices = synth.getVoices();
  const v = voices.find(v => v.name === cfg.ttsVoz) || voices.find(v => v.lang.startsWith("es")) || voices[0];
  if (v) u.voice = v;
  u.lang = v ? v.lang : "es-MX";
  u.onstart = () => setEstado("speaking");
  u.onend = () => { speaking = false; busy = false; setEstado(listening ? "listening" : "standby"); reanudarEscucha(); };
  u.onerror = () => { speaking = false; busy = false; setEstado(listening ? "listening" : "standby"); reanudarEscucha(); };
  synth.speak(u);
}

function procesarVoz(texto) {
  if (speaking) return;
  if (Date.now() - finHablaTime < 400) return;
  const n = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const w = cfg.wakeWords.split(",").map(s => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""));
  const wake = extraerDespertar(texto, n, w);

  if (Date.now() - ultimaRespuesta < cfg.followUp * 1000) {
    if (!verificarPassphrase(texto)) { setEstado("listening"); toast("🔒 Bloqueado. Diga la frase de acceso."); return; }
    enviarTexto(texto);
    ultimaRespuesta = Date.now();
    return;
  }

  if (wake) {
    let cmd = wake.cmd;
    if (!cmd) {
      pendientePeticion = Date.now();
      setEstado("listening"); toast("¿Sí? Diga su petición");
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
    if (cfg.escuchaModo === "conversacion" && ahora - ultimaRespuesta < VENTANA_CONVERSACION) {
      if (!verificarPassphrase(texto)) { setEstado("listening"); toast("🔒 Bloqueado. Diga la frase de acceso."); return; }
      enviarTexto(texto);
      ultimaRespuesta = Date.now();
      return;
    }
    if (modo === "libre") {
      if (!verificarPassphrase(texto)) { setEstado("listening"); toast("🔒 Bloqueado. Diga la frase de acceso."); return; }
      enviarTexto(texto);
      ultimaRespuesta = Date.now();
      return;
    }
    if (Date.now() - pendientePeticion < 12000) {
      pendientePeticion = 0;
      if (!verificarPassphrase(texto)) { setEstado("listening"); toast("🔒 Bloqueado. Diga la frase de acceso."); return; }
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
    if (k === "viernes") return ["viernes", "biernes", "bierne", "birne", "virne", "vierne", "viern", "vierns"];
    return [k];
  };
  const cortesias = "(?:\\s*(?:oye\\b|hey\\b|h[eé]y\\b|eh\\b|bien\\b|bueno\\b|buena\\b|buenas\\b|hola\\b|disculpa\\b|perd[oó]n\\w*\\b|jefe\\b|daniel\\b|se[nñ]or\\b|oks?\\b|mmm+\\b)\\s*)?";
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

function hablarLocal(texto) {
  hablar(texto);
}

async function webNavegar(texto) {
  hablarLocal("La navegación web requiere el módulo desktop.");
}

function verificarPassphrase(cmd) {
  if (!cfg.passLock) return true;
  if (passUnlocked && Date.now() - passUnlockTime > cfg.passTimeout * 60000) passUnlocked = false;
  if (passUnlocked) return true;
  const fp = (cfg.passphrase || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
  if (!fp) return true;
  const cn = cmd.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  if (cn.includes(fp)) {
    passUnlocked = true;
    passUnlockTime = Date.now();
    return true;
  }
  return false;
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