# VIERNES · Asistente Personal

Asistente de voz en español que **escucha de forma discreta**. Di **«VIERNES»** y la pregunta que quieras: responde en voz alta, recuerda lo que le cuentas y ejecuta tareas reales desde el navegador.

🌐 **En vivo (HTTPS):** <https://dansabio02.githubio/viernes-asistente/?v=16.31>

Todo corre en un único `index.html`: la interfaz, el reconocimiento de voz, los comandos y las herramientas. No hay compilación ni servidor propio; solo el Worker que guarda las claves, genera la voz y emite tokens efímeros para Gemini Live.

## ✨ Lo nuevo en v16.31

- ☁️ **Carrito en la nube (Browser Run)**: nuevo endpoint `POST /cart/add` en el Worker que abre un navegador real en Cloudflare (CDP), navega a la URL del producto, localiza el botón «Añadir al carrito» por su texto y lo pulsa — como hace un agente con navegador. La herramienta `carrito_nube` del agente lo usa, y `agregar_carrito` lo intenta automáticamente cuando no hay enlace directo: **directo → nube → página/botón mágico**.
- 🔐 **Apagado hasta que tú lo configures** (sin coste ni sorpresa): sin secretos responde `no_configurado` y Viernes sigue con el enlace directo o la página lista. Para activarlo: (1) activa **Browser Run** en tu cuenta de Cloudflare (el dashboard te dice si tu plan lo incluye), (2) crea un token API con permiso **Browser Run – Edit**, (3) añade los secretos `CF_ACCOUNT_ID` y `CF_API_TOKEN` al Worker (recomendado también `VIERNES_ORIGIN` con tu origen de GitHub Pages), y (4) redespliega `proxy-worker.js`. Esto incluye además los plazos de la v16.20.
- ⚠️ **Límites honestos**: el navegador es anónimo y de centro de datos — las tiendas pueden pedir inicio de sesión o mostrar captchas (Amazon es especialmente agresivo), en cuyo caso Viernes lo dice y deja la página lista o el botón mágico. Nunca se piden tus contraseñas ni se paga nada automáticamente: el pago y los datos de envío quedan fuera, siempre en tus manos.
- ✅ **Probado**: cadena directo→nube con el Worker simulado (añadido en la nube), respuesta honesta sin configurar, sintaxis de página y Worker verificada, y producción en v16.31 sin errores.

## ✨ Lo nuevo en v16.30

- 🛒 **`agregar_carrito` con las tres vías posibles**: (1) **enlace directo** cuando la tienda lo soporta — lee la página del producto y construye el permalink de Shopify (`/cart/ID:1`) o de WooCommerce (`?add-to-cart=ID`), que añade el producto al abrirse; (2) si no existe, abre la **búsqueda o página del producto** lista para tocar; (3) **`boton_carrito`**: instala en tus marcadores un botón mágico que, con un toque tuyo ya en la página del producto, pulsa «Añadir al carrito» en cualquier tienda.
- 🗣️ **Por voz directo**: «agrega los zapatos al carrito» / «añade al carrito esto» va directo a la herramienta, sin pasar por el agente completo.
- 🧱 **El límite, claro**: por seguridad del navegador (cross-origin), **ninguna página —ni Viernes ni ningún agente web— puede tocar botones dentro de otra página**; aplica a todas las tiendas, no solo Amazon/Mercado Libre. Tampoco puede iniciar sesión ni pagar por ti. Por eso el flujo es: Viernes busca y abre, el enlace directo añade cuando la tienda lo permite, y el toque final (o el botón mágico) lo haces tú ya dentro de la tienda.
- ✅ **Probado**: enlace `/cart/ID:1` construido desde una página simulada, respaldo con búsqueda de Amazon, botón mágico instalado en tarjeta con su `javascript:` listo, y orden de voz «agrega… al carrito». Sin cambios en endpoints ni en el Worker.

## ✨ Lo nuevo en v16.29

- 🔗 **«Abre la página de…» ya no falla**: el enrutado limpiaba mal las peticiones parafraseadas («abre la página de YouTube **para el usuario**» empezaba por «la» y caía al cerebro, que decía que no podía). Ahora limpia el relleno y detecta sitios conocidos (YouTube, Google, Maps, Amazon, Mercado Libre…) **en cualquier posición**, con búsqueda cuando hay consulta («abre YouTube, recetas de tacos» → resultados de YouTube; «abre Amazon, zapatos rojos» → búsqueda en Amazon MX).
- 🛒 **Carrito, con honestidad**: ningún agente puede pulsar «añadir al carrito» ni pagar dentro de Amazon/Mercado Libre — son páginas ajenas, con tu sesión e inicio de sesión. Lo que Viernes sí hace: buscar el producto, abrir la búsqueda o la página del producto y dejarte el enlace listo en la tarjeta para que lo toques tú. Tanto el prompt de Live como el del agente lo tienen explícito para que nunca prometa lo imposible.
- ✅ **Probado**: parafraseo a YouTube por toolIntent y por voz clásica, búsquedas en YouTube y Amazon por ambos caminos, y el agente abriendo Amazon con búsqueda. Sin cambios en endpoints ni en el Worker.

## ✨ Lo nuevo en v16.28

- 🌐 **El agente abre páginas web y actúa en ellas**: `abrir_pagina` deja el enlace en una tarjeta tocable (sitios conocidos, URLs directas o búsqueda en Google; y con búsqueda integrada en YouTube, Google y Maps — «abre YouTube y busca recetas de tacos» abre la búsqueda, no solo la portada).
- 📖 **`leer_pagina`**: lee el contenido en texto de una URL (vía lector web, con respaldo de lectura directa) para poder resumirlo, buscar datos o encadenar pasos: buscar → abrir → leer → resumir → guardar nota, todo en un encargo.
- 🛠️ **Más herramientas del agente**: copiar al portapapeles, compartir, descargar archivos, generar imágenes, abrir la cámara para analizar lo que ve, crear eventos de agenda con fecha/hora y completar tareas por número o por texto.
- 🔁 **Encargos más largos**: hasta **8 pasos** por encargo (antes 6) y 60 segundos de presupuesto cuando el agente trabaja desde la voz en vivo.
- ✅ **Probado**: abrir YouTube con búsqueda (URL de resultados en el paso), lectura de página simulada con su texto llegando al agente, crear evento + crear/completar tarea por texto, y guardas sin red. Sin cambios en endpoints ni en el Worker.

## ✨ Lo nuevo en v16.27

- 🤖 **Viernes ahora es un agente**: con «**agente, …**» o «**encárgate de …**» trabaja por pasos (razona → usa una herramienta → observa el resultado) hasta completar encargos de varios pasos: revisar la agenda y crear lo que falte, preparar el día con clima y tareas, buscar información y dejarlo resumido, etc. En Gemini Live basta pedirlo en lenguaje natural: el modelo delega la petición tal cual al modo agente.
- 🛠️ **Herramientas del agente** (solo locales y seguras, nada destructivo): agenda de hoy/semana, listar y crear tareas (con fecha), crear recordatorios y notas, clima, búsqueda web, temporizadores. Máximo 6 pasos por encargo, con los resultados reales alimentando cada decisión siguiente.
- 📋 **Progreso visible y memoria**: la tarjeta del agente muestra cada paso mientras trabaja; los objetivos quedan guardados en tu dispositivo y, si un trabajo quedó a medias, al reabrir Viernes avisa para retomarlo con «agente, sigue con eso» (sin repetir lo ya hecho).
- 🔔 **Proactividad con freno**: cada minuto revisa si tienes tareas vencidas o lluvia hoy (≥60%) sin avisar de paraguas; como mucho un aviso cada 6 horas, solo con la sesión activa y nunca interrumpiendo una conversación. Se apaga en *Ajustes → Interacción*.
- ⏱️ **Vigía extendido para encargos largos**: las peticiones de agente por voz tienen 45 s de presupuesto en el puente (las demás siguen en 18 s).
- ✅ **Probado**: secuencia agenda→crear tarea→final con el cerebro simulado (tarea creada con fecha real, objetivo «terminado»), aviso proactivo único con freno, y reanudación con contexto. Sin cambios en endpoints ni en el Worker.

## ✨ Lo nuevo en v16.26

- 🏷️ **La tarjeta del clima ya no se queda colgada**: duraba **90 segundos**; ahora dura **15 segundos** y además se oculta en cuanto aceptas una frase nueva (probado: se muestra, hablas de otra cosa y desaparece al instante).
- 📍 **Sin chip de ubicación arriba**: la píldora con la ciudad ya no aparece en la parte superior (sigue disponible en *Ajustes → Inteligencia*, donde dice la última ubicación guardada).
- 🌈 **Arcos más grandes y redondos**: los ojos alegres se redibujan más anchos, altos y gruesos (trazo 13) ocupando casi todo el ancho, con la boca también más grande; los estados plano/triste crecen en la misma proporción, como en la foto de ARI.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini 3.8 Live como motor de voz.

## ✨ Lo nuevo en v16.25

- 🚀 **Gemini 3.8 Live por defecto** (sustituye a `gemini-live-1`), verificado con sesiones reales contra el Worker de producción: el setup completo de la app es aceptado, la voz Aoede funciona, y el ciclo entero agenda→herramienta→voz se probó de punta a punta («no tiene ninguna cita programada para el día de hoy», con la llamada a `consultar_asistente` en <1 s). Mismo WebSocket, mismos tokens efímeros y mismo puente: no cambia nada más.
- 🔁 **Selector y fallback automáticos**: en *Ajustes → Interacción* puedes elegir entre **Gemini 3.8 Live** (recomendado) y **Gemini Live 1**; el cambio reconecta al instante. Si el modelo elegido no completa la sesión 3 veces seguidas, Viernes vuelve sola a Live 1 y avisa.
- 🧪 **Extended Thinking probado y descartado por ahora**: `gemini-3.8-live-extended-thinking` acepta la sesión con `thinkingLevel: HIGH`, pero con nuestro puente no emite la llamada a la herramienta (rellena con voz y se disculpa), así que no se ofrece en el selector hasta que su flujo de herramientas sea fiable.
- ✅ **Sin cambios en endpoints**: `/live-token` sigue emitiendo tokens igual (el campo `model` informativo pasa a 3.8 Live; requiere redesplegar el Worker para verlo en `/ping`, sin efecto en la conversación).

## ✨ Lo nuevo en v16.24

- 🌦 **El clima ya no depende de un solo proveedor de IP**: la reserva por red ahora encadena **BigDataCloud → ipwho.is**. Si el primero está bloqueado o llega a su límite desde tu red —y la geolocalización no contesta—, el segundo sostiene la ubicación aproximada y el clima responde igual (probado simulando el bloqueo del primero: respuesta en ~60 ms). Si ambos fallan, el error llega al instante, sin esperas.
- 🕐 **El reloj asoma con la hora de Gemini Live**: cuando Live responde la hora directamente (sin pasar por la herramienta), su transcripción también enciende el reloj unos segundos, igual que ya hacía la voz clásica. La hora en sí se sigue dictando/pidiendo al instante por la vía local.
- ✅ **Sin cambios en endpoints ni en el Worker**: mismos `/live-token`, `/ping`, `/stt`, `/tts-edge` y el mismo `proxy-worker.js` de la v16.20 (sigue pendiente tu redespliegue en Cloudflare para aplicar sus plazos).

## ✨ Lo nuevo en v16.23

- 🌑 **Solo la cara**: por defecto únicamente se ven los **ojos y la boca** sobre negro. Reloj, burbujas de control, micrófono, botones laterales, chips y textos quedan ocultos (y fuera del orden de tabulación).
- ✨ **Revelado mágico**: mueve el puntero, toca cualquier parte o pulsa cualquier tecla y los controles **aparecen en cascada** (reloj, barra, micrófono, laterales) y se desvanecen solos a los 4 segundos. Al abrir Viernes se enseñan una vez durante 5 segundos para descubrirlos.
- 🕐 **Reloj solo cuando hace falta**: asoma al revelar la interfaz o **cuando Viernes dice la hora o la fecha** (detecta «son las…», «qué hora es», «hoy es…» y formatos `HH:MM` en voz y en respuestas de Gemini Live) durante 9 segundos, y luego se esconde.
- 💬 **La conversación no se estorba**: lo que oyes y lo que Viernes dice se sigue viendo mientras habla o escucha; el temporizador y la vigilancia de llegada, cuando están activos, quedan visibles porque son avisos temporales.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.22

- 🌌 **Halo ambiental tras la cara**: un resplandor blanco muy suave envuelve los arcos y cambia por estado (más presente al hablar, tenue al pensar, casi apagado en error), sin animaciones nuevas que gasten batería.
- 🌓 **Controles nativos oscuros de verdad**: `color-scheme: dark` (selectores y barras del sistema en negro), scrollbars finas y oscuras en ajustes y tarjetas, selección de texto blanca con texto negro, y desplazamiento suave del panel.
- 📱 **Sin zoom ni cortes en móvil**: los campos de Ajustes suben a 16 px (ya no hacen zoom al tocarlos en iOS), los avisos y chips respetan el área segura del notch, el modal entero también, y el anillo de foco es visible y suave en campos, teclado y orbe.
- 🔤 **Más legible**: textos pequeños con más contraste y las tarjetas de lugar/herramientas reubicadas en pantallas bajas para que no tapen la cara.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz. (Sigue pendiente tu redespliegue del Worker de la v16.20.)

## ✨ Lo nuevo en v16.21

- 🧪 **Pensamiento profundo en Gemini Live (experimental, apagado por defecto)**: nuevo interruptor en *Ajustes → Interacción*. Al activarlo, la sesión se reconecta pidiendo al modelo que razone un poco más antes de responder (`thinkingBudget` 1024; puede tardar algo más). **Red de seguridad**: si el servidor lo rechaza 3 veces seguidas —configuración rechazada o cierre sin completar la sesión— se desactiva solo, se guarda el ajuste, se desmarca la casilla y Viernes sigue como antes; una conexión correcta resetea el contador. Sin activarlo, el comportamiento es idéntico a v16.20.
- ✅ **El resto del paquete recomendado ya estaba aplicado** y se verificó: Live delega lo difícil al cerebro clásico con petición literal (v16.20), el dictado cierra el turno con el VAD local al detectar silencio, y el contexto del cerebro va sin duplicados. Los valores por defecto coinciden con lo recomendado (escucha discreta, seguimiento de 12 s, razonamiento automático, streaming, manos libres; huella de voz apagada).
- ⚠️ **Sigue pendiente tu redespliegue del Worker** para aplicar los plazos del servidor de la v16.20 (pegar `proxy-worker.js` en Cloudflare y *Deploy*). La página no depende de ello.

## ✨ Lo nuevo en v16.20

- 🔍 **Auditoría completa línea por línea** (página y Worker): se verificaron bucles, temporizadores, memoria, rutas de error y todas las llamadas de red. Sin funciones globales duplicadas ni fugas detectadas en los caminos auditados.
- ⏱ **Nada se cuelga esperando a la red**: plazos reales en divisas, descarga de archivos, `/ping` y la pantalla de diagnóstico (antes podían quedarse esperando para siempre). El Worker suma plazos a sus llamadas a Groq (chat), Whisper, token de Gemini Live y TTS, con los **mismos endpoints de siempre**.
- 🕛 **Medianoche corregida** en la app y en el Worker: «a las 12 de la noche» ya era mediodía; ahora es 00:00 (probado: 12 noche → 0, 12 mediodía → 12, 3 de la tarde → 15).
- 🔔 **Los temporizadores ya no roban respuestas**: si uno termina mientras Gemini Live espera una herramienta, avisa solo en pantalla y la respuesta de voz llega intacta (probado).
- 🧠 **Live delega lo difícil**: las preguntas de análisis, planes o decisiones las razona el cerebro clásico (esfuerzo alto) vía `consultar_asistente`, con la petición literal del usuario; la charla breve sigue directa y rápida.
- ⚡ **Menos trabajo repetido**: el contexto del cerebro ya no duplica agenda/tareas, el perfil no se redibuja dos veces, la barra de controles y `setState` no reescriben el DOM si nada cambió, el orbe se puede activar con Enter/Espacio, y si el almacenamiento local se llena, Viernes lo avisa en el registro en vez de perder datos en silencio.
- ⚠️ **Acción tuya para el Worker**: los plazos nuevos del servidor solo aplican si redespliegas `proxy-worker.js` en Cloudflare (pegar el archivo en el Worker y «Deploy»), como indica su cabecera. La página funciona igual sin hacerlo; es una mejora de robustez del servidor.

## ✨ Lo nuevo en v16.19

- 🌈 **Arcos grandes, sin ojos redondos**: se eliminan los ojos ovalados con pupila (los de escuchar salían feos). Ahora mandan los **arcos alegres** en todos los estados: más grandes y gruesos, ocupando **casi todo el ancho horizontal** de la pantalla, con la boca también más ancha.
- 👀 **Escuchar sin cambiar de ojos**: al escuchar quedan los arcos con la mirada atenta (inclinación y parpadeo), sin abrir óvalos nuevos. Pensar sigue con arcos planos y boca recta; error, con arcos tristes ∪ y boca invertida; hablar, con la boca abierta grande a tu ritmo de voz.
- 📱 **Tamaño en todas las pantallas**: el contenedor crece en escritorio, móvil vertical y pantallas bajas, verificado sin tapar el reloj ni los controles.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.18

- 📺 **Solo cara-pantalla, como ARI**: desaparece la mascota completa (cuerpo, pelo, moño y chispas). Quedan únicamente **ojos y boca de líneas blancas sobre negro**, con los gestos de la pantalla-cara de ARI, el robot social de PAL Robotics del piloto de SoledadES.
- 😊 **Gestos por estado**: en reposo, arcos felices ∩ ∩ con sonrisa; al escuchar, ojos abiertos con pupilas que miran a los lados; al pensar, arcos planos y boca recta mirando arriba; al hablar, arcos felices con la boca abierta moviéndose a tu ritmo de voz; en error, ojos tristes ∪ ∪, boca invertida y sacudida de cara.
- 👀 **Viva sin cuerpo**: parpadeo (a veces doble), mirada que se mueve, inclinación suave de cara y asentidos al hablar. Brillo de las líneas con el nivel de voz; todo se apaga con movimiento reducido, ahorro o pestaña oculta.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz. (La mascota brasa de v16.16/v16.17 queda sustituida por esta cara-pantalla.)

## ✨ Lo nuevo en v16.17

- 🎭 **Gestos faciales estilo ARI, cuerpo propio**: se estudió a ARI, el robot social de PAL Robotics del piloto de SoledadES, y se adoptaron solo sus **gestos de cara** — el cuerpo de Viernes no se copia ni se duplica: sigue siendo la brasa femenina de la v16.16 (sin antena robótica y con los brazos quietos, como antes).
- 👀 **Mirada viva**: las pupilas recorren los ojos con suavidad y más rápido al escuchar, la cara se inclina en reposo como quien presta atención, parpadea dos veces de vez en cuando y **asiente al ritmo de la voz** al hablar.
- 😟 **Expresiones por estado**: cejas levantadas y boca recta al pensar, sonrisa en reposo, boca abierta al hablar y gesto triste con **sacudida de cara** en error. Todo se apaga con movimiento reducido, ahorro o pestaña oculta.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.16

- 💁‍♀️ **Viernes es una brasa femenina y llamativa**: la mascota se dibuja ahora en SVG con carácter propio, inspirada en Muse de Meta y en que Viernes es una mujer: **pelo plateado ondulado tipo flama** con mechones puntiagudos y flequillo, **pestañas** largas, **cejas** expresivas, **mejillas sonrosadas**, moño blanco con centro ámbar, clip de estrella, aretes de brasa y bracitos que se levantan al hablar.
- 🔥 **Brillo de brasa**: núcleo cálido ámbar en el pecho, halo que respira tras el pelo (más vivo al hablar) y las chispas flotantes de siempre. El fondo sigue negro profundo y el resto de la interfaz monocroma.
- 😊 **Cara con estados**: sonrisa suave en reposo; al hablar, boca abierta que se mueve con tu voz y bracitos arriba; al pensar, cejas levantadas y boca recta mirando arriba; al escuchar, pupilas atentas; en error, gesto triste y luz baja. Parpadeo y mirada animados como antes, y todo se apaga con movimiento reducido, ahorro o pestaña oculta.
- 📱 **Verificada en escritorio y móvil** (390×844), sin tapar el reloj ni los controles.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.15

- 🕯 **Mascota brasa, inspirada en Muse de Meta**: Viernes deja de ser solo dos ojos flotantes y gana cuerpo con personalidad: una **gota de brasa** monocroma (grises sobre negro, sin contorno duro) con luz interior suave, mejillas tenues y sombra al suelo. Los ojos blancos grandes siguen siendo los protagonistas y la boca sigue apareciendo solo al hablar.
- ✨ **Viva sin gastar**: el cuerpo flota con un balanceo suave que se compone con la escala por nivel de voz, y seis **chispas** suben flotando a su alrededor. Se inclina al pensar, se anima al hablar, se hunde un poco si hay error, y todo se apaga con movimiento reducido, modo ahorro o la pestaña oculta.
- 📱 **Mismo encaje**: comprobada en escritorio, móvil vertical (390×844) y teléfono horizontal (844×390), sin tapar el reloj ni los controles.
- ✅ **Sin cambios en voz ni en el Worker**: mismos endpoints, mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.14

- 🎙 **Las preguntas de seguimiento ya no se ignoran en Gemini Live**: tras cada respuesta, la puerta de escucha queda abierta 12 s por defecto (con seguimiento activado automáticamente para quien no lo hubiera tocado nunca; si lo desactivas a propósito en Ajustes, se respeta). Antes se cerraba al terminar y toda pregunta sin decir «Viernes» rebotaba en silencio.
- 🧠 **Razona todo**: el esfuerzo automático sube a **alto** en preguntas de análisis, opinión o cálculo («por qué…», «dame un plan…», «me conviene…»), a **medio** en preguntas informativas, y deja **bajo** solo saludos y charla corta. El prompt clásico y el de Gemini Live piden ahora razonar en silencio, verificar datos y contestar completo. En Live, además, lo que se oye con la puerta abierta (tras llamarla o tocar Hablar) se atiende como dirigido a ella.
- 🔊 **La voz llega frase a frase**: las respuestas locales y de herramientas ya no esperan a descargar el audio de todas las frases para sonar la primera (medido: la primera frase suena a los ~66 ms mientras la segunda aún descarga). El dictado cierra la frase antes (1.3 s) y el VAD acepta hablar desde el sillón sin marcarte «lejos».
- 🛠 **Recuperación si se cuelga «pensando»**: si el estado de pensamiento queda sin actividad más de 20 s (un turno muerto), la siguiente frase lo recupera y se atiende en vez de ignorarla; una sesión realmente ocupada sigue esperando el «cancela».
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.13

- ⏱ **El clima ya no espera a Windows**: en frío, la geolocalización y la reserva por IP salen a la vez y manda quien llegue primero, con un plazo de 2.5 s para la ubicación exacta; si tarda más, responde con la aproximada por red (avisándolo) y la geolocalización sigue en segundo plano hasta guardar las coordenadas para la próxima. Medido en el puente de voz: con la geolocalización colgada, de **6.6 s a 2.6 s**.
- 🗣 **«Qué tiempo hace» por fin funciona**: el enrutado solo reconocía la palabra «clima»; frases normales como «qué tiempo hace hoy», «dime el tiempo que hace», «lloverá mañana», «va a hacer frío» o «hace sol» caían al cerebro genérico, sin datos reales y sin disparar la búsqueda. Ahora todas van a la consulta real del clima (y la búsqueda web también las reconoce). Lo mismo para «en qué ciudad estoy», «hay restaurantes por aquí» y «cómo llegar al centro» (antes solo «cómo llego»).
- 🧠 **Más razón en las preguntas**: con el razonamiento en automático, las preguntas informativas («cómo puedo mejorar mi inglés», «qué es…») suben de esfuerzo bajo a medio; los saludos y la charla corta siguen en bajo para no tardar.
- 🔇 **Sin voz fantasma**: si un turno dentro del puente de Gemini Live vence y el cerebro clásico responde tarde, esa respuesta ya no suena en voz alta por el altavoz local.
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.12

- ⚡ **Ubicación y clima sin cuelgues**: se acabaron las esperas en cadena. La geolocalización tiene un tope de 6 s con red de seguridad a 6.5 s (antes 14 s), el nombre del lugar 3.8 s, el clima 5.5 s, la ubicación aproximada por red 4 s, cada espejo de mapas 4.8 s y el respaldo de lugares 3.2 s. Todo el flujo cabe con holgura dentro del vigía de 18 s del puente de voz.
- 🧠 **Clima inmediato con tu última ubicación**: si hay una ubicación guardada de menos de 6 h, el clima responde al instante usando esas coordenadas (avisa «Según tu última ubicación guardada» cuando tiene más de 5 min) y la renueva en segundo plano para la próxima consulta. Si no la hay, se pide la ubicación actual y, si la geolocalización tarda, a los 1.2 s se adelanta en paralelo la reserva por IP para no sumar otra espera si falla. El clima y el nombre de la ciudad se consultan a la vez.
- 🗺 **Cerca de ti más rápido**: los cuatro espejos de Overpass se consultan en paralelo y gana el primero que responde (antes se probaban en serie y podían sumar casi un minuto); el nombre de la ciudad también se resuelve en paralelo con la búsqueda. Si los mapas fallan, el aviso lo dice con claridad en vez de culpar a la ubicación.
- 🧹 **Ubicación coherente y sin respuestas fantasma**: si te mueves más de 500 m se descarta el nombre de la ciudad anterior; las consultas de nombre se deduplican y se cachean por zona, igual que la reserva por IP. Al vencer o cancelarse el puente silencioso se invalida el turno pendiente, así que una respuesta tardía ya no puede hablar sola cuando Gemini Live ya recibió el aviso de tiempo agotado.
- 🕐 **Página más ligera**: el reloj y el chip de temporizador solo escriben en pantalla cuando cambia su texto y reutilizan sus nodos; un solo latido de 1 s atiende reloj, temporizadores, recordatorios y resumen diario. La versión visible del autoanálisis sube a **v16.12**.
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.11

- 👀 **Solo ojos, más grandes y reactivos**: la mascota pierde por completo el cuerpo, el halo, los tintes y el brillo; quedan únicamente dos ojos blancos grandes. Su tamaño, brillo y resplandor siguen el nivel real de la voz (micrófono o Gemini Live), y cambian de expresión según el estado: atentos al escuchar, entrecerrados al pensar, bajos y apagados si hay error.
- 👄 **Boca solo al hablar, con gesto cambiante**: al pasar a `speaking` se despliega una boca blanca debajo de los ojos que cambia de forma (ovalada, abierta, redonda, ancha) a manera de estado de ánimo y abre al ritmo de la voz. En espera, escucha, pensamiento o error permanece oculta; con movimiento reducido o modo ahorro se muestra abierta y quieta, y se pausa con la pestaña oculta.
- 📱 **Encaje en móvil y horizontal**: los ojos se reajustan en pantallas estrechas, ventanas bajas y teléfonos acostados para seguir siendo grandes sin tapar el reloj ni los controles.
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.10

- 🖤 **Tema blanco y negro con fondo muy oscuro**: toda la interfaz pasa a escala de grises sobre negro profundo: bot, reloj, burbujas de control, micrófono, tarjetas, modales, teclado, toasts y ajustes. Hasta las estrellas, el favicon, el manifest y los iconos de la app quedan monocromos; los iconos de los controles se muestran en blanco y gris.
- 👀 **Bot sin contorno y con boca al hablar**: el blob central pierde el borde y el halo exterior (mantiene solo un sombreado interior suave en gris grafito) y conserva sus ojos blancos. Al hablar se despliega una **boca blanca** redondeada, con el mismo brillo y degradado que los ojos, que abre y cierra al ritmo de la voz; en espera, escucha, pensamiento o error permanece oculta. En modo ahorro o con movimiento reducido se muestra abierta y quieta, y se pausa con la pestaña oculta.
- 🧹 **Menos carteles en pantalla**: desaparece la etiqueta de estado bajo el reloj («SISTEMA EN ESPERA», «ESCUCHANDO», «VIERNES · vX»). La píldora de estado solo se muestra cuando hay un error real; el resto del tiempo la pantalla queda despejada y los mensajes siguen disponibles para lectores de pantalla.
- 🕐 **Reloj y estados monocromos**: la hora se mantiene en blanco con un brillo tenue que se intensifica al responder; fecha y segundos en grises legibles. Los estados del bot se distinguen por intensidad de gris y por la expresión de ojos y boca.
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.9

- 👀 **Bot de ojos blancos inspirado en Grok Bot**: la animación central ahora es un blob orgánico con dos ojos blancos expresivos que parpadean y miran según el estado. En espera y escucha es cian; al pensar se tiñe de ámbar; al responder o si hay un error se vuelve rojo. El halo y el tamaño del bot laten con el nivel real del micrófono o de la voz de Gemini Live, y se quedan quietos con `prefers-reduced-motion`, en modo ahorro o con la pestaña oculta.
- 🕐 **Reloj compacto en la parte inferior**: la hora baja de tamaño y se coloca debajo de los controles, junto a la fecha, los segundos y el estado. Sigue en amarillo en espera y escucha, rojo al responder y con la etiqueta ámbar al pensar; los dígitos mantienen ancho fijo para no bailar.
- ⭕ **Controles como burbujas solo con iconos**: pausa/continuar, cámara, llegada, pantalla, intérprete, fin y hablar son ahora botones circulares con su icono; el nombre y el estado van en `title` y `aria-label`. El intérprete muestra una insignia con el idioma activo. La burbuja de instalar (arriba a la izquierda) usa solo el icono de descarga; **Instalar app** sigue disponible en Herramientas.
- 📱 **Mejor encaje en móvil y horizontal**: el bot, el reloj, la píldora de estado y las burbujas se recolocan y compactan en pantallas estrechas, ventanas bajas y teléfonos acostados para no taparse entre sí.
- ✅ **Sin cambios en el Worker ni en el motor de voz**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`), mismo `proxy-worker.js` y Gemini Live 1 como único motor de voz.

## ✨ Lo nuevo en v16.8

- 🎯 **Menos respuestas perdidas o cortadas**: en modo discreto, Gemini Live detecta el inicio de tu voz con sensibilidad alta, pero el fin con sensibilidad baja, 150 ms de prerrelleno y 950 ms de silencio (el modo continuo conserva `LOW`/`LOW`, 250 ms y 620 ms). El prompt pide esperar a que termines la petición completa y no contestar a pausas breves; `proactiveAudio` sigue activo.
- 🚪 **Cierre seguro del turno**: por defecto, al terminar de responder Viernes cierra la puerta de escucha y el centinela vuelve a esperar **«Viernes»** o **🎙 Hablar**, en lugar de dejar 12 s abiertos que podían captar TV, ecos o ruido como un turno perdido. Si prefieres seguir preguntando de corrido, **Ajustes → Herramientas → Escucha selectiva → Mantener 12 s de seguimiento después de cada respuesta** lo reactiva.
- 🔇 **Sin micrófono mientras Viernes habla o piensa**: en modo discreto no se envía PCM a Gemini mientras está sonando, esperando el fin del turno, atendiendo una herramienta o el puente silencioso, o mientras grabas tu huella de voz. La cola de voz tras cada bloque sube de 750 a 1300 ms para no cortar palabras al final.
- 🛡 **Anti-eco y barge-in inspirados en OpenUltron** (Apache 2.0, adaptados al navegador y a Gemini Live): se compara la transcripción entrante con lo que Viernes acaba de decir (4+ palabras y 70 % en rachas de 3+ palabras), se detecta si hablas por encima de su respuesta y se conserva la última salida hasta 10 s para que el centinela ignore su propio eco. Las órdenes cortas **«para», «espera», «basta», «cállate», «detente», «no sigas»** o **«Viernes, para»** detienen la voz al instante, también en el flujo clásico.
- 🎙 **Huella de voz en Gemini Live**: el micrófono de Live crea ahora su propio analizador local (18 bandas del espectro) y compara cada frase con tu huella en el centinela, la puerta de escucha y las confirmaciones. La calibración de 6 s funciona con el micrófono de Live activo o con uno temporal, sin enviar audio extra a Google. **Ajustes → Herramientas → Huella de voz** añade «Grabar mi voz (6 s)», «Borrar huella» y el estado; si hay pocas muestras o no hay huella, no bloquea (nunca te deja fuera por dudar).
- 🔐 **Redacción de secretos**: inspirada en `ultron_safety.py` de OpenUltron, oculta claves privadas, tokens (`sk-`, `nvapi-`, `rm-`, GitHub, AWS, Google, Slack, Telegram, JWT), contraseñas, claves, OTP y códigos de verificación (también en español), cookies, `Bearer`/`Authorization`, parámetros sensibles de URL, JSON/env y tarjetas que pasan Luhn. Se aplica a registros, memoria, perfil, notas, tareas, resultados de herramientas, exportación e importación JSON (`[hidden]`), y el prompt prohíbe leer secretos en voz alta. La detección de datos sensibles del perfil se amplió (IBAN, SWIFT, licencia, biometría, firma electrónica, preguntas secretas, etc.).
- ✅ **Confirmaciones por voz en Live**: cuando Gemini pide una confirmación, el puente silencioso resuelve «sí»/«no» verificando la huella de voz; si la voz no coincide, la ignora y lo avisa. Si no hay muestras suficientes, lo registra y continúa. La respuesta se captura sin lanzar la voz Edge.
- 🩺 **Autoanálisis y pruebas**: el autoanálisis y el diagnóstico muestran seguimiento, huella de voz, muestras recientes y última salida; la versión visible sube a **v16.8**.
- ✅ **Sin cambios en el Worker**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`) y mismo `proxy-worker.js`.

## ✨ Lo nuevo en v16.7

- 🩺 **Autoanálisis y autorreparación**: Viernes se revisa a sí misma (fluidez, memoria, audio, micrófono, centinela de «Viernes», WebSocket de Gemini Live, Worker, almacenamiento y errores recientes) y corrige sola los fallos locales seguros: reanudar audio, liberar voz colgada, reconectar la sesión, reiniciar micrófono o centinela, cerrar una puerta atascada, limpiar cachés temporales, reparar la configuración dañada o activar el ahorro. Nunca enciende el micrófono por su cuenta, no borra datos y no cambia el motor de voz.
- 🗣 **Comandos de voz nuevos**: «autoanalízate», «autodiagnóstico», «revisa qué pasa», «verifica qué sucede», «por qué no escuchas», «estás lenta», «qué te pasa», «revisa tu estado»; «solo diagnostica», «sin cambiar nada» o «no repares» solo informan sin tocar nada; «soluciona los problemas», «arréglalo», «repara» o «corrige los fallos» reparan lo que haga falta.
- 🔋 **Modo ahorro y rendimiento**: en **Ajustes → Herramientas → Rendimiento** se elige **automático**, **ahorro siempre** o **máximo rendimiento**. En automático se activa si el equipo es modesto (≤4 núcleos o ≤4 GB), hay ahorro de datos, red lenta, movimiento reducido, batería baja (≤20 % sin carga) o se detectan menos de 45 FPS o fluidez inferior al 70 %. El ahorro apaga animaciones decorativas, filtros de fondo y estrellas. También por voz: «modo ahorro», «desactiva modo ahorro», «modo automático de rendimiento», «optimiza tu rendimiento» o «cómo va tu rendimiento».
- ⚡ **Escucha más rápida y con menos consumo**: el micrófono se abre en paralelo mientras llega el token y el audio previo queda en el anillo local para no perder el inicio; los bloques de PCM pasan de ~100 ms a 50 ms, el colchón inicial baja a 25 ms y el audio usa latencia interactiva. En modo discreto el VAD de Gemini usa sensibilidad alta de inicio y fin (120 ms de prerrelleno, 480 ms de silencio); en continuo se mantiene conservador (250 ms, 620 ms). El orbe y el VAD se evalúan a ~30 fps, el campo de estrellas baja a 60 estrellas a ~20 fps y todos los bucles de pintado se pausan sin voz/micrófono activos o con la pestaña oculta.
- 🛟 **Autocuidado y vigilancia**: el audio nunca acumula más de 96 KB en el socket; si el micrófono, el centinela, la reproducción o la puerta de escucha se quedan colgados, se reinician solos. Cada 30 s, solo con sesión o micrófono activos y autorreparación activada, Viernes vigila en silencio y repara únicamente fallos operativos de audio, micrófono, centinela, puerta o conexión.
- 🧪 **Pruebas y diagnóstico**: **Ajustes → Pruebas** tiene ahora **Autoanálisis y autorreparación** («Autoanálisis y reparar», «Solo diagnosticar», «Comandos de voz» y el detalle completo), además del **Diagnóstico clásico** de siempre. **Ajustes → Herramientas** añade **Medir rendimiento**, **Solo diagnosticar** y el estado en vivo del modo y los FPS.
- ✅ **Sin cambios en el Worker**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`) y mismo `proxy-worker.js`.

## ✨ Lo nuevo en v16.6

- ✨ **Orbe reactivo**: el halo y el núcleo laten con el nivel real del micrófono mientras escuchas y con la voz de Gemini mientras responde; los anillos cambian de color según el estado (cian al escuchar, amarillo al procesar, rojo al hablar o si hay error).
- 🎵 **Sonidos breves de interfaz**: tonos suaves sintetizados con WebAudio al conectar, despertar con «Viernes»/🎙 Hablar, pausar, reanudar, silenciar o apagar el micrófono, y al fallar la conexión. Se pueden desactivar en **Ajustes → Herramientas → Sonidos breves**.
- 🔊 **Audio más limpio**: la voz de Gemini Live pasa por un limitador suave para evitar saturaciones, entra y sale con un fundido corto (sin chasquidos al interrumpir o silenciar) y tiene control de volumen propio en **Ajustes → Voz** (20 %–120 %).
- ♿ **Interfaz más cómoda y accesible**: foco visible en botones y campos, pestañas de Ajustes con roles ARIA y navegación con flechas, cierre con Escape de Ajustes y del teclado, y respeto a `prefers-reduced-motion` (se detienen las animaciones decorativas).
- 🧹 **Limpieza profunda del repositorio**: se borraron `viernes-desktop/node_modules` (≈547 MB), los archivos de configuración heredados que `index.html` ya no cargaba (`config.example.js`, `config.js` y `config.local.js`) y la función muerta `iniciarCalibracionVoz`. Se actualizó la documentación de estructura, ajustes y diagnóstico.
- ✅ **Sin cambios en el Worker**: mismos endpoints (`/live-token`, `/ping`, `/stt`, `/tts-edge`) y mismo `proxy-worker.js`.

## ✨ Lo nuevo en v16.5

- 🧹 **Optimización completa de herramientas y habilidades**: Viernes conserva solo lo que aporta a un asistente de voz cotidiano. El HTML baja más de 60 KB y desaparece el catálogo externo de 195 KB.
- 🗑 **Biblioteca Muse eliminada**: se retiraron el catálogo `muse-skills.json`, su búsqueda e instalación desde Herramientas, los comandos de voz («busca habilidades…», «instala la habilidad…») y su estado guardado. Las habilidades ahora son solo las que tú creas.
- 🧩 **Habilidades nativas fuera**: se retiraron los 20 presets que se activaban solos por palabras clave (cocina, entrevista, negociación, etc.). Quedan tus habilidades personalizadas, que se activan por palabras clave o por voz y duran 45 minutos.
- 📉 **Menos ruido en el prompt**: sin hábitos, gastos ni diario inyectados en cada respuesta. El contexto ahora lleva perfil, agenda, tareas, listas, cumpleaños, notas e instrucciones.
- 🎯 **Herramientas de nicho fuera**: se retiraron gastos, hábitos, diario/ánimo y utilidades rápidas (moneda, dados, elegir, cuenta regresiva, hora en ciudades); esas preguntas simples las resuelve Gemini Live directamente. Se mantienen agenda, listas, cumpleaños, notas, tareas, memoria, resumen, temporizadores, visión, ubicación, divisas, unidades, cálculo, imágenes, enlaces, llegada y el puente `consultar_asistente`.
- 🧾 **Copia de seguridad y borrado más simples**: el JSON exportado incluye perfil, notas, tareas, agenda, listas, cumpleaños, habilidades personalizadas y recordatorios; las copias antiguas se importan igual (los campos retirados se ignoran).
- 🧽 **Limpieza del repositorio**: se borraron los archivos heredados que `index.html` no cargaba (`app.js`, `styles.css`, `escucha.js`, `gmail.js`, `outlook.js`, `memoria.js`, `vozid.js`, `eagle.js`, `vosk-stt.js`).

## ✨ Lo nuevo en v16.4

- 🎙 **Modo discreto (escucha selectiva) activado por defecto**: Viernes ya no envía el micrófono a Gemini todo el rato. Analiza el PCM en el dispositivo y solo lo transmite durante una ventana de conversación y cuando detecta voz cercana (con 450 ms de pre-roll y 900 ms de cola para que el turno cierre bien). Al abrir el micrófono la ventana dura 15 s; después de cada respuesta quedan 12 s de seguimiento; luego se cierra y Viernes pasa a espera.
- 🗣 **Despierta con «Viernes» o con un toque**: en espera, un centinela local con el dictado del navegador (Chrome/Edge) escucha la palabra «Viernes» y comprueba que venga de voz cercana; si la oye, abre la puerta y envía a Gemini el último 1.5 s de audio para no perder el inicio de la frase. «viernes» como día de la semana no despierta. También puedes pulsar el nuevo botón **🎙 Hablar** o tocar el orbe o la píldora de estado.
- 🧠 **VAD menos sensible + audio proactivo + prompt reforzado**: `startOfSpeechSensitivity` y `endOfSpeechSensitivity` en `LOW`, `prefixPaddingMs: 250`, `silenceDurationMs: 650`, `turnCoverage: "TURN_INCLUDES_AUDIO_ACTIVITY_AND_ALL_VIDEO"` y `proactivity: { proactiveAudio: true }`. El prompt abre con una regla explícita de escucha selectiva (TV, anuncios, conversaciones ajenas y «viernes» como día de la semana) y «si dudas, calla».
- 💓 **Keepalive**: envía 100 ms de silencio PCM cada ~30 s cuando no hay audio, salvo en pausa o mientras habla, para evitar el cierre por inactividad de 120 s del WebSocket.
- ⚙️ **Ajuste reversible**: **Ajustes → Herramientas → Escucha selectiva → Modo discreto**. Al desactivarlo vuelve el envío continuo anterior.
- 🔒 **Privacidad**: en modo discreto el audio en espera no se envía a Gemini; el detector de «Viernes» usa el reconocimiento de voz del navegador (Web Speech API de Chrome/Edge), que puede procesar el audio en los servidores de Google. Las ventanas activas y los 1.5 s volcados al despertar sí van a Google como antes.
- ✅ **Sin cambios en el Worker**: no se añadieron endpoints ni se tocó `proxy-worker.js`.

## ✨ Lo nuevo en v16.3

- 🧹 **Depuración conservadora de la interfaz**: se retiraron de Ajustes los controles que solo gobernaban el flujo clásico de voz y ya no afectan a Gemini Live: idioma del dictado, reconocimiento Whisper/Chrome, manos libres, modo permisivo, modo estricto, huella de voz, VAD adaptativo, interrupción por frase, barge-in y escucha live local. La **escucha selectiva** se mantiene: Gemini Live solo responde cuando se le habla a ella y el prompt del sistema ignora la TV y conversaciones ajenas.
- 🗑 **Código muerto eliminado**: 11 funciones sin uso (`deleteNoteAt`, `completeTaskAt`, `deleteTaskAt`, `perfilCatInfo`, `mostrarGastosCard`, `mostrarHabitosCard`, `mostrarDiarioCard`, `esControlInterprete`, `gLiveQuiere`, `gLiveReproduciendo`, `gLiveEnviarTexto`), el botón duplicado **Probar Edge** y el selector de una sola opción **Motor de conversación en vivo**, que ahora es un indicador fijo de Gemini Live 1. Las herramientas funcionales (agenda, notas, tareas, listas, hábitos, gastos, diario, visión, imágenes, traducción, etc.) siguen intactas.
- 🏷 **Etiquetas más claras**: la sección **Voz** aclara que la voz neuronal Edge y su velocidad se usan en recordatorios, alarmas, resumen diario, saludos de llegada y respuestas escritas; **«Leer en voz alta avisos y respuestas escritas»** no silencia el audio de Gemini Live. La respuesta en streaming se identifica como opción de respuestas escritas.
- ✅ **Sin cambios en el Worker**: no se añadieron endpoints ni se tocó `proxy-worker.js`.

## ✨ Lo nuevo en v16.2

- 🎙 **Gemini Live 1 es el único motor de voz**: se eliminó el motor clásico de conversación (Whisper + Groq + voz Edge) de la interfaz y de la configuración. Los ajustes guardados con `liveEngine: "viernes"` se migran solos a `gemini`; el puente de herramientas sigue usando el cerebro de Viernes para agenda, clima, listas, etc., pero la voz y la escucha son siempre Gemini Live.
- ♻️ **Reconexión permanente, sin límite de intentos**: antes de rendirse tras 3 fallos y cambiar al motor anterior, ahora reintenta indefinidamente con espera creciente (400 ms → hasta 30 s, con variación aleatoria). Al llegar a 30 s sigue probando cada medio minuto hasta que vuelva la conexión; **nunca cambia al motor clásico**.
- 🔑 **Token nuevo en cada intento**: cada reconexión pide un token efímero fresco al Worker (`POST /live-token`, `uses: 1`), incluso si falla el intento anterior. Si el fallo es por falta de `GEMINI_API_KEY` o error temporal del Worker, se registra el estado y se reintenta (60 s en el caso de clave ausente) sin activar el motor anterior ni tocar el micrófono.
- 🧷 **Reanudación robusta**: conserva `sessionResumption.handle` para no perder el contexto; si la reanudación falla dos veces, descarta el handle vencido y abre una sesión nueva con Gemini Live. Si el servidor marca `resumable: false`, también limpia el handle.
- 🌐 **Vuelve sola al recuperar red o pestaña**: al recibir el evento `online` o al volver a la pestaña visible, cancela la espera y reconecta de inmediato. Mientras no hay red, espera sin consumir intentos ni mostrar errores repetidos.
- 🎤 **Micrófono resiliente**: si el micrófono o el audio fallan durante la sesión (p. ej. se desconecta un auricular), intenta reabrirlo cada 1.8 s sin cerrar el WebSocket ni cambiar de motor. Solo un permiso de micrófono denegado detiene la escucha y lo explica.
- 🩺 **Estado claro**: `geminiStatus` muestra «Reconectando Gemini Live · intento N en X s…», la falta de clave o el error del Worker, mientras el reloj sigue activo. La tarjeta de Ajustes ya no ofrece «Viernes actual».
- 🚦 **Cuota agotada en Google**: si Google cierra la conexión con `You exceeded your current quota` (1011/429), Viernes lo detecta, muestra «Cuota de Gemini Live agotada en Google · reintento en 60 s…» y reintenta cada minuto con Gemini Live sin gastar intentos de la reconexión normal ni caer al motor clásico. Avisa con un toast como máximo cada 5 min. La cuota se renueva sola o se amplía activando un plan/facturación en Google AI Studio. **La cuota es por proyecto de Google, no por clave**: crear otra API key en el mismo proyecto no reinicia la cuota; hay que usar una clave de otro proyecto o activar facturación, y actualizar `GEMINI_API_KEY` en el Worker pulsando **Deploy**.
- ⚠️ **Requiere `GEMINI_API_KEY` en el Worker**: sin esa clave Gemini Live no puede hablar; la app quedará reintentando y mostrando el aviso, sin volver al motor clásico. Asegúrate de que el Worker desplegado tenga el secreto y `/ping` responda `live: true`.

## ✨ Lo nuevo en v16.1

- 📍 **El clima ya no se queda mudo sin GPS**: si el navegador o Windows no consiguen tu ubicación (permiso denegado, servicios de ubicación apagados o tiempo agotado), el clima usa la **última ubicación guardada** y lo avisa en la respuesta («Según tu última ubicación guardada (hace X min)…») y en la tarjeta. Si nunca se guardó ninguna, estima una **ubicación aproximada por red (IP)** solo para el clima, sin guardarla como ubicación.
- 🧭 **Errores de ubicación claros y accionables**: «Actualizar ubicación» y `locStatus` ahora indican el paso concreto: icono de ubicación en la barra de direcciones → Permitir, o Configuración → Privacidad y seguridad → Ubicación de Windows (y Wi-Fi encendido). El botón avisa si usará la última ubicación guardada en lugar de fallar sin explicación.
- 🛠 **Separación de fallos**: un error de red del clima (Open-Meteo) ya no se presenta como error de ubicación; dice «El servicio del clima no respondió; revisa tu conexión». La geolocalización guarda su último error (`locLastError`) y lo muestra en Ajustes, y «Actualizar ubicación» conserva las coordenadas aunque falle el nombre del lugar (geocodificación inversa).
- 🩺 **Diagnóstico verificado**: Open-Meteo y BigDataCloud respondieron 200 desde la red de prueba; con geolocalización denegada, `weatherNow()` usa el respaldo. La prueba definitiva con permiso real debe hacerse en la Surface Go (Chrome/Edge, HTTPS y servicios de ubicación de Windows activos).
- 🔒 **Privacidad**: la ubicación exacta sigue guardándose solo en el navegador y no se envía al Worker. Si se usa el respaldo por IP, la petición va a BigDataCloud para estimar la zona aproximada; el clima consulta Open-Meteo con esas coordenadas.

## ✨ Lo nuevo en v16.0

- 🎙 **Motor realtime opcional: Gemini Live 1** (desde v16.2 es el único motor). En **Ajustes → Interacción → Motor de conversación en vivo** se elige **Gemini Live 1** (voz nativa full-duplex de Google); en v16.0 todavía se podía dejar el **Viernes actual** (Whisper + Groq + voz Edge). Con Gemini, Viernes escucha y habla a la vez, con emoción, pausas naturales, cambio de idioma y barge-in del propio servidor.
- 🔑 **Token efímero, clave solo en el Worker**: nuevo endpoint `POST /live-token` en `proxy-worker.js`. Lee el secreto `GEMINI_API_KEY`, pide a Google un token de un solo uso (`uses: 1`, 30 min de sesión, 1 min para abrirla) y el navegador se conecta directo a Google por WebSocket (`BidiGenerateContentConstrained`). La clave nunca llega al navegador.
- 🧰 **Mismos poderes que Viernes**: Gemini Live 1 usa la herramienta `consultar_asistente` (modo `BLOCKING`). Cuando la petición necesita datos o acciones reales, Gemini llama a Viernes; el cerebro de Viernes se ejecuta **en silencio** (sin voz Edge) y devuelve el resultado, que Gemini convierte en respuesta hablada. Cubre agenda, recordatorios, listas, tareas, memoria, perfil, clima, ubicación, lugares cercanos, noticias, búsqueda web, visión, cámara, traducción y el resto de habilidades. La charla general la responde Gemini directo para no gastar tiempo.
- 🗣 **Voz y personalidad**: la voz se elige en Ajustes (Aoede recomendada, Kore, Leda, Zephyr, Callirrhoe, Autonoe) y el idioma se fuerza a español de México (`es-MX`). El prompt pide hablar en femenino, con frases cortas, sin markdown y con Honestidad; solo responde si le hablan a ella. La transcripción de entrada y salida se muestra en los subtítulos.
- ⏯ **Control de sesión**: VAD automático de Google ajustado para español (sensibilidad alta de inicio, baja de fin, 450 ms de silencio), pausa/reanudación, silenciar con un toque en el orbe o con «cancela» (vacía el audio recibido y descarta el resto del turno sin cerrar el WebSocket), reconexión con `sessionResumption` + `GoAway` y recuperación ante caídas (3 reintentos y luego respaldo).
- 🔁 **Respaldo automático (eliminado en v16.2)**: en v16.0, si faltaba `GEMINI_API_KEY` (`sin_clave`, 503), Gemini se desactivaba 10 min; si fallaba el token o la conexión, se desactivaba 2 min y **Viernes volvía solo al motor actual** (Whisper/Chrome + Groq + Edge). Desde v16.2 ya no hay respaldo: Gemini Live reintenta sin límite.
- 🩺 **Diagnóstico**: Ajustes → Interacción muestra el estado (`geminiStatus`), el botón **Probar Gemini Live** abre una sesión real y comprueba `setupComplete`; `/ping` anuncia `live: true` y `liveModel: "gemini-live-1"` cuando el Worker ya tiene la clave; Ajustes → Pruebas añade el motor en vivo y el estado de `/live-token`.
- 🔌 **Requiere redesplegar el Worker**: pega de nuevo `proxy-worker.js` en Cloudflare y pulsa **Deploy**. Sin ese paso la app sigue funcionando con el motor de Viernes y el estado te dirá que falta la clave.
- 💰 **Coste y privacidad**: con Gemini Live activo, el audio continuo del micrófono y el audio de la voz viajan cifrados entre tu navegador y Google, y Google los procesa para conversar (el plan gratuito puede usar el contenido para mejorar sus servicios; la conexión directa no pasa por el Worker de Viernes). Los precios de pago de Gemini Live 1 son ~$3 por millón de tokens de audio de entrada (~$0.005/min) y ~$12 por millón de salida (~$0.018/min). Con el motor de Viernes, el audio de cada frase solo va al Worker/Groq para transcribirlo, con el coste menor de Whisper. Detalles en **Privacidad y datos**.
- ⚠️ **Prueba real pendiente en la Surface Go**: la lógica del módulo (setup, tool bridge, audio PCM, barge-in, pausas, reconexión, respaldo y ajustes) está verificada con pruebas locales; el audio real con Gemini exige una clave de Google AI Studio, el Worker desplegado y micrófono físico. Ajusta sensibilidad de silencio o voz según lo que oigas.

## ✨ Lo nuevo en v15.5

- 🎧 **Escucha live full-duplex**: el micrófono nunca se cierra, igual que en Gemini Live o Muse Voice. Puedes hablar encima de Viernes sin decir «Viernes» y la respuesta se corta en ese mismo instante, sin esperar a que se transcriba la frase ni a que conteste el servidor.
- ⚡ **Corte local e inmediato**: un detector de *barge-in* separado del VAD normal mide el eco real que entra por el micrófono (el umbral sube despacio y baja al instante). Cuando tu voz destaca por encima del altavoz, la reproducción se pausa en unos 100 ms, más una prueba de eco de 190 ms.
- 🔉 **Prueba de eco antes de cortar**: al detectar voz, el volumen de Viernes baja un instante a 0,18. Si el nivel del micrófono cae con él, era su propio altavoz: se descarta y la respuesta sigue sin que notes nada. Si el nivel se mantiene, eres tú.
- ⏯ **Sigue donde se quedó**: la voz no se silencia, se **pausa** guardando el punto exacto (offset del buffer o del sintetizador). Si la transcripción resulta ser eco, charla ajena o un «mmm», la respuesta se reanuda justo ahí en vez de empezar de nuevo.
- 🗣 **Tu interrupción es el turno**: lo que digas al cortar se conserva como pregunta. «Para», «cancela» y «pausa» detienen la respuesta; «repite», «oye», «más alto» o «¿cómo?» piden la reparación; cualquier otra frase pasa a ser el nuevo turno.
- 🤫 **«Mmm», «ajá», «ok» no toman el turno**: las señales de acompañamiento confirman que te oye, pero no cortan la respuesta, como en una llamada real.
- 🔁 **Reanudación de seguridad**: si la red tarda en devolver la transcripción o no llega, la respuesta continúa sola tras unos segundos de silencio, salvo que sigas hablando.
- 🛠 **Nuevo ajuste**: **Ajustes → Interacción → Escucha live** (activado por defecto). Al desactivarlo vuelve el comportamiento anterior, que exigía un nivel fijo de voz mientras Viernes hablaba.
- 🎚 **Cancelación de eco reforzada**: `googEchoCancellation`, `googAutoGainControl`, `googNoiseSuppression` y `googHighpassFilter` en el micrófono, más la ganancia única de toda la voz que permite la prueba de volumen.

## ✨ Lo nuevo en v15.4

- 🔁 **Se acabó el bucle de respuestas**: el eco de la propia voz que el micrófono vuelve a captar ya no se confunde con una pregunta. El filtro compara **palabras** (con tolerancia a una palabra cambiada o añadida por Whisper) contra lo que Viernes está o acaba de decir, no substrings de cualquier respuesta anterior. Antes, un eco corto o una palabra suelta bastaban para que volviera a contestar lo mismo una y otra vez.
- ✋ **Ahora sí se puede interrumpir**: «para», «espera», «cancela», «repite», «más alto», «oye», «perdón», «¿cómo?» o «te equivocaste» cortan la voz. Antes el filtro de eco iba primero y descartaba estas frases si aparecían en cualquier parte de la respuesta que estaba leyendo.
- 🗣 **Vocativo «Viernes, …»**: «Viernes, para», «Viernes, pausa» o «Viernes, continúa» funcionan igual que sin la palabra clave.
- 🎚 **Interjecciones y reparaciones**: «oye», «perdón», «no» paran la voz y dejan la escucha abierta sin responder todavía; «repite», «otra vez», «más alto», «más despacio» piden la reparación en el acto. Una pregunta de una palabra («¿qué?», «¿cómo?») solo se toma como tuya si trae signos de interrogación, para no confundirla con el eco de una pregunta de Viernes.
- 🤫 **Menos ruido y menos falsos turnos**: un segmento con menos de 220 ms de voz real ya no se envía a Whisper (golpes, chasquidos o el eco del altavoz ya no inventan frases).
- ⏳ **Límite por minuto de Groq**: un `429` por minuto espera 12 s y sigue con Whisper; ya no cae al dictado de Chrome por el resto de la sesión. Solo un límite diario justifica el respaldo.
- 🧹 **Eco tras responder**: también se descarta en el cierre por silencio del VAD, en parciales y en el dictado de Chrome, también con altavoz.

## ✨ Lo nuevo en v15.3

- 🎙 **Whisper large v3 turbo (Groq)**: nuevo motor de reconocimiento de voz. Graba cada frase con el micrófono del VAD y la transcribe en Groq, que entiende mucho mejor el español con ruido que el dictado de Chrome. Se elige en **Ajustes → Interacción → Reconocimiento de voz**: Automático (recomendado), Whisper o Chrome.
- 🔁 **Respaldo automático a Chrome**: si el Worker todavía no tiene `/stt`, falla la red o Groq no responde, Viernes cambia sola al dictado de Chrome. Si elegiste Whisper explícitamente, te avisa una vez.
- ✂️ **Segmentos por voz**: 350 ms de pre-roll, cierre a los 650 ms de silencio, corte forzado a 18 s y cola secuencial de hasta 6 clips. Mientras Viernes habla solo graba si detecta voz clara sostenida unos 150 ms, para interrumpir sin tragarse su propio eco.
- 🧠 **Mismo criterio de conversación**: las frases de Whisper pasan por cancelación, pausa, confirmación, interrupción, cola de preguntas, escucha selectiva, huella de voz y palabra clave.
- 🔌 **Requiere actualizar el Worker**: añade `POST /stt` en `proxy-worker.js`. Hay que pegar el archivo completo en Cloudflare y pulsar **Deploy**; no se despliega solo.
- 💰 **Coste y privacidad**: con el micrófono activo, el audio de cada frase se envía al Worker y a Groq solo para transcribirlo; cuesta ~$0.04 por hora de audio, con mínimo de 10 s por petición. La clave de Groq sigue viviendo solo en el Worker. El dictado de Chrome, cuando se usa, también envía el audio a los servidores de Google.

## ✨ Lo nuevo en v15.2

- 🤝 **Ventana de gracia tras responder**: durante los primeros 7 segundos después de contestar se acepta cualquier frase cercana aunque no empiece por palabra interrogativa («la segunda», «eso no es»). Antes se descartaba y se cerraba el seguimiento.
- 🔧 **Frases de reparación**: «repite», «no entendí», «más despacio», «no es eso», «explícame mejor», «¿cómo?», «estás segura»… cuentan como dirigidas a Viernes sin repetir la palabra clave.
- 🧱 **No cierra el seguimiento por una sola frase ambigua**: hacen falta tres frases ambiguas seguidas para volver a exigir «Viernes»; una frase suelta ya no la deja sorda.
- 🎙 **Rechazo por cambio de voz solo con huella activa**: el filtro de parecido entre voces ya no se aplica si la huella de voz está desactivada (por defecto), que era una causa frecuente de rechazos.
- ⏳ **Preguntas sin cortar**: los parciales esperan 1,6 s antes de darse por cerrados y el silencio mínimo sube a 1,1 s en frases largas; las respuestas cortas siguen siendo rápidas.
- 🔊 **Menos bloqueos por eco**: el margen tras hablar baja de 250 a 180 ms y el bloqueo por «ya lo dije» solo aplica a frases largas, nunca a «sí»/«no».
- 👂 **Interrupción y reinicio más sensibles**: se captura la proximidad con un umbral más bajo mientras Viernes habla y el dictado se reinicia antes al terminar la voz.

## ✨ Lo nuevo en v15.1

- 🩺 **La escucha se recupera sola**: Chrome a veces deja la sesión de dictado «viva pero muda» (no entrega resultados ni avisa que terminó), sobre todo después de dormir la pantalla o cambiar de red. Un vigilante revisa cada 5 segundos que el dictado siga activo y lo reinicia si no lo está.
- ♻️ **Sesión reciclada tras 75 segundos sin eventos**: si Viernes no está ocupada y el dictado lleva demasiado tiempo sin dar señales, se cierra y se vuelve a abrir para que vuelva a oír.
- 👀 **Al volver a la pestaña** (Surface despierta o cambias de app) se reanuda el dictado y se limpia la espera de red, sin tocar nada.
- 🛟 **Errores `no-speech` y `aborted`**: además de `onend`, se programa un reintento explícito; antes, si Chrome no disparaba `onend`, la escucha podía quedarse muda para siempre.
- 🧯 **Protección de la cola**: un fallo al guardar o procesar una pregunta ya no puede romper el cierre del turno ni dejar el micrófono atascado.

## ✨ Lo nuevo en v15.0

- 🗣 **Escucha varias preguntas seguidas**: si preguntas dos cosas con una pausa breve, la segunda ya no se pierde mientras Viernes piensa o responde. Se guarda en una cola corta y se contesta en orden en cuanto termina la respuesta actual. La cola caduca a los 30 segundos y admite hasta 6 preguntas.
- 🧠 **Retoma la segunda pregunta aunque tarde**: al terminar de hablar, Viernes rescata también el parcial que el dictado aún no había cerrado como frase final. Antes, ese texto se descartaba y parecía sorda.
- 🎙 **Menos falsos positivos**: para entrar en la cola, la frase debe parecer dirigida a ella (pregunta u orden) o ser corta, cercana y —si hay huella grabada— de tu voz. La TV y la conversación ajena no llenan la cola.
- 🔁 **Sigue escuchando tras cada respuesta**: después de contestar, se mantiene la ventana de seguimiento de 12 segundos y el dictado se reinicia solo si Chrome lo corta. «Cancela» sigue borrando la cola y deteniendo todo.
- 🔬 **Por qué esta vía**: se revisó la Web Speech API de Chrome (`continuous` + resultados intermedios), el reconocimiento local con `processLocally`, y alternativas como Whisper en Groq, Moonshine, Vosk, sherpa-onnx y Silero VAD. Las alternativas locales exigen modelos o WASM y un proceso de compilación; Whisper añadiría un endpoint nuevo al Worker. Para un único `index.html` sin build, la mejor mejora práctica es exprimir el dictado continuo con una cola de turnos y segmentación por silencio (VAD), que es lo que hace esta versión.
- ⚠️ **Límite honesto**: Chrome puede tardar en cerrar una frase o cortar el dictado por red. La cola lo mitiga, pero la prueba definitiva con micrófono, eco y varias personas debe hacerse en la Surface Go.

- 🎯 **Ya no se queda callada tras oírte**: una frase solo se marca como atendida cuando de verdad se procesa. Antes, una frase descartada (sin «Viernes», voz lejana o conversación ajena) bloqueaba el reintento durante varios segundos.
- 💬 **Respuestas cortas y seguimiento natural**: después de responder, «sí», «no», «la segunda» o una orden sin repetir «Viernes» se aceptan si la voz viene de cerca. La ventana de seguimiento pasa de 8 a 12 segundos y el descanso tras charla ajena baja de 25 a 12 segundos.
- ✅ **Confirmaciones que no se tragan órdenes**: solo un «sí» o un «no» resuelve una confirmación pendiente; cualquier otra orden sigue su curso normal. Un «sí» dicho mientras Viernes termina de hablar también se atiende.
- 🎙 **Escucha forzada con caducidad**: activar el micrófono, decir «Viernes» o usar el teclado abre una ventana breve; ya no queda el modo «te escucho» activo para siempre.
- ⏱ **Voz a prueba de cuelgues**: la descarga de voz tiene límite de 15 segundos y un vigilante cierra el turno si la reproducción deja de avanzar. Así `speaking` no se queda pegado y el micrófono vuelve solo.
- 🧹 **Sin dobles respuestas**: se descartan los finales del dictado que repiten la misma frase ya procesada (parcial + final), y las interrupciones que llegan justo cuando termina la voz no se pierden.
- 👂 **Interrupciones más fiables**: una frase final con «Viernes» o una orden clara ya no se descarta porque el VAD llegue tarde; la huella de voz sin muestras suficientes cuenta como «no concluyente», no como rechazo.
- 🩺 **Menos estados atascados**: la voz del sistema y las peticiones de audio tienen respaldo, y un fallo de reproducción devuelve a Viernes a «Te escucho» en lugar de dejarla ocupada.

## ✨ Lo nuevo en v14.8

- 🗣 **Saludos que no se repiten**: al llegar, Viernes elige una apertura distinta según la hora (madrugada, mañana, tarde o noche), el día, cuánto tiempo llevabas fuera, las tareas pendientes y la próxima cita. Evita repetir las últimas 12 aperturas y nunca repite la inmediata anterior. Se puede desactivar para volver al saludo fijo.
- ❓ **Pregunta al saludar**: después del saludo pregunta si tienes **alguna orden que darle o algo que preguntarle**. La frase rota entre varias variantes; se puede activar o desactivar por voz o desde Llegada.
- 👥 **Varias personas a la vez**: el reconocimiento ahora analiza **todos los rostros** de la imagen. Elige como principal al dueño registrado (o a la cara conocida más grande), saluda por su nombre y detecta si llegaste con alguien.
- 🙋 **Acompañantes**: si hay una persona sin registrar, lo avisa una sola vez y ofrece registrarla («¿Quiere que registre a esa persona? Diga «sí» o «no»»). La confirmación caduca a los 90 segundos para que un «sí» tardío no abra acciones viejas.
- 🎙 **Registro del acompañante**: di «registra a esta persona» o «se llama Ana» y Viernes captura 3 muestras del rostro desconocido; también hay un botón **Registrar acompañante** en Llegada que captura 5. Solo guarda números, nunca fotos.
- 🧠 **Más contexto**: reconoce acompañantes ya registrados («Saludos también para Ana») y responde «¿quién está conmigo?» con lo que ve en ese momento.
- 🧹 **Ajustes nuevos**: casillas para **saludos variados**, **preguntar si quieres dar una orden** y **avisar si hay alguien más**, con comandos de voz equivalentes.

## ✨ Lo nuevo en v14.7

- 👁 **Visión activada**: el análisis visual usa `qwen/qwen3.8-27b`, el modelo multimodal vigente de Groq. Describe escenas, objetos, ropa y documentos cuando lo pides; si el campo se vacía, vuelve al OCR local. Probado de extremo a extremo en producción (≈1 s por foto).
- 🪪 **Identidad facial local**: Viernes puede reconocer a las personas registradas y saludarlas por su nombre. Usa **face-api.js** (TinyFaceDetector + 68 puntos + red de reconocimiento) y guarda **solo una huella numérica de 128 valores por rostro**, nunca fotos.
- 🙋 **Registro guiado**: Llegada → **Registrar persona** abre una cámara con nombre y relación; captura **5 muestras**, las promedia y las guarda en el dispositivo. Puedes registrar, probar y borrar personas, y repetir el registro si cambia el aspecto (barba, lentes).
- 🗣 **Saludo por nombre**: plantilla configurable «Bienvenido, {nombre}.»; si no reconoce a la persona, usa el saludo normal. La opción «Saludar solo a personas registradas» evita saludar a desconocidos.
- 🎚 **Ajuste fino**: exigencia del reconocimiento (0.50 recomendado) y margen entre personas (0.06) para no confundir parecidos; se exige **2 coincidencias seguidas** antes de dar por cierta la identidad.
- 🧠 **Comandos nuevos**: «¿me reconoces?», «registra mi rostro», «a quién reconoces», «borra los rostros», «activa/desactiva el reconocimiento» y «qué ves».
- 🔒 **Privacidad primero**: el reconocimiento ocurre en el dispositivo y nunca sube rostros. El análisis visual envía una foto a Groq **solo cuando lo pides** (botón «Analizar lo que ve ahora» o «qué ves»); el prompt prohíbe identificar personas por nombre.
- ⚠️ **Límites honestos**: luz, distancia, ángulo y parecidos afectan la identidad; los niños cambian rápido. La primera vez se descargan ≈8.4 MB (librería + modelos) y quedan en caché; después el reconocimiento va a ~1 fps en la Surface Go. El ajuste fino debe hacerse en la Surface.

## ✨ Lo nuevo en v14.6

- 👁 **Vigilancia de llegada**: nueva pestaña **Llegada**. Viernes abre la cámara y vigila la entrada sin subir video a ningún lado. Si no ve a nadie durante el tiempo de ausencia (10 min por defecto), queda esperando; cuando vuelve a detectar una persona durante varias capturas seguidas, dice **«Bienvenido, Señor.»**.
- 🧠 **Detección local con MediaPipe**: el detector de caras corre en el dispositivo (WASM/GPU cuando está disponible, CPU como respaldo). La primera vez descarga unos 4.5 MB; después queda en caché.
- ⚙️ **Configurable**: cámara (con botón «Buscar cámaras»), alcance corto o largo, minutos de ausencia, minutos entre saludos, texto del saludo, reanudar el micrófono después de saludar y activar la vigilancia al abrir Viernes.
- 🎛 **Control rápido**: botón **👁 Llegada** en la barra en vivo, chip flotante con vista previa y botón para detener, y botón «Probar saludo» en la configuración.
- 🗣 **Por voz**: «vigila la llegada», «activa la vigilancia», «detén la vigilancia» y «cómo va la vigilancia».
- 🖥 **Pensado para la Surface Go**: conectada a la corriente, pantalla siempre encendida, Chrome/Edge abierto en esta pestaña y la cámara apuntando a la entrada. Tras reiniciar, toca una vez la pantalla para habilitar el audio del saludo.
- ⚠️ **Límites honestos**: si la pestaña se oculta, el equipo se suspende o se bloquea la pantalla, el navegador apaga la cámara. El saludo detecta personas, no identidades: también puede saludar a familiares o visitantes.

## ✨ Lo nuevo en v14.5

- 🗣 **Sin sonidos raros al empezar**: se quitó la muletilla hablada que sonaba como «nmn»; Viernes empieza directo con la respuesta y el reloj sigue en «pensando» mientras espera. También se limpian interjecciones sueltas («mmm», «eh») al inicio de una frase.

## ✨ Lo nuevo en v14.4

- ⚡ **Respuestas más rápidas y con más criterio**: el modo automático ya no dispara el razonamiento extremo por una opinión casual («¿qué opinas…?»); reserva la profundidad para cuando de verdad se pide. También se acortaron los presupuestos de tokens y la respuesta hablada.
- 🧠 **Menos preguntas devueltas**: ante una opinión o un consejo, Viernes toma postura y explica por qué, en vez de contestar con otra pregunta.
- 🌐 **Búsqueda web solo cuando hace falta**: noticias, precios, clima, resultados o datos frescos. La charla, las explicaciones y las opiniones ya no esperan la búsqueda ni reciben resultados irrelevantes.
- 🗣 **Voz más natural**: el reloj permanece en «pensando» mientras genera (no finge que habla en silencio) y la primera cláusula se manda a sintetizar antes para que la voz arranque cuanto antes.
- 🛡 **Sin cortes falsos**: un ruido, la TV o el eco del altavoz ya no cancelan la respuesta; la interrupción se valida por palabras y por tu voz. «Cancela» sigue funcionando siempre.
- 🧹 **Sin marcas de cita**: se eliminan corchetes y números de fuente antes de hablar.

## ✨ Lo nuevo en v14.3

- 🟡 **Reloj amarillo**: los dígitos y los segundos del reloj pasan a amarillo cálido con brillo dorado; el resto de la interfaz conserva su color original.
- 🔴 **Rojo al responder**: mientras Viernes contesta, el reloj se pone rojo para que se note de un vistazo. En espera y escucha queda amarillo; al pensar, el orbe y la etiqueta se tiñen de ámbar.
- 👩 **Viernes habla de sí misma en femenino**: «Lista», «quedo atenta», «estoy preparada». El cerebro recibe la instrucción explícita de usar femenino al describirse, sin cambiar el género de tus datos, tareas ni eventos.

## ✨ Lo nuevo en v14.1

- 🌅 **Resumen programado a tu hora**: elige una hora (por defecto 7:30) y Viernes te entrega cada día un resumen con **noticias, clima y tareas pendientes**. También incluye la agenda del día.
- 🗣 **Por voz o en Herramientas**: «programa el resumen a las 7 de la mañana», «quiero el resumen todos los días a las 6:30», «a qué hora es el resumen» o «desactiva el resumen diario». En **Herramientas → Resumen programado** hay casilla, selector de hora y «Probar ahora».
- 📰 **Noticias reales**: titulares de Google News (México e internacional) con respaldo del buscador del cerebro si el feed falla.
- ☔ **Clima y tareas**: usa la última ubicación conocida (sin pedir permiso al despertar) y remarca paraguas si hay más de 60 % de lluvia; enumera tus tareas pendientes y la agenda de hoy.
- 🔔 **Aviso y voz**: muestra la tarjeta, lanza una notificación si están permitidas y lo dice en voz alta.
- ⏱ **Sin repetir**: se entrega una sola vez al día. Si no abriste Viernes a esa hora, no suena un resumen viejo más de 6 horas después. Como es una app web, necesita estar abierta para avisar.

## ✨ Lo nuevo en v14

- 🧠 **Memoria profunda que aprende sola**: Viernes extrae datos duraderos de lo que cuentas (quién eres, trabajo, familia, gustos, rutinas, salud, metas, lugares y fechas) en cada turno, sin que tengas que decir «recuerda que…». Cada pocos turnos una consolidación con el cerebro ordena y completa el perfil. Todo se guarda en tu teléfono y puedes verlo, editarlo o borrarlo.
- 🗂 **Perfil por categorías**: panel con identidad, trabajo y estudios, familia, gustos, rutinas, salud, metas, lugares, fechas, preferencias y otros. Botones para editar (✎) o borrar (×) cada dato, «Aprender ahora», «Ver perfil» y «Borrar perfil».
- 📅 **Agenda y eventos**: «agenda una reunión mañana a las 3», «qué tengo hoy», «mi agenda», «borra el evento 2». Interpreta fechas en español (hoy, mañana, días de la semana, «25 de diciembre», «en 3 días») y horas con AM/PM; «a las 3» se toma como tarde.
- 🛒 **Listas personalizadas**: súper, viaje, pendientes, regalos o cualquier nombre. Agrega, quita, marca como listo y vacía por voz.
- 🎂 **Cumpleaños**: «el cumpleaños de Ana es el 5 de mayo», «quién cumple años este mes», «cuánto falta para el cumpleaños de Ana».
- 💳 **Gastos**: «gasté 250 en comida», «cuánto he gastado hoy/esta semana/este mes», resumen por categoría y borrado.
- 🔁 **Hábitos y rachas**: «crear hábito leer 10 minutos», «marcar hábito leer», «racha del hábito leer», «mis hábitos».
- 📓 **Diario y ánimo**: «hoy me siento cansado», «anota en mi diario…», «cómo me he sentido» con resumen de los últimos siete días.
- 🌅 **Resumen del día**: agenda, tareas, cumpleaños, hábitos pendientes y gastos de hoy en una sola respuesta.
- 🎲 **Utilidades rápidas**: lanzar moneda o dados, elegir entre opciones, cuenta regresiva a una fecha o festivo («Navidad», «Año Nuevo») y hora en otras ciudades.
- 🔗 **Contexto conectado**: el perfil, la agenda, las listas, los hábitos y los gastos se inyectan en el prompt para que las respuestas usen tu vida real sin recitarla.
- 💾 **Copia de seguridad ampliada**: el JSON ahora incluye perfil, agenda, listas, cumpleaños, gastos, hábitos y diario, con importación que evita duplicados.
- 🕐 **Todo lo de v13 sigue**: reloj a todo lo ancho, app de Chrome, dictado con reintentos, escucha selectiva, huella de voz, visión/OCR, imágenes, traducción, divisas y habilidades Muse. *(Las utilidades de gastos, hábitos, diario y la biblioteca Muse se retiraron en v16.5.)*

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

1. Abre la página en **Chrome o Edge** (recomendados).
2. Permite el **micrófono** una sola vez.
3. Toca el **orbe** para activar la escucha.
4. Di **«VIERNES, ¿qué hora es?»** y escucha la respuesta.

Tras cada respuesta, por defecto Viernes cierra la puerta de escucha y queda **en espera** para no perder turnos por pausas, TV o ecos. Para volver a hablarle, di **«Viernes»** o pulsa **🎙 Hablar** (o toca el orbe). Si prefieres seguir preguntando de corrido sin repetir la palabra mágica, activa **Mantener 12 s de seguimiento después de cada respuesta** en **Ajustes → Herramientas → Escucha selectiva**. También puedes escribir en la caja inferior.

## 🎧 Que no confunda tu voz con la televisión

- **Modo discreto** (Ajustes → Herramientas → Escucha selectiva, activado por defecto): el audio se analiza en el dispositivo y solo se envía a Gemini durante una ventana de conversación y cuando hay **voz cercana**. La ventana inicial dura 15 s; al terminar cada respuesta la puerta se cierra por defecto (el seguimiento opcional de 12 s se activa en Ajustes): en espera, la TV y las conversaciones ajenas no llegan a Gemini. Mientras Viernes habla, piensa, usa una herramienta o grabas tu huella no se envía micrófono.
- **Centinela de «Viernes»**: en espera, el dictado del navegador (Chrome/Edge) escucha la palabra clave y el nivel PCM local confirma que viene de cerca; «el viernes tengo cita» no despierta y el eco de la última respuesta se ignora hasta 10 s. Si el centinela no está disponible o se deniega el micrófono, Viernes lo indica y queda el botón **🎙 Hablar** y el orbe.
- **Al despertar no se pierde el inicio**: se envían a Gemini hasta 1.5 s del audio reciente (anillo PCM local) justo antes de la frase.
- **VAD adaptado al modo y audio proactivo**: en modo discreto (el filtro local ya descarta TV y ruido) Gemini Live usa inicio con sensibilidad alta, fin con sensibilidad baja, 150 ms de prerrelleno y 950 ms de silencio para no cortar la petición en pausas breves; la cola local tras cada bloque de voz es de 1300 ms. En modo continuo mantiene sensibilidad baja de inicio y fin, 250 ms de prerrelleno y 620 ms de silencio. En ambos casos usa `proactivity.proactiveAudio`, una regla de escucha selectiva y otra para esperar la petición completa antes de contestar.
- **Anti-eco y órdenes de parada**: se descarta el eco de la propia voz (por palabras, no solo por parecido), se detecta barge-in cuando hablas por encima y «para», «espera», «basta», «cállate», «detente», «no sigas» o «Viernes, para» detienen la voz al instante.
- **Huella de voz** (opcional en Ajustes → Herramientas): graba 6 s de tu voz; Viernes compara la forma del espectro de cada frase con tu huella en el centinela, la puerta y las confirmaciones. Se calcula y guarda en tu dispositivo; si hay pocas muestras o no hay huella, no bloquea.
- **Voz cercana**: el micrófono usa **cancelación de eco, supresión de ruido y ganancia automática**, y el umbral RMS se adapta al ruido de fondo.
- **Keepalive**: cada ~30 s se envía un bloque de 100 ms de silencio PCM si no hay audio, sin hacerlo en pausa ni mientras Viernes habla, para que Google no cierre la sesión por inactividad.
- **Si desactivas el modo discreto**, el micrófono vuelve a enviarse de forma continua a Gemini (más simple, pero la TV y las voces de fondo vuelven a oírse).
- El análisis de proximidad, la huella de voz y el anillo PCM ocurren en el dispositivo; no se guarda audio. El centinela usa la Web Speech API del navegador (ver **Privacidad y datos**).

## 🧩 Habilidades personalizadas

Las habilidades son opcionales: cada una es un nombre, unas palabras clave y unas instrucciones de texto que Viernes sigue cuando se activa.

- **Crear**: Herramientas → Habilidades → nombre, palabras clave e instrucciones → **Crear habilidad**. También se pueden importar desde una copia de seguridad.
- **Usar**: «activa la habilidad …», «modo …», o simplemente habla usando una de sus palabras clave. Si hay una habilidad activa, se aplica a todas las respuestas; también puedes decir «sal del modo activo».
- **Duración**: una habilidad activa dura 45 minutos. Las que se activan por palabras clave se aplican solo a ese turno.
- **Ver o borrar**: «qué habilidades tienes» muestra la tarjeta; en Herramientas cada habilidad personalizada tiene su botón **Borrar**.

**Seguridad**: las instrucciones son texto, nunca código; se añaden al prompt como guía con prioridad sobre el estilo general, pero sin poder saltarse la seguridad ni los permisos de Viernes. No ejecutan acciones por sí solas.

## 👀 Ojos grandes, boca expresiva y app de Chrome

- **Solo ojos, grandes y reactivos**: sin cuerpo, halo, tintes ni brillo; dos ojos blancos grandes que parpadean y miran según el estado (atentos al escuchar, entrecerrados al pensar, bajos y apagados si hay error). Su escala, brillo y sombra siguen el nivel real de la voz (micrófono o Gemini Live), y se pausan con la pestaña oculta o en modo ahorro.
- **Boca al hablar**: oculta fuera de `speaking`; al hablar se despliega debajo de los ojos, con el mismo brillo blanco, y cambia de gesto (ovalada, abierta, redonda, ancha) a manera de estado de ánimo mientras abre y cierra al ritmo de la voz. Con movimiento reducido o modo ahorro queda abierta y quieta.
- **Tema blanco y negro**: fondo negro profundo, estrellas blancas tenues y toda la interfaz en escala de grises (reloj, controles, tarjetas, modales, teclado y ajustes). Los estados se transmiten con intensidad de gris, la expresión de ojos y boca y el brillo del reloj.
- **Reloj compacto en la parte inferior**: hora y segundos con ancho fijo para que no baile al cambiar de minuto, con la fecha debajo. Sin etiqueta de estado permanente: la píldora solo aparece ante errores reales.
- **Controles como burbujas**: los botones de la conversación (hablar, pausa/continuar, cámara, llegada, pantalla, intérprete y fin) son círculos solo con icono en blanco y gris; el nombre y el estado se leen en `title` y `aria-label`. El intérprete muestra una insignia con el idioma activo.
- En teléfonos, ventanas bajas o teléfonos acostados el bot, el reloj, las burbujas y la píldora de error se compactan y recolocan para no taparse entre sí.
- Para instalarla como aplicación, toca la **burbuja de instalar** (icono de descarga, arriba a la izquierda) o entra en **Herramientas → Aplicación de Chrome** y pulsa **Instalar app**. Chrome abre su diálogo de instalación; en Android puede aparecer como «Añadir a pantalla de inicio».
- Si el navegador no ofrece el diálogo, usa el menú **⋮ → Instalar aplicación**. En iPhone o iPad: Safari → Compartir → «Añadir a pantalla de inicio».
- La app instalada se abre en su propia ventana, sin barra del navegador, y usa los mismos datos guardados.

El `manifest.webmanifest` declara los íconos y el modo `standalone`. `sw.js` es un service worker mínimo que **no cachea nada**: existe para que Chrome permita instalar la app y siempre sirve la versión nueva.

## 🖥 Modo llegada en la Surface Go

1. **Windows**: enchufa la Surface, entra en Configuración → Sistema → Energía y suspensión y pon **«Nunca»** en suspensión y en apagar la pantalla. Desactiva también el bloqueo dinámico si aparece.
2. **Permiso de cámara**: en Chrome o Edge, abre el candado de la barra de direcciones → Cámara → **Permitir**. Si usas la app instalada, revisa el permiso de la app de Chrome.
3. **Viernes**: Configuración → **Llegada** → «Buscar cámaras», elige la cámara que mira a la entrada. Para una habitación usa **alcance largo**; para una puerta muy cerca, **corto**.
4. Ajusta **minutos sin verte** (10 por defecto), **minutos entre saludos** (10), el **saludo** («Bienvenido, Señor.») y el **saludo si reconoce** («Bienvenido, {nombre}.»). Deja activadas las casillas **Saludos variados e inteligentes** y **Preguntar si quiero dar una orden o hacer una pregunta**, y «Reanudar el micrófono después de saludar» si quieres poder hablarle al llegar.
5. **Personas reconocidas**: en esa misma pestaña pulsa **Registrar persona**, escribe el nombre y la relación (opcional), mira de frente y captura 5 muestras. Repite para cada persona. Si quieres que solo salude a quienes registraste, activa «Saludar solo a personas registradas».
6. **Acompañantes**: deja activada «Avisar si hay alguien más y ofrecer registrarlo». Cuando llegues con otra persona, Viernes lo dirá y preguntará si quieres registrarla; responde «sí» o di «registra a esta persona» / «se llama Ana». También puedes pulsar **Registrar acompañante** para capturar su rostro con nombre.
7. Pulsa **Activar vigilancia** y deja la pestaña visible. El chip de la izquierda muestra la vista previa y el estado; la **×** detiene la vigilancia. Con personas registradas, el chip muestra «Vigilando · Nombre» y, si hay acompañantes, los añade.
8. Para probar sin esperar 10 minutos, baja «minutos sin verte» a **1**, aléjate de la cámara y vuelve. Después restaura el valor de 10.
9. Tras reiniciar la Surface, toca una vez la pantalla para que Chrome habilite el audio del saludo.

La detección es **local**: MediaPipe detecta que hay caras y face-api calcula la huella numérica de cada rostro en el dispositivo; el video y los rostros nunca se envían al Worker ni a Groq. Si la pestaña se oculta, el equipo se suspende o la pantalla se bloquea, el navegador apaga la cámara y la vigilancia se pausa; al volver, intenta reconectarla. Si no reconoces a alguien, borra su registro o desactiva el reconocimiento; el saludo genérico sigue funcionando para cualquier persona, y los saludos variados cambian según la hora y el contexto sin salir a la nube.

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
| «¿Qué sabes de mí?» / «ver mi perfil» | Resume el perfil aprendido |
| «Aprende de esta conversación» / «actualiza mi perfil» | Consolida lo hablado con el cerebro |
| «Activa/desactiva el aprendizaje automático» | Controla la memoria profunda |
| «Olvida que…» / «olvida todos mis datos» | Borra datos (pide confirmación) |
| «Borra mi perfil» | Borra todo el perfil (pide confirmación) |
| «Añade una instrucción: respóndeme directo» | Instrucción permanente |
| «A partir de ahora háblame en inglés» | Instrucción permanente |
| «Modo …» / «activa la habilidad …» | Activa una habilidad personalizada |
| «Qué habilidades tienes» | Muestra tus habilidades personalizadas |
| «Sal del modo activo» | Desactiva la habilidad |

### Agenda, listas y vida diaria

| Dices | Resultado |
|---|---|
| «Agenda una reunión con Ana mañana a las 3» | Crea un evento (3 → 15:00) |
| «Qué tengo hoy» / «mi agenda» / «qué tengo el lunes» | Muestra eventos |
| «Borra el evento 2» / «borra los eventos de hoy» | Elimina eventos |
| «Agrega leche a la lista del súper» | Añade a una lista con nombre |
| «Mi lista del súper» / «mis listas» | Muestra listas y pendientes |
| «Marca leche en la lista del súper» / «quita el pan de la lista» | Marca o quita artículos |
| «El cumpleaños de Ana es el 5 de mayo» | Guarda un cumpleaños |
| «Quién cumple años este mes» / «cuánto falta para el cumpleaños de Ana» | Consulta cumpleaños |
| «Dame el resumen del día» | Agenda, tareas y cumpleaños |
| «Programa el resumen a las 7 de la mañana» | Activa el resumen diario con noticias, clima y tareas |
| «Quiero el resumen todos los días a las 6:30» | Cambia la hora del resumen |
| «A qué hora es el resumen» / «desactiva el resumen diario» | Consulta o cancela la programación |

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
| «Qué ves» | Analiza la escena actual si la vigilancia o la cámara están abiertas |
| «¿Me reconoces?» | Compara tu rostro con las personas registradas en este dispositivo |
| «Registra mi rostro» | Abre el registro facial con nombre y relación |
| «A quién reconoces» / «cuántas personas reconoces» | Lista las personas registradas |
| «Borra los rostros» | Borra todos los registros (pide confirmación) |
| «Activa/desactiva el reconocimiento de rostros» | Enciende o apaga la identidad local |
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
| «Vigila la llegada» / «detén la vigilancia» | Activa o apaga la cámara de llegada |
| «Cómo va la vigilancia» | Dice si está activa, esperando o apagada |
| «¿Quién está conmigo?» / «¿hay alguien más?» | Dice si ve acompañantes conocidos o sin registrar |
| «Registra a esta persona» / «se llama Ana» | Captura y registra al acompañante desconocido |
| «Activa/desactiva los saludos variados» | Cambia entre saludo contextual y saludo fijo |
| «No me preguntes por órdenes» / «pregúntame si tengo una orden» | Controla la pregunta al saludar |
| «No avises si hay alguien más» / «avisa si hay alguien más» | Controla el aviso de acompañantes |
| «Cancela» / «cállate» / «detente» | Detiene voz y razonamiento al instante |
| «Termina la sesión» | Apaga el micrófono y cierra el modo voz |

**«Cancela» siempre funciona**: no necesita la palabra mágica y se atiende aunque Viernes esté hablando o pensando. La escucha sigue viva durante la respuesta solo para detectar esa cancelación.

## ⚙️ Ajustes

El panel de configuración tiene siete pestañas:

- **Conexión** — URL del Worker, modelo de Groq, tu nombre y cómo te llamo.
- **Voz** — voz neuronal de Edge, velocidad, **volumen de la voz de Gemini Live**, **leer en voz alta avisos y respuestas escritas** (la voz de Gemini Live siempre suena) y aviso de lo que oye.
- **Interacción** — motor fijo **Gemini Live 1**, voz de Gemini Live, estado de conexión, frase de acceso y notificaciones.
- **Llegada** — vigilancia con cámara, alcance, minutos de ausencia y entre saludos, saludo genérico y saludo con nombre, **saludos variados**, **preguntar si quieres dar una orden**, **avisar de acompañantes**, cámara, reanudar micrófono, activación automática y **personas reconocidas** (registrar persona, registrar acompañante, probar, borrar, exigencia y margen).
- **Inteligencia** — profundidad de razonamiento (automática, rápida, equilibrada, profunda o extrema), streaming para respuestas escritas y ubicación.
- **Herramientas** — memoria profunda (aprendizaje automático, ver/editar/borrar perfil), **resumen programado (hora, prueba y estado)**, subtítulos, pantalla despierta, sugerencias, **sonidos breves de interfaz**, **rendimiento** (modo automático/ahorro/máximo, autorreparación, medir rendimiento, solo diagnosticar y estado en vivo), **modo discreto de escucha selectiva** (filtro local de TV y conversaciones ajenas), **seguimiento opcional de 12 s tras cada respuesta**, **huella de voz** (grabar 6 s, borrar, activar filtro y ver estado), idioma del intérprete, instrucciones permanentes, permisos, visión/OCR, habilidades personalizadas y datos guardados.
- **Pruebas** — **autoanálisis y autorreparación** (analizar y reparar, solo diagnosticar, comandos de voz y detalle completo de rendimiento, memoria, audio, sesión, centinela, red, almacenamiento y errores) y **diagnóstico clásico** de micrófono, cerebro, voz Edge y herramientas.

Todo se guarda en `localStorage` del navegador. La conversación no se muestra en una lista: solo existe la tarjeta del resultado actual y la voz.

## 🧠 Cómo piensa

- **Razonamiento adaptativo**: sube la profundidad cuando la pregunta es analítica o compleja.
- **Modo extremo**: razona desde primeros principios, contrasta la web como evidencia parcial y llega a una conclusión propia. Se activa por voz («modo extremo») o en Ajustes.
- **Streaming**: acelera las respuestas escritas del cerebro de Viernes; la voz de Gemini Live ya responde en tiempo real.
- **Honestidad**: si no sabe o no puede verificar algo, lo dice; no inventa cifras ni fuentes.
- **Contexto**: cada respuesta incorpora tus instrucciones, tu perfil aprendido, la agenda, las tareas pendientes, las listas, los cumpleaños próximos, las notas recientes y la habilidad activa.

## 🔒 Privacidad y datos

- La clave de Groq y la de Gemini viven **solo en el Worker**, nunca en la página.
- **Con Gemini Live 1 (único motor de voz desde v16.2)**, en **modo discreto** (por defecto) el navegador analiza el PCM 16 kHz en el dispositivo y solo envía a Google tu voz cercana durante la ventana de conversación (más hasta 1.5 s del anillo reciente al decir «Viernes»). La voz sintetizada (PCM 24 kHz) vuelve por el mismo WebSocket cifrado. **En espera, el detector de «Viernes» usa el reconocimiento de voz del navegador (Web Speech API de Chrome/Edge)**, que puede enviar el audio a los servidores de Google para dictarlo; solo se busca la palabra clave y se valida con el nivel local. Si desactivas el modo discreto, el micrófono vuelve a enviarse de forma continua a Gemini. El Worker solo emite el token efímero con `GEMINI_API_KEY`; no ve ni almacena el audio. Google procesa el audio para la conversación: en el **plan gratuito** de la API puede usar el contenido para mejorar sus servicios, así que si te importa la confidencialidad usa el nivel de pago. El puente a herramientas envía a Google solo el texto de `peticion` y el resultado textual de Viernes; las notas, tareas, agenda y demás siguen guardadas en tu navegador y nunca se suben salvo en ese texto necesario para responder.
- El texto de las herramientas y la generación de respuestas del cerebro de Viernes se envían a Groq a través del Worker. La voz Edge solo se usa para avisos, recordatorios y respuestas escritas; en la conversación en vivo manda Gemini Live. En modo discreto, el dictado de Chrome/Edge se usa como centinela de «Viernes» en espera. El VAD local, el anillo PCM y la detección de proximidad siguen siendo locales.
- Notas, tareas, datos personales, **perfil aprendido, agenda, listas, cumpleaños**, habilidades personalizadas, ajustes y temporizadores se guardan **en tu navegador**.
- La extracción local del perfil ocurre en tu dispositivo y funciona sin red. Nunca guarda contraseñas, teléfonos, direcciones, tarjetas ni datos bancarios; esas frases se descartan.
- **Redacción de secretos (v16.8)**: antes de guardar o mostrar texto, Viernes oculta por patrones claves privadas, tokens, contraseñas, códigos OTP, cookies, cabeceras de autorización, parámetros sensibles y tarjetas válidas (Luhn) sustituyéndolos por `[hidden]`. Se aplica a registros, memoria, perfil, notas, tareas, resultados de herramientas, exportación e importación JSON. Es una defensa por patrones y puede fallar con formatos muy raros; el prompt además prohíbe leer secretos en voz alta y los datos sensibles del perfil se rechazan.
- **Huella de voz (v16.8)**: la forma del espectro de tu voz se calcula y guarda solo en tu navegador (`voiceProfile` en la configuración local), nunca se envía al Worker ni a Google. La calibración usa el analizador del micrófono de Live o uno temporal y no manda audio adicional; mientras grabas, la puerta de envío permanece cerrada. El filtro es opcional y no bloquea si hay pocas muestras o no hay huella.
- Puedes ver, editar o borrar cualquier dato del perfil desde **Herramientas → Memoria profunda**.
- El resumen programado consulta titulares públicos de Google News a través de `api.rss2json.com` y el clima de Open-Meteo. Solo se envía la dirección del feed y las coordenadas; no se envía tu perfil ni tu audio. Para el clima, si la geolocalización falla se usa la última ubicación guardada o, si no existe, una estimación aproximada por IP de BigDataCloud (`reverse-geocode-client`); esa estimación no se guarda como ubicación.
- Las habilidades personalizadas que creas o importas se guardan solo en tu navegador; no se descargan catálogos externos ni se envía nada de tu audio o de tus datos.
- El OCR se ejecuta **en tu dispositivo** con Tesseract.js.
- El **reconocimiento facial** corre en tu dispositivo con face-api.js. Se guarda solo un descriptor numérico de 128 valores por persona en `localStorage` (`viernes_rostros_v1`); **no se guardan fotos ni video** y los rostros nunca se envían al Worker ni a Groq. Puedes borrar a una persona o todos los rostros desde Llegada.
- Los **saludos de llegada** se generan en el dispositivo con la hora, el día, la agenda y las tareas; las últimas 12 aperturas se guardan en `viernes_saludos_v1` solo para no repetirlas. La pregunta de orden y el aviso de acompañantes no llaman a la nube. La confirmación pendiente caduca a los 90 segundos.
- El **análisis visual** envía una foto a Groq solo cuando tú lo pides (botón «Analizar lo que ve ahora», «qué ves» o cámara). La foto se reduce antes de enviarse y no se guarda. El prompt prohíbe identificar personas por nombre; la identidad se resuelve aparte, en local.
- Puedes exportar tu perfil, notas, tareas, agenda, listas, cumpleaños, habilidades personalizadas y recordatorios a JSON, importarlos en otro dispositivo o borrarlos desde Herramientas. Los ajustes de cada dispositivo no se copian.

## 🚀 Puesta en marcha

### 1. Worker proxy (Groq + voz + Whisper + Gemini Live)

1. Crea una cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages → Create → Create Worker**.
3. Pega el contenido completo de `proxy-worker.js`.
4. En *Variables* añade el secreto `GROQ_API_KEY` con tu clave de [console.groq.com/keys](https://console.groq.com/keys).
5. **Obligatorio (Gemini Live)** — crea una clave en [Google AI Studio](https://aistudio.google.com/apikey) (tiene nivel gratuito con límites) y añádela como secreto `GEMINI_API_KEY` en el mismo Worker. Sin este secreto Gemini Live no puede conversar: la app queda reintentando cada 60 s, lo indica en Ajustes y `/ping` devuelve `live: false`; no vuelve al motor clásico.
6. **Deploy** y copia la URL (`https://viernes-proxy.tu-usuario.workers.dev`).
7. Abre Viernes y, si usas otro Worker, pon su URL en **Ajustes → Conexión → URL del proxy** (se guarda en este navegador). La URL por defecto está en `index.html` (`DEFAULT_CFG.proxy`).

> **Importante (v16.0):** el Worker ahora incluye `POST /live-token` (token efímero de Gemini) y `/ping` informa `live: true` / `liveModel`. Si ya lo tenías desplegado, vuelve a pegar el `proxy-worker.js` completo y pulsa **Deploy**; si no, Gemini Live no podrá abrir sesión y lo indicará en Ajustes. Las versiones v15.3–v15.5 ya pedían `POST /stt` (Whisper); la v16.0 añade lo de Gemini sin cambiar `/stt` ni `/tts-edge`. Las versiones v16.4 y v16.8 no cambian el Worker.
>
> Cómo comprobar Gemini: en **Ajustes → Interacción**, el estado debe decir que el Worker tiene `GEMINI_API_KEY` y el botón **Probar Gemini Live** debe responder «Conexión correcta con gemini-live-1 · voz Aoede». Después activa el micrófono y habla: Gemini Live es el único motor y se reconecta solo si se cae la conexión.

El Worker solo acepta peticiones desde los orígenes permitidos (GitHub Pages y localhost).

### 2. Abrir la página

El micrófono necesita **HTTPS** o **localhost**:

- **Local:** `python -m http.server 8000` → <http://localhost:8000>
- **Publicado:** GitHub Pages (HTTPS, el micrófono funciona)

### 3. Alexa (opcional)

`alexa-skill/` contiene un puente para usar el mismo Worker desde una skill de Alexa. Requiere configurar la skill en la consola de Amazon; no es necesario para la web.

### 4. Android y escritorio (opcional)

- `android/` contiene el proyecto mínimo del APK (alarmas y servicio de voz); GitHub Actions lo compila con `.github/workflows/android.yml` al cambiar esa carpeta o manualmente con *workflow_dispatch*.
- `viernes-desktop/` contiene el envoltorio Electron para abrir Viernes como app de escritorio con integración local. No incluye `node_modules`: ejecuta `instalar-deps.bat` (o `npm install`) dentro de esa carpeta la primera vez.

## ⚠️ Limitaciones

- **Chrome y Edge** son los navegadores recomendados: el centinela de «Viernes» usa su dictado (Web Speech API) y el botón **🎙 Hablar** funciona en navegadores compatibles con micrófono; en los demás siempre queda el texto.
- **Gemini Live 1** necesita conexión, el Worker actualizado con `/live-token` y el secreto `GEMINI_API_KEY`; su plan gratuito tiene límites de uso y puede usar el contenido para mejorar servicios (el de pago cuesta ~$0.005/min de audio de entrada y ~$0.018/min de salida). El WebSocket se cierra por inactividad tras ~120 s sin mensajes del cliente; en v16.4 un keepalive de 100 ms de silencio PCM cada ~30 s lo evita (no se envía en pausa ni mientras habla). Google puede pedir reconexión (`GoAway`) cada ~57 min: la app reconecta sola sin límite de intentos y nunca cambia al motor clásico. En **modo discreto**, si el navegador no soporta el dictado (Web Speech API) o se deniega el micrófono, el centinela de «Viernes» no está disponible y hay que usar **🎙 Hablar** o tocar el orbe/estado. Si el micrófono está bloqueado o no hay audio, revisa permisos y que la página esté en HTTPS/localhost. La voz y el acento dependen de la voz elegida; `es-MX` fuerza español mexicano. La primera prueba real con audio debe hacerse en la Surface Go.
- La pestaña debe estar abierta; si el sistema la suspende, la escucha se pausa.
- La cámara, la pantalla, el portapapeles y compartir necesitan un toque del usuario y permisos del navegador.
- El modelo de visión `qwen/qwen3.8-27b` depende de tu cuenta de Groq; si falla o vacías el campo, Viernes lee el texto con OCR local y no envía imágenes.
- El análisis visual es por foto, no video continuo: cada captura tarda alrededor de un segundo y consume tokens de Groq.
- El reconocimiento facial necesita luz razonable y el rostro a partir de ~100 px; puede confundir gemelos o parecidos. Con varias personas funciona mejor si están separadas y de frente; si el acompañante está de perfil o muy lejos, puede no detectarlo. La primera vez descarga ≈8.4 MB (librería y modelos) y el registro se hace por persona en ese dispositivo. Un rostro es un dato biométrico: registra solo a quienes den su consentimiento y borra el registro si deja de ser necesario.
- El aviso de acompañante se repite como máximo cada 90 segundos y la confirmación «sí/no» caduca en 90 segundos; si llega tarde, no se ejecuta ninguna acción vieja. Los saludos variados solo cambian la forma de saludar, no la identidad de quien llega.
- La generación de imágenes usa un servicio externo gratuito (Pollinations) y puede tardar o fallar puntualmente.
- La voz Edge necesita conexión; si falla, se usa la voz del sistema.
- Las habilidades personalizadas son texto local y funcionan sin conexión.
- La extracción local del perfil funciona sin conexión; la consolidación con el cerebro (cada pocos turnos o al pedir «aprende ahora») necesita el Worker y puede fallar sin red sin perder lo ya aprendido localmente.
- La agenda, las listas, los cumpleaños, las notas y las tareas son locales a ese navegador: no se sincronizan entre dispositivos salvo con la exportación/importación JSON.
- El resumen programado **solo se entrega con Viernes abierta** (pestaña o app instalada). Los navegadores no permiten ejecutar tareas con la aplicación cerrada; si se abre más de 6 horas tarde, el resumen de ese día se omite para no sonar fuera de contexto.
- Las noticias dependen del feed público de Google News y de `rss2json.com`; si ambos fallan, el resumen omite las noticias y sigue con clima y tareas.

## 🧰 Estructura

```
viernes-asistente/
├── index.html            # app completa: UI, voz, herramientas y ajustes
├── proxy-worker.js       # Groq + búsqueda web + voz Edge + Whisper + token Gemini Live + memoria
├── manifest.webmanifest  # PWA: nombre, íconos y modo standalone
├── sw.js                 # service worker mínimo para poder instalarla (sin caché)
├── icon.svg / icon-192.png / icon-512.png  # íconos
├── servidor.bat          # servidor local rápido en Windows (Python)
├── alexa-skill/          # puente opcional para Alexa
├── android/              # proyecto opcional del APK (alarmas y voz)
├── viernes-desktop/      # envoltorio opcional Electron (sin node_modules; usar instalar-deps.bat)
└── .github/workflows/android.yml  # compilación opcional del APK
```

La URL del Worker se ajusta en **Ajustes → Conexión**; no hay archivos `config*.js` que editar.

## 🔧 Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| «No pude conectar con mi cerebro» | Worker caído o clave inválida | Revisa el secreto `GROQ_API_KEY` y la URL en Ajustes |
| `403 Origen no autorizado` | El Worker no permite ese dominio | Añade el origen en `proxy-worker.js` |
| El micrófono pide permiso cada vez | Abriste `file://` o cambiaste de puerto | Usa `localhost` o HTTPS y el mismo origen |
| Dice que el dictado se cortó | El servicio de voz de Chrome falló un momento | Sigue reintentando solo; si es constante, escribe con el teclado o revisa la conexión |
| No se oye el sonido de interfaz | Sonidos breves desactivados o volumen del dispositivo | Activa **Ajustes → Herramientas → Sonidos breves** y revisa el volumen del sistema |
| «falta GEMINI_API_KEY» / Gemini Live no conecta | El Worker no tiene el secreto, no se redesplegó o la clave es inválida | Añade `GEMINI_API_KEY` en Cloudflare, pega de nuevo `proxy-worker.js` y pulsa **Deploy**; comprueba que `/ping` diga `live: true` y usa **Probar Gemini Live** |
| Gemini Live se corta o no conecta | Cuota/límite del plan, token caducado, red o `GoAway` | Se reconecta sola sin límite de intentos con token nuevo; revisa `geminiStatus` y la cuota en Google AI Studio. Si Google responde `You exceeded your current quota`, reintenta cada 60 s con Gemini Live; la cuota es por proyecto, así que una clave nueva del mismo proyecto no sirve: usa otro proyecto o activa facturación y actualiza `GEMINI_API_KEY` en el Worker con **Deploy**. Si falta `GEMINI_API_KEY`, reintenta cada 60 s y lo indica |
| Gemini responde pero no ejecuta agenda o listas | La petición no se entendió como acción | Pídelo explícitamente («consulta mi agenda de hoy», «agrega leche a la lista»); el puente silencioso llama a Viernes y devuelve el resultado |
| No suena la voz | El navegador bloqueó el audio, Gemini Live no conectó o el volumen está bajo | Toca la pantalla una vez, revisa el estado de Gemini Live y el volumen en **Ajustes → Voz**; prueba **Probar voz** o **Probar Gemini Live** |
| La cámara no abre | Permiso denegado o falta HTTPS | Revisa los permisos del sitio y usa HTTPS |
| No reconoce a una persona registrada | Poca luz, ángulo, distancia o umbral exigente | Baja la exigencia a 0.55–0.60, mira de frente a ~1 m y repite el registro |
| Confunde a dos personas parecidas | Margen entre personas demasiado bajo | Sube el margen a 0.08–0.10 y registra de nuevo con más luz |
| No saluda por nombre | Reconocimiento desactivado, sin personas o «solo registrados» activo | Revisa Llegada → Personas reconocidas y el saludo con `{nombre}` |
| No menciona al acompañante | Aviso desactivado, rostro de perfil o fuera del encuadre | Activa «Avisar si hay alguien más» y pide a la otra persona que se acerque y mire de frente |
| No pregunta por órdenes al saludar | Casilla o comando desactivado | Activa «Preguntar si quiero dar una orden» o di «pregúntame si tengo una orden» |
| Repite el mismo saludo | Saludos variados desactivados o pocas variantes en ese tramo horario | Activa «Saludos variados e inteligentes»; hay 4–5 aperturas por tramo y se evitan las últimas 12 |
| El OCR no lee bien | Foto borrosa o poco contraste | Acércate, usa buena luz y recorta el texto |
| No aparece la burbuja de instalar | El navegador no la considera instalable todavía | Abre el menú ⋮ → «Instalar aplicación»; en iPhone usa Compartir → «Añadir a pantalla de inicio» |
| Va lenta, consume mucha batería o el equipo se calienta | Animaciones y filtros activos, o modo de rendimiento forzado al máximo | Di «Viernes, optimiza tu rendimiento» o elige **Ajustes → Herramientas → Rendimiento → Ahorro siempre activado**; usa **Medir rendimiento** para ver FPS y fluidez |
| No sabes por qué no escucha o falla la conexión | Audio suspendido, micrófono o centinela colgados, WS caído, Worker sin respuesta | Di «Viernes, autoanalízate» o «revisa qué pasa» (con autorreparación corrige fallos locales seguros); para solo informar, di «solo diagnostica». También en **Ajustes → Pruebas → Autoanálisis y autorreparación** |

Diagnóstico rápido: **Ajustes → Pruebas → Autoanálisis y autorreparación** (autoanálisis, solo diagnosticar y comandos de voz), **Diagnóstico clásico → Ejecutar diagnóstico** y **Probar herramientas**.
