/* VIERNES · Alexa Skill
   Recibe la pregunta ya transcrita por Alexa, la manda al Worker de
   Cloudflare (Groq) con memoria y devuelve la respuesta para que Alexa
   la lea. Uso personal: no requiere certificación. */

const Alexa = require("ask-sdk-core");
const AWS = require("aws-sdk");
const CFG = require("./config");
const { SYSTEM_PROMPT } = require("./prompt");

const MAX_MEM = 10;

/* ── Memoria ─────────────────────────────────────────────────────────────
   DynamoDB si está disponible; si no (sin permisos, sin tabla, sin red),
   la skill sigue funcionando con memoria temporal en el contenedor.
   La tabla se prepara en segundo plano para no gastar los 8 s de Alexa. */
const memoryStore = new Map();
let tableReady = false;
let tableChecked = false;

function userIdOf(requestEnvelope) {
  try {
    return requestEnvelope.context.System.user.userId;
  } catch (e) {
    return "anon";
  }
}

function prepararTabla() {
  if (tableChecked) return;
  tableChecked = true;
  (async function () {
    const db = new AWS.DynamoDB({ apiVersion: "2012-08-10" });
    try {
      try {
        await db.describeTable({ TableName: CFG.tableName }).promise();
        tableReady = true;
        return;
      } catch (e) {
        if (e.code !== "ResourceNotFoundException") throw e;
      }
      await db.createTable({
        AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
        KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
        TableName: CFG.tableName
      }).promise();
      await db.waitFor("tableExists", { TableName: CFG.tableName }).promise();
      tableReady = true;
      console.log("Tabla DynamoDB lista: " + CFG.tableName);
    } catch (e) {
      console.log("DynamoDB no disponible (" + ((e && e.code) || "") + " " +
        ((e && e.message) || e) + "); uso memoria temporal");
    }
  })();
}
prepararTabla();

const docClient = new AWS.DynamoDB.DocumentClient({ convertEmptyValues: true });

const persistenceAdapter = {
  async getAttributes(requestEnvelope) {
    const id = userIdOf(requestEnvelope);
    if (tableReady) {
      try {
        const data = await docClient.get({
          Key: { id: id },
          TableName: CFG.tableName,
          ConsistentRead: true
        }).promise();
        if (data && data.Item && data.Item.attributes) return data.Item.attributes;
        return {};
      } catch (e) {
        console.log("DynamoDB get falló: " + ((e && e.message) || e));
      }
    }
    return memoryStore.get(id) || {};
  },

  async saveAttributes(requestEnvelope, attributes) {
    const id = userIdOf(requestEnvelope);
    memoryStore.set(id, attributes);
    if (!tableReady) return;
    try {
      await docClient.put({
        Item: { id: id, attributes: attributes },
        TableName: CFG.tableName
      }).promise();
    } catch (e) {
      console.log("DynamoDB put falló: " + ((e && e.message) || e));
    }
  },

  async deleteAttributes(requestEnvelope) {
    const id = userIdOf(requestEnvelope);
    memoryStore.delete(id);
    if (!tableReady) return;
    try {
      await docClient.delete({
        Key: { id: id },
        TableName: CFG.tableName
      }).promise();
    } catch (e) {
      console.log("DynamoDB delete falló: " + ((e && e.message) || e));
    }
  }
};

/* Deja el texto listo para que Alexa lo pronuncie: sin markdown,
   sin URLs, sin emojis y con un límite sano de duración. */
function limpiarParaVoz(texto) {
  let t = String(texto || "");
  t = t.replace(/```[\s\S]*?```/g, " ");
  t = t.replace(/https?:\/\/\S+/g, " ");
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  t = t.replace(/[*_#`>~]/g, "");
  t = t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "");
  t = t.replace(/\s+/g, " ").trim();
  if (t.length > 750) {
    let corte = t.slice(0, 750);
    const punto = corte.lastIndexOf(". ");
    if (punto > 400) corte = corte.slice(0, punto + 1);
    t = corte;
  }
  return t || "No supe qué responder.";
}

function escaparSSML(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* Plan B para runtimes sin fetch (Node 16 o anterior). */
function httpPostJson(url, headers, payload, timeoutMs) {
  return new Promise(function (resolve, reject) {
    const u = new URL(url);
    const lib = u.protocol === "http:" ? require("http") : require("https");
    const body = JSON.stringify(payload);
    const req = lib.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || (u.protocol === "http:" ? 80 : 443),
        path: u.pathname + u.search,
        method: "POST",
        headers: Object.assign(
          { "Content-Length": Buffer.byteLength(body) },
          headers
        )
      },
      function (res) {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", function (c) { data += c; });
        res.on("end", function () { resolve({ status: res.statusCode, text: data }); });
      }
    );
    req.on("error", reject);
    req.setTimeout(timeoutMs, function () { req.destroy(new Error("tiempo agotado")); });
    req.write(body);
    req.end();
  });
}

async function preguntarAlCerebro(texto, memoria) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = setTimeout(function () {
    if (ctrl) { try { ctrl.abort(); } catch (e) {} }
  }, CFG.timeoutMs);

  const headers = { "Content-Type": "application/json" };
  if (CFG.origin) headers["Origin"] = CFG.origin;
  if (CFG.token) headers["X-Viernes-Token"] = CFG.token;

  const payload = {
    model: CFG.model,
    messages: [{ role: "system", content: SYSTEM_PROMPT }]
      .concat(memoria)
      .concat([{ role: "user", content: texto }]),
    temperature: 0.6,
    max_tokens: CFG.maxTokens,
    reasoning_effort: "low"
  };

  try {
    let status, raw;
    if (typeof fetch === "function") {
      const resp = await fetch(CFG.proxy, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      });
      status = resp.status;
      raw = await resp.text();
    } else {
      const r = await httpPostJson(CFG.proxy, headers, payload, CFG.timeoutMs);
      status = r.status;
      raw = r.text;
    }

    if (status < 200 || status >= 300) {
      throw new Error("HTTP " + status + (raw ? " · " + raw.slice(0, 120) : ""));
    }

    const j = JSON.parse(raw);
    const out = j && j.choices && j.choices[0] && j.choices[0].message
      && j.choices[0].message.content;
    const limpio = String(out || "").trim();
    if (!limpio) throw new Error("respuesta vacía");
    return limpio;
  } finally {
    clearTimeout(timer);
  }
}

function leerMemoria(attrs) {
  const m = attrs && Array.isArray(attrs.mem) ? attrs.mem : [];
  return m
    .filter(function (x) {
      return x && (x.role === "user" || x.role === "assistant") && typeof x.content === "string";
    })
    .slice(-MAX_MEM);
}

async function cargarMemoria(handlerInput) {
  try {
    const attrs = (await handlerInput.attributesManager.getPersistentAttributes()) || {};
    return leerMemoria(attrs);
  } catch (e) {
    console.log("Memoria no disponible: " + ((e && e.message) || e));
    return [];
  }
}

async function guardarMemoria(handlerInput, texto, respuesta) {
  try {
    const attrs = (await handlerInput.attributesManager.getPersistentAttributes()) || {};
    let mem = leerMemoria(attrs);
    mem.push({ role: "user", content: texto });
    mem.push({ role: "assistant", content: respuesta });
    if (mem.length > MAX_MEM) mem = mem.slice(-MAX_MEM);

    handlerInput.attributesManager.setPersistentAttributes(
      Object.assign({}, attrs, { mem: mem, ultima: Date.now() })
    );
    await handlerInput.attributesManager.savePersistentAttributes();
  } catch (e) {
    console.log("No pude guardar memoria: " + ((e && e.message) || e));
  }
}

const LaunchRequestHandler = {
  canHandle(h) {
    return Alexa.getRequestType(h.requestEnvelope) === "LaunchRequest";
  },
  handle(h) {
    return h.responseBuilder
      .speak("Te escucho, " + CFG.trato + ". Di: pregúntale, y luego tu pregunta.")
      .reprompt("Di: pregúntale, y luego tu pregunta.")
      .withShouldEndSession(false)
      .getResponse();
  }
};

const PreguntarIntentHandler = {
  canHandle(h) {
    return Alexa.getRequestType(h.requestEnvelope) === "IntentRequest"
      && Alexa.getIntentName(h.requestEnvelope) === "PreguntarIntent";
  },
  async handle(h) {
    const texto = String(Alexa.getSlotValue(h.requestEnvelope, "pregunta") || "").trim();
    if (!texto) {
      return h.responseBuilder
        .speak("No te entendí. Di: pregúntale, y luego tu pregunta.")
        .reprompt("Di: pregúntale, y luego tu pregunta.")
        .withShouldEndSession(false)
        .getResponse();
    }

    try {
      const memoria = await cargarMemoria(h);
      const respuesta = await preguntarAlCerebro(texto, memoria);
      await guardarMemoria(h, texto, respuesta);

      return h.responseBuilder
        .speak(escaparSSML(limpiarParaVoz(respuesta)))
        .reprompt("¿Algo más?")
        .withShouldEndSession(false)
        .getResponse();
    } catch (e) {
      console.log("Error Viernes: " + ((e && e.stack) || e));
      const msg = e && e.name === "AbortError"
        ? "Estoy tardando demasiado. Intenta con una pregunta más corta."
        : "No pude conectar con mi cerebro ahora mismo.";
      return h.responseBuilder
        .speak(msg)
        .reprompt("¿Algo más?")
        .withShouldEndSession(false)
        .getResponse();
    }
  }
};

const AyudaHandler = {
  canHandle(h) {
    return Alexa.getRequestType(h.requestEnvelope) === "IntentRequest"
      && Alexa.getIntentName(h.requestEnvelope) === "AMAZON.HelpIntent";
  },
  handle(h) {
    return h.responseBuilder
      .speak("Soy Viernes. Di: pregúntale, y luego tu pregunta. Por ejemplo: pregúntale qué clima hace.")
      .reprompt("Di: pregúntale, y luego tu pregunta.")
      .withShouldEndSession(false)
      .getResponse();
  }
};

const SalirHandler = {
  canHandle(h) {
    if (Alexa.getRequestType(h.requestEnvelope) !== "IntentRequest") return false;
    const n = Alexa.getIntentName(h.requestEnvelope);
    return n === "AMAZON.StopIntent" || n === "AMAZON.CancelIntent";
  },
  handle(h) {
    return h.responseBuilder
      .speak("Hasta luego, " + CFG.trato + ".")
      .withShouldEndSession(true)
      .getResponse();
  }
};

const FallbackHandler = {
  canHandle(h) {
    return Alexa.getRequestType(h.requestEnvelope) === "IntentRequest"
      && Alexa.getIntentName(h.requestEnvelope) === "AMAZON.FallbackIntent";
  },
  handle(h) {
    return h.responseBuilder
      .speak("No te entendí. Di: pregúntale, y luego tu pregunta.")
      .reprompt("Di: pregúntale, y luego tu pregunta.")
      .withShouldEndSession(false)
      .getResponse();
  }
};

const SessionEndedHandler = {
  canHandle(h) {
    return Alexa.getRequestType(h.requestEnvelope) === "SessionEndedRequest";
  },
  handle(h) {
    return h.responseBuilder.getResponse();
  }
};

const ErrorHandler = {
  canHandle() { return true; },
  handle(h, e) {
    console.log("Error no controlado: " + ((e && e.stack) || e));
    return h.responseBuilder
      .speak("Algo salió mal. Intenta de nuevo.")
      .reprompt("¿Algo más?")
      .withShouldEndSession(false)
      .getResponse();
  }
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    PreguntarIntentHandler,
    AyudaHandler,
    SalirHandler,
    FallbackHandler,
    SessionEndedHandler
  )
  .addErrorHandlers(ErrorHandler)
  .withPersistenceAdapter(persistenceAdapter)
  .lambda();
