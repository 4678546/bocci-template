#!/usr/bin/env node
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const PORT = Number(process.env.PORT || 4173)

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
}

const server = http.createServer(async (req, res) => {
  const reqPath = (req.url || '/').split('?')[0]
  const safeRel = reqPath === '/' ? 'demo/preview.html' : reqPath.replace(/^\/+/, '')
  let targetPath = path.resolve(ROOT_DIR, safeRel)

  if (!targetPath.startsWith(ROOT_DIR)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }

  try {
    const stat = await fs.stat(targetPath)
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html')
    }
    const data = await fs.readFile(targetPath)
    const ext = path.extname(targetPath).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    })
    res.end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(`Not Found: ${reqPath}`)
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[bocchi-preview] Serving ${ROOT_DIR} at http://127.0.0.1:${PORT}/demo/preview.html`)
})
