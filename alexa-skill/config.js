/* VIERNES · configuración de la skill de Alexa.
   Estos valores se quedan en el código de la skill (uso personal). */

module.exports = {
  // Tu Worker ya desplegado. Debe aceptar POST en "/".
  proxy: "https://viernes-proxy.danielnaula156.workers.dev/",

  // El Worker solo acepta el origen de tu página (variable VIERNES_ORIGIN).
  // La skill se identifica con este Origin para pasar el filtro.
  // Si cambias de dominio en GitHub Pages, actualízalo aquí.
  origin: "https://dansabio02.github.io",

  // Opcional: si más adelante proteges el Worker con un token,
  // ponlo aquí y la skill lo enviará en la cabecera X-Viernes-Token.
  token: "",

  model: "openai/gpt-oss-120b",

  // Alexa exige responder en menos de 8 s; cortamos antes.
  timeoutMs: 6500,
  maxTokens: 400,

  // Tabla de DynamoDB que Alexa-hosted crea sola para la memoria.
  tableName: "ViernesMemory",

  trato: "Señor"
};
