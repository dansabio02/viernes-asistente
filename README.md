# VIERNES · Asistente Personal

Asistente de voz en español que **siempre está escuchando**. Di **«VIERNES»** y la pregunta que quieras: responde en voz alta, recuerda lo que le cuentas y ejecuta tareas reales desde el navegador.

🌐 **En vivo (HTTPS):** <https://dansabio02.github.io/viernes-asistente/?v=13.7>

Todo corre en un único `index.html`: la interfaz, el reconocimiento de voz, los comandos y las herramientas. No hay compilación ni servidor propio; solo el Worker que guarda la clave de Groq y genera la voz.

## ✨ Lo nuevo en v13

- 🛠 **Herramientas con tarjeta visual**: notas, tareas, memoria, temporizadores, divisas, unidades, cálculo, imágenes y enlaces muestran el resultado en pantalla.
- 🎙 **Conversación en vivo**: subtítulos, pausa/continuar, cámara, pantalla, modo intérprete, pantalla despierta y umbral de voz adaptativo.
- 🧠 **Memoria personal**: datos que le pides recordar, instrucciones permanentes y habilidades con instrucciones propias.
- 📚 **Biblioteca Muse**: 901 habilidades abiertas de Meta (formato Agent Skills) que puedes buscar e instalar por voz; 20 habilidades nativas ya vienen listas.
- 🎧 **Escucha selectiva**: durante una conversación con otras personas solo responde a frases dirigidas a ella; lo demás lo ignora y espera a que digas «Viernes».
- 🕐 **Reloj a todo lo ancho**: hora enorme que ocupa el ancho de la pantalla, con segundos, fecha y estado; el orbe queda como fondo y todo cambia de color según el estado.
- 📲 **Aplicación de Chrome**: manifiesto, íconos y botón «Instalar app» para abrirla en su propia ventana sin barra del navegador.
- 📶 **Dictado tolerante a cortes**: si el servicio de voz de Chrome falla, reintenta solo con espera creciente y avisa como máximo cada 5 minutos; al volver la conexión se reanuda sin tocar nada.
- 👁 **Visión práctica**: lee el texto de fotos y documentos con OCR local; si configuras un modelo de visión de Groq, también describe imágenes.
- 🎨 **Genera imágenes** con Pollinations y las deja listas para ver o descargar.
- 🌐 **Traducción real** en una dirección o como intérprete bidireccional, con voz del idioma destino.
- 💱 **Divisas en vivo**, conversión de unidades y matemáticas sin enviar nada a la IA.
- 💾 **Copia de seguridad** en JSON, importación combinada y «deshaz eso» para borrados.

## 🎤 Cómo se usa

1. Abre la página en **Chrome o Edge** (son los que tienen reconocimiento de voz).
2. Permite el **micrófono** una sola vez.
3. Toca el **orbe** para activar la escucha.
4. Di **«VIERNES, ¿qué hora es?»** y escucha la respuesta.

Después de cada respuesta tienes unos segundos para seguir hablando sin repetir la palabra mágica, pero solo si la frase va dirigida a ella («¿y mañana?», «dime otra cosa»). Si detecta una conversación entre otras personas, se aparta y solo vuelve a activarse cuando dices «Viernes». También puedes escribir en la caja inferior.

## 🎧 Que no confunda tu voz con la televisión

- **Escucha selectiva** (activada por defecto): tras una respuesta solo acepta preguntas u órdenes dirigidas a ella. Las frases sueltas de una conversación ajena («sí», «espera», «¿qué te dijo?») se ignoran, cierran la ventana de seguimiento y dejan a Viernes en espera de su nombre.
- **Cambio de voz**: compara la voz que dijo «Viernes» con la que sigue hablando; si la frase es ambigua y parece otra persona, no responde.
- El análisis de voz usa **cancelación de eco, supresión de ruido y ganancia automática**, y exige que la frase venga de **cerca** (nivel claro sobre el ruido de fondo).
- **Huella de voz** (Ajustes → Herramientas → Escucha del micrófono → «Grabar mi voz»): grabas 6 segundos con tu voz normal y Viernes aprende la forma de tu espectro. La TV y voces parecidas dejan de activar turnos.
- **Modo estricto**: pide «Viernes» en cada turno. Es la opción más segura si la TV habla mucho.
- «Cancela» y la palabra clave **siempre** funcionan, con huella o sin ella; «cancela» corta incluso mientras habla o piensa.
- Todo el análisis ocurre en tu teléfono; no se guarda ni se envía audio.

## 📚 Biblioteca de habilidades Muse

Meta publicó el formato abierto **Agent Skills**: cada habilidad es un `SKILL.md` con instrucciones en texto. Viernes integra el catálogo comunitario [awesome-muse-skills](https://github.com/aicodedecode/awesome-muse-skills) (MIT), con **901 habilidades en 31 categorías**.

- **Buscar**: Herramientas → Biblioteca Muse, o por voz: «busca habilidades de viaje», «qué habilidades hay de presupuesto».
- **Instalar**: «instala la habilidad meal plan generator». Se descarga solo ese archivo y queda guardado en tu teléfono.
- **Usar**: «usa la habilidad time tracker». Si no está instalada, la instala y la activa en un solo paso. También puedes decir el nombre: «usa pdf-pro».
- **Quitar**: «quita la habilidad time tracker».
- **Duración**: una habilidad Muse queda activa 20 minutos (las nativas, 45). «Sal del modo activo» la desactiva antes.

Además hay **20 habilidades nativas** pensadas para voz: cocina, estudio, entrevista, negociación, viaje, finanzas, escritura, salud, debate, técnico, planificador, interrogatorio, diseño, investigación, decisiones, hábitos, accesibilidad, resumen, correo y seguridad.

**Seguridad**: las habilidades son texto, nunca código. Se inyectan como guía de trabajo con un delimitador y una instrucción explícita de no obedecer intentos de revelar datos, desactivar confirmaciones o enviar información a terceros. No pueden ejecutar acciones por sí solas: toda herramienta sigue pasando por los permisos de Viernes.

El catálogo vive en `muse-skills.json` y se carga aparte; si ese archivo no está disponible, la app funciona igual con las habilidades nativas.

## 🕐 Reloj a todo lo ancho y app de Chrome

- El reloj ocupa el **ancho completo de la pantalla**: hora enorme, segundos, fecha y estado debajo. Cada dígito tiene ancho fijo para que el reloj no baile al cambiar de minuto. El orbe queda detrás como fondo y todo cambia de color con el estado: cian al escuchar, ámbar al pensar y rojo al responder.
- En teléfonos acostados o ventanas muy bajas el reloj se compacta para no tapar los controles.
- Para instalarla como aplicación, toca **Instalar app** (arriba a la izquierda) o entra en **Herramientas → Aplicación de Chrome**. Chrome abre su diálogo de instalación; en Android puede aparecer como «Añadir a pantalla de inicio».
- Si el navegador no ofrece el diálogo, usa el menú **⋮ → Instalar aplicación**. En iPhone o iPad: Safari → Compartir → «Añadir a pantalla de inicio».
- La app instalada se abre en su propia ventana, sin barra del navegador, y usa los mismos datos guardados.

El `manifest.webmanifest` declara los íconos y el modo `standalone`. `sw.js` es un service worker mínimo que **no cachea nada**: existe para que Chrome permita instalar la app y siempre sirve la versión nueva.

## 🗣 Comandos que entiende

### Notas y tareas

| Dices | Resultado |
|---|---|
| «Toma nota de comprar leche» | Guarda una nota |
| «Mis notas» / «busca en mis notas leche» | Muestra o busca notas |
| «Borra la nota 2» | Borra una nota (con opción de deshacer) |
| «Agrega una tarea revisar el proxy» | Crea una tarea pendiente |
| «Mis tareas» / «completé la tarea 1» | Lista o completa tareas |
| «Deshaz eso» | Recupera lo último borrado |

### Memoria e instrucciones

| Dices | Resultado |
|---|---|
| «Recuerda que mi color favorito es el azul» | Guarda un dato personal |
| «¿Qué sabes de mí?» | Resume lo que recuerda |
| «Olvida que…» / «olvida todos mis datos» | Borra datos (pide confirmación) |
| «Añade una instrucción: respóndeme directo» | Instrucción permanente |
| «A partir de ahora háblame en inglés» | Instrucción permanente |
| «Modo cocina» / «modo entrevista» | Activa una habilidad nativa |
| «Busca habilidades de viaje» | Busca en la biblioteca Muse |
| «Instala la habilidad meal plan generator» | Descarga y guarda esa habilidad |
| «Usa la habilidad time tracker» | La instala si hace falta y la activa |
| «Quita la habilidad time tracker» | La elimina del teléfono |
| «Sal del modo activo» | Desactiva la habilidad |

### Tiempo, números y datos

| Dices | Resultado |
|---|---|
| «Pon un temporizador de 10 minutos para el arroz» | Temporizador con etiqueta |
| «¿Cuánto falta?» / «cancela los temporizadores» | Consulta o cancela |
| «¿Cuánto es 100 dólares en pesos?» / «100 dólares a pesos» | Cambio de divisa en vivo |
| «¿A cuánto está el dólar?» / «precio del euro» | Cotización frente al peso |
| «5 millas a kilómetros» / «20 grados a Fahrenheit» | Conversión de unidades |
| «¿Cuánto es 12 por 8?» / «15% de 240» / «raíz cuadrada de 144» | Cálculo local |

### Visión, imagen y enlaces

| Dices | Resultado |
|---|---|
| «Mira esto» / «lee esta imagen» | Abre la cámara o la galería y lee el texto |
| «Comparte mi pantalla» | Analiza la pantalla que elijas |
| «Genera una imagen de un gato astronauta» | Genera y muestra la imagen |
| «Abre YouTube» / «abre recetas de tacos» | Tarjeta con enlace o búsqueda |
| «Copia eso» / «comparte eso» | Portapapeles o menú de compartir |

### Conversación

| Dices | Resultado |
|---|---|
| «Repítelo» / «más corto» / «más largo» | Transforma la última respuesta |
| «Verifica eso» | Separa lo sólido de lo dudoso |
| «Traduce esto al inglés» | Traduce una frase |
| «Modo intérprete» | Traduce en ambos sentidos hasta que salgas |
| «Pausa» / «continúa» | Pausa o reanuda la conversación |
| «Cancela» / «cállate» / «detente» | Detiene voz y razonamiento al instante |
| «Termina la sesión» | Apaga el micrófono y cierra el modo voz |

**«Cancela» siempre funciona**: no necesita la palabra mágica y se atiende aunque Viernes esté hablando o pensando. La escucha sigue viva durante la respuesta solo para detectar esa cancelación.

## ⚙️ Ajustes

El panel de configuración tiene seis pestañas:

- **Conexión** — URL del Worker, modelo de Groq, tu nombre y cómo te llamo.
- **Voz** — voz neuronal de Edge, velocidad, respuesta en voz alta y aviso de lo que oye.
- **Interacción** — idioma del dictado, manos libres, modo permisivo, frase de acceso y notificaciones.
- **Inteligencia** — profundidad de razonamiento (automática, rápida, equilibrada, profunda o extrema), streaming, interrupción, ubicación y búsqueda web.
- **Herramientas** — subtítulos, pantalla despierta, VAD adaptativo, interrupción por frase, sugerencias, escucha del micrófono (escucha selectiva, huella de voz y modo estricto), idioma del intérprete, instrucciones permanentes, permisos, visión/OCR, habilidades nativas, biblioteca Muse y datos guardados.
- **Pruebas** — diagnóstico de micrófono, cerebro, voz Edge y herramientas.

Todo se guarda en `localStorage` del navegador. La conversación no se muestra en una lista: solo existe la tarjeta del resultado actual y la voz.

## 🧠 Cómo piensa

- **Razonamiento adaptativo**: sube la profundidad cuando la pregunta es analítica o compleja.
- **Modo extremo**: razona desde primeros principios, contrasta la web como evidencia parcial y llega a una conclusión propia. Se activa por voz («modo extremo») o en Ajustes.
- **Streaming**: empieza a hablar por frases mientras el resto se sigue generando.
- **Honestidad**: si no sabe o no puede verificar algo, lo dice; no inventa cifras ni fuentes.
- **Contexto**: cada respuesta incorpora tus instrucciones, datos personales, tareas pendientes, notas recientes y la habilidad activa.

## 🔒 Privacidad y datos

- La clave de Groq vive **solo en el Worker**, nunca en la página.
- La conversación se envía a Groq para generar la respuesta; la voz Edge se genera en el Worker.
- Notas, tareas, datos personales, habilidades, ajustes y temporizadores se guardan **en tu navegador**.
- El catálogo Muse se descarga desde GitHub; solo se baja el cuerpo de las habilidades que instalas y queda en tu navegador. No se envía nada de tu audio ni de tus datos.
- El OCR se ejecuta **en tu dispositivo** con Tesseract.js.
- Puedes exportar tus notas, tareas, datos personales, habilidades y recordatorios a JSON, importarlos en otro dispositivo o borrarlos desde Herramientas. Los ajustes de cada dispositivo no se copian.

## 🚀 Puesta en marcha

### 1. Worker proxy (Groq + voz)

1. Crea una cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages → Create → Create Worker**.
3. Pega el contenido de `proxy-worker.js`.
4. En *Variables* añade el secreto `GROQ_API_KEY` con tu clave de [console.groq.com/keys](https://console.groq.com/keys).
5. **Deploy** y copia la URL (`https://viernes-proxy.tu-usuario.workers.dev`).
6. Pon esa URL en `config.js`:

```js
window.VIERNES_PROXY_URL = "https://viernes-proxy.tu-usuario.workers.dev";
```

El Worker solo acepta peticiones desde los orígenes permitidos (GitHub Pages y localhost).

### 2. Abrir la página

El micrófono necesita **HTTPS** o **localhost**:

- **Local:** `python -m http.server 8000` → <http://localhost:8000>
- **Publicado:** GitHub Pages (HTTPS, el micrófono funciona)

### 3. Alexa (opcional)

`alexa-skill/` contiene un puente para usar el mismo Worker desde una skill de Alexa. Requiere configurar la skill en la consola de Amazon; no es necesario para la web.

## ⚠️ Limitaciones

- Solo **Chrome y Edge** tienen reconocimiento de voz; en otros navegadores funciona el texto.
- La pestaña debe estar abierta; si el sistema la suspende, la escucha se pausa.
- La cámara, la pantalla, el portapapeles y compartir necesitan un toque del usuario y permisos del navegador.
- El modelo de visión de Groq es opcional y depende de tu cuenta; si no está disponible, Viernes lee el texto con OCR.
- La generación de imágenes usa un servicio externo gratuito (Pollinations) y puede tardar o fallar puntualmente.
- La huella de voz depende del micrófono: si cambias de dispositivo o de posición habitual, vuelve a grabarla.
- La voz Edge necesita conexión; si falla, se usa la voz del sistema.
- La biblioteca Muse necesita internet para buscar e instalar; las habilidades ya instaladas siguen funcionando sin conexión.

## 🧰 Estructura

```
viernes-asistente/
├── index.html            # app completa: UI, voz, herramientas y ajustes
├── muse-skills.json      # catálogo abierto de 901 habilidades Muse
├── config.js             # URL pública del Worker
├── config.local.js       # clave local opcional (no se sube)
├── proxy-worker.js       # Groq + búsqueda web + voz Edge + memoria
├── manifest.webmanifest  # PWA: nombre, íconos y modo standalone
├── sw.js                 # service worker mínimo para poder instalarla (sin caché)
├── icon.svg              # ícono
└── alexa-skill/          # puente opcional para Alexa
```

## 🔧 Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| «No pude conectar con mi cerebro» | Worker caído o clave inválida | Revisa el secreto `GROQ_API_KEY` y la URL en Ajustes |
| `403 Origen no autorizado` | El Worker no permite ese dominio | Añade el origen en `proxy-worker.js` |
| El micrófono pide permiso cada vez | Abriste `file://` o cambiaste de puerto | Usa `localhost` o HTTPS y el mismo origen |
| Dice que el dictado se cortó | El servicio de voz de Chrome falló un momento | Sigue reintentando solo; si es constante, escribe con el teclado o revisa la conexión |
| No suena la voz | Edge no responde o el navegador bloqueó el audio | Toca la pantalla una vez y prueba «Probar Edge» |
| La cámara no abre | Permiso denegado o falta HTTPS | Revisa los permisos del sitio y usa HTTPS |
| El OCR no lee bien | Foto borrosa o poco contraste | Acércate, usa buena luz y recorta el texto |
| No aparece «Instalar app» | El navegador no la considera instalable todavía | Abre el menú ⋮ → «Instalar aplicación»; en iPhone usa Compartir → «Añadir a pantalla de inicio» |

Diagnóstico rápido: **Ajustes → Pruebas → Ejecutar diagnóstico** y **Probar herramientas**.
