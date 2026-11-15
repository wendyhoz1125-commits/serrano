/* Servidor estático mínimo para ver la carpeta `out` (sitio exportado). Uso: node ver-sitio.mjs */
import http from "node:http"
import fs from "node:fs"
import path from "node:path"
import { exec } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "out")
const port = Number(process.env.PORT) || 4173
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
}

if (!fs.existsSync(path.join(root, "index.html"))) {
  console.error("No existe la carpeta out. Ejecuta primero: pnpm build")
  process.exit(1)
}

function resolveFile(urlPath) {
  let p = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[\/])+/, "")
  let file = path.join(root, p)
  if (!file.startsWith(root)) return null
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html")
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html"
  return fs.existsSync(file) ? file : null
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost")
    const file = resolveFile(url.pathname)
    if (!file) {
      const nf = path.join(root, "404.html")
      res.writeHead(404, { "Content-Type": types[".html"] })
      return res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : "No encontrado")
    }
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    })
    fs.createReadStream(file).pipe(res)
  })
  .listen(port, () => {
    const url = `http://localhost:${port}`
    console.log(`Sitio Serrano en ${url}  (Ctrl+C para cerrar)`)
    if (!process.env.NO_OPEN) exec(`start "" "${url}"`)
  })
