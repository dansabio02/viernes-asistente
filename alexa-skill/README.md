# VIERNES en un Amazon Echo (skill puente)

Esta carpeta conecta un **Echo Dot** con el cerebro de VIERNES. Alexa pone el
micrófono, el reconocimiento de voz y el altavoz; tu Worker de Cloudflare pone
Groq, la personalidad, la memoria y el razonamiento.

> **No** reemplaza a Alexa. La palabra de activación sigue siendo **"Alexa"**.
> No hay escucha continua ni interrupción tipo Gemini Live. Es un puente de
> una pregunta por turno, pensado para uso personal.

## Qué necesitas

- Una cuenta de Amazon (la misma del Echo).
- Un Echo Dot conectado a esa cuenta y configurado en **español (MX o US)**.
- El Worker de VIERNES ya desplegado (`config.js` apunta a él).
- 15–20 minutos.

## Estado (probado)

- Worker responde **HTTP 200** con `Origin: https://dansabio02.github.io` en ~1.0 s.
- Handler completo (Launch + PreguntarIntent) responde en **~1.2 s**, muy por
  debajo del límite de 8 s de Alexa.
- La memoria usa DynamoDB si está disponible. Si falla (sin permisos, sin tabla),
  cae a memoria temporal y **la skill sigue respondiendo** en vez de caerse.

## Paso 1 · Crear la cuenta de desarrollador (gratis)

1. Entra en <https://developer.amazon.com/alexa/console/ask>.
2. Inicia sesión con **la misma cuenta de Amazon** que usa el Echo.
3. Acepta el acuerdo de desarrollador. Te pedirá nombre, dirección y un
   teléfono; verifica el correo y el código por SMS.
4. No hace falta cuenta de AWS: al crear la skill elige **Alexa-hosted**.

El registro es gratuito. Si te pide un método de pago, es solo verificación de
identidad; no se cobra por una skill personal.

## Paso 2 · Crear la skill

1. **Create Skill**.
2. Nombre: `Viernes Asistente`.
3. Idioma: **Spanish (MX)**.
   - Si tu Echo está configurado en **Spanish (US)**, añade también el locale
     `es-US` y pega el mismo interaction model allí.
4. Modelo: **Custom**.
5. Hosting: **Alexa-hosted (Node.js)**.
6. Plantilla: **Start from Scratch** → **Create Skill**.

## Paso 3 · Invocación e intenciones

1. En **Build → Invocation**, escribe `viernes asistente`.
   - "Viernes" sola probablemente la rechacen por ser una palabra común
     (día de la semana). Por eso el nombre de dos palabras.
2. En **Build → JSON Editor**, borra todo y pega el contenido de
   [`interaction-model.json`](./interaction-model.json).
3. **Save Model** → **Build Model**.
4. Comprueba en **Build → Intents** que existe `PreguntarIntent` con el slot
   `pregunta` de tipo `AMAZON.SearchQuery`.

## Paso 4 · Pegar el código

1. Ve a la pestaña **Code**.
2. Reemplaza `index.js` por el de esta carpeta.
3. Crea `config.js` y `prompt.js` con el contenido de esta carpeta.
4. En `package.json`, deja las dependencias tal cual (Alexa-hosted las instala).
5. **Save** → **Deploy**.

Si tu consola no tiene Node 18 o superior, cambia el runtime a Node 18/20 en
**Code → Runtime**. El código usa `fetch` nativo.

## Paso 5 · Probar y activar en el Echo

1. En la pestaña **Test**, cambia el desplegable a **Development**.
2. Escribe o di: `abre viernes asistente`.
3. Debe responder: *"Te escucho, Señor. Di: pregúntale, y luego tu pregunta."*
4. Luego: `pregúntale qué es la fotosíntesis`.
5. En la app de Alexa → **Skills → Tus skills → Dev** → habilita
   **Viernes Asistente**. En el Echo di:
   `Alexa, abre Viernes Asistente`.

## Cómo se usa

```
Tú:    Alexa, abre Viernes Asistente
Echo:  Te escucho, Señor. Di: pregúntale, y luego tu pregunta.
Tú:    pregúntale qué clima hace en Guayaquil
Echo:  <respuesta de Viernes>
Echo:  ¿Algo más?
Tú:    pregúntale cuánto es 18 por ciento de 2500
```

La sesión se mantiene unos segundos entre turnos. Cuando se cierra, hay que
volver a decir "Alexa, abre Viernes Asistente".

## Límites reales

| Tema | Realidad |
|---|---|
| Wake word | Siempre "Alexa"; no se puede cambiar |
| Escucha continua | No existe en skills |
| Interrupción | La controla Alexa, no la skill |
| Voz | La de Alexa (Lupe en es-MX), no Edge Dalia |
| Ubicación | Dirección registrada del Echo, no GPS |
| Tiempo de respuesta | Alexa corta a los 8 s; el código aborta a 6.5 s |
| Memoria entre sesiones | DynamoDB si está; si no, solo durante la conversación |

## Origen del Worker (importante)

Tu Worker tiene `VIERNES_ORIGIN` configurado y devuelve **403 “Origen no autorizado”**
a cualquier petición sin el `Origin` correcto. La skill lo resuelve enviando
`Origin: https://dansabio02.github.io` (está en `config.js` → `origin`).

- Si algún día cambias el dominio de GitHub Pages, actualiza `config.js`.
- Es una identificación débil (cualquiera puede falsificar un `Origin`). Para
  cerrarlo de verdad, usa el token de la sección siguiente y, en el Worker,
  permite el paso cuando `X-Viernes-Token` sea válido, sin mirar el origen.

## Seguridad (recomendado)

El Worker hoy acepta peticiones sin token. Para que nadie más consuma tu Groq:

1. En el Worker, añade la variable secreta `VIERNES_SKILL_TOKEN`.
2. Rechaza las peticiones que no traigan `X-Viernes-Token` igual al secreto
   (solo para la ruta POST de Groq).
3. Pon el mismo valor en `config.js` → `token`.

Mientras no lo hagas, deja `token: ""`.

## Problemas frecuentes

- **"No entiendo"**: el Echo está en inglés. Cámbialo a español en la app.
- **La skill no aparece**: en la app, Skills → Tus skills → Dev.
- **Tarda y falla**: el Worker está haciendo búsqueda web o razonamiento alto;
  baja `maxTokens` o revisa la latencia del Worker.
- **No responde**: revisa **Code → CloudWatch Logs** y que el Worker responda
  un POST en `/` con HTTP 200.
- **Responde pero olvida lo anterior**: DynamoDB no está disponible. La skill
  funciona igual; la memoria solo dura mientras el contenedor esté caliente.
