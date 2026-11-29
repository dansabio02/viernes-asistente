/* ============================================================
   VIERNES DESKTOP · HABILIDADES WEB — Navegación autónoma
   Permite a Viernes buscar y navegar en internet usando
   el proxy-worker (Cloudflare Workers) para evitar CORS.
   ============================================================ */

/* ── Estado de navegación ── */
let navegando = false;
let ultimaBusqueda = "";

/* ── Buscar en la web (DuckDuckGo HTML ligero) ──
   Devuelve resultados con título, URL y snippet. */
async function buscarWeb(texto, limite = 5) {
  try {
    const q = encodeURIComponent(texto);
    // Usar DuckDuckGo HTML (ligero, sin API key)
    const url = "https://html.duckduckgo.com/html/?q=" + q;
    const r = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const html = await r.text();
    return parsearResultadosDDG(html, limite);
  } catch (e) {
    log("Búsqueda web falló: " + e.message, "warn");
    return [];
  }
}

/* ── Parsear resultados de DuckDuckGo HTML ── */
function parsearResultadosDDG(html, limite) {
  const resultados = [];
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  const resultadosEls = tmp.querySelectorAll(".result");
  for (const el of resultadosEls.slice(0, limite)) {
    const a = el.querySelector(".result__a");
    const snippet = el.querySelector(".result__snippet");
    if (!a) continue;
    resultados.push({
      titulo: a.textContent.trim(),
      url: a.href,
      snippet: snippet ? snippet.textContent.trim() : ""
    });
  }
  return resultados;
}

/* ── Leer contenido de una página web ──
   Extrae el texto principal (títulos y párrafos). */
async function leerPagina(url) {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const html = await r.text();
    return extraerTextoPagina(html);
  } catch (e) {
    log("No se pudo leer página: " + e.message, "warn");
    return "";
  }
}

/* ── Extraer texto legible de HTML ── */
function extraerTextoPagina(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  // Eliminar scripts, estilos, nav, footer, aside
  tmp.querySelectorAll("script, style, nav, footer, aside, header, noscript, iframe").forEach(el => el.remove());
  // Obtener títulos y párrafos
  const partes = [];
  tmp.querySelectorAll("h1, h2, h3, h4, p, li").forEach(el => {
    const t = el.textContent.trim();
    if (t.length > 10) partes.push(t);
  });
  return partes.slice(0, 30).join(" ");
}

/* ── Navegación autónoma principal ──
   Recibe una petición en lenguaje natural, busca en la web
   y devuelve una respuesta sintetizada. */
async function webNavegar(texto) {
  if (navegando) {
    toast("Ya estoy navegando en la web. Espere un momento.");
    return;
  }
  navegando = true;
  ultimaBusqueda = texto;

  try {
    // Indicador visual
    const btnWeb = $("btnWeb");
    if (btnWeb) btnWeb.classList.add("active");

    log("Navegando en la web: " + texto, "ok");
    hablarLocal(tratoInicio("busca") + ", busco en la web: " + texto);

    // 1. Buscar
    const resultados = await buscarWeb(texto, 5);
    if (!resultados || resultados.length === 0) {
      hablarLocal(tratoInicio("busca") + ", no encontré resultados en la web para: " + texto);
      return;
    }

    // 2. Mostrar resultados encontrados
    const lista = resultados.map(r => "- " + r.titulo + ": " + r.snippet.slice(0, 120)).join("\n");
    log("Resultados de búsqueda:\n" + lista, "ok");

    // 3. Leer el primer resultado relevante
    const primero = resultados[0];
    const contenido = await leerPagina(primero.url);
    if (!contenido || contenido.length < 50) {
      hablarLocal(tratoInicio("busca") + ", encontré información pero no pude leer el contenido completo.");
      return;
    }

    // 4. Resumir con Groq (usar el cerebro existente)
    const resumen = await resumirConGroq(texto, contenido, primero.titulo, primero.url);
    hablarLocal(resumen);
    log("Respuesta web: " + resumen, "ok");

  } catch (e) {
    log("Error en navegación web: " + e.message, "error");
    hablarLocal(tratoInicio("busca") + ", hubo un error navegando en la web: " + e.message);
  } finally {
    navegando = false;
    const btnWeb = $("btnWeb");
    if (btnWeb) btnWeb.classList.remove("active");
  }
}

/* ── Resumir contenido web con Groq ── */
async function resumirConGroq(pregunta, contenido, titulo, url) {
  const prompt = "Eres VIERNES, asistente personal. El jefe preguntó: \"" + pregunta + "\"\n\nEncontré esta información en la web (título: " + titulo + ", URL: " + url + "):\n\n" + contenido.slice(0, 3000) + "\n\nResponde de forma natural, breve y útil, como si estuvieras conversando. Si la información no responde directamente, di lo que encontraste. Máximo 3 frases cortas. Idioma: español de México.";
  try {
    const r = await groqChat([{ role: "user", content: prompt }], { effort: "low", temperature: 0.6 });
    return r.trim();
  } catch (e) {
    log("Error resumiendo con Groq: " + e.message, "warn");
    return "Encontré información en la web pero no pude procesarla completamente. El resultado principal es: " + titulo + " — " + url;
  }
}

/* ── Exponer API ── */
window.webNavegar = webNavegar;
window.buscarWeb = buscarWeb;
window.leerPagina = leerPagina;
