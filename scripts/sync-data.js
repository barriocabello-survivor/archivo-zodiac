/* Regenera los espejos de ejecución (case.js, documents.js) a partir de sus JSON. Uso: npm run sync */
const fs = require("node:fs"), path = require("node:path");
const dir = path.resolve(__dirname, "../assets/data");
const MIRRORS = { "case": "ARCHIVE_CASE", "documents": "ARCHIVE_DOCS" };
for (const [name, global] of Object.entries(MIRRORS)) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, name + ".json"), "utf8"));
  const banner = `/* Espejo de ejecución de ${name}.json (generado por scripts/sync-data.js). No editar a mano. Script clásico para abrir también vía file://. */\n`;
  fs.writeFileSync(path.join(dir, name + ".js"), banner + `window.${global} = ` + JSON.stringify(data, null, 1) + ";\n");
  console.log(name + ".js sincronizado");
}
