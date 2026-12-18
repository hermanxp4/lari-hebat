// Lari Hebat server: serves the single-file game, receives student results
// by class code, and shows them on the teacher page at /guru.
// Zero dependencies so Railway can run it with plain `node server.js`.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = process.env.PORT || 3000
const ROOT = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(ROOT, 'data')
const DATA_FILE = path.join(DATA_DIR, 'results.json')

function loadResults() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveResults(results) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(DATA_FILE, JSON.stringify(results.slice(-2000), null, 1))
}

let results = loadResults()

const GURU_PAGE = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lari Hebat — Halaman Guru</title>
<style>
body{font-family:system-ui,sans-serif;background:#17385f;color:#fff7e8;margin:0;padding:24px}
h1{margin:0 0 4px}.sub{opacity:.8;margin-bottom:18px}
.bar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
input,button{font:700 16px system-ui;padding:11px 16px;border-radius:12px;border:3px solid #ffdc4f}
input{background:#1b1838;color:#fff7e8;text-transform:uppercase}
button{background:#ffdc4f;color:#17385f;cursor:pointer}
table{width:100%;border-collapse:collapse;background:#1b1838;border-radius:14px;overflow:hidden}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #ffffff22}
th{background:#8a5a12}.empty{opacity:.75;padding:18px}
</style></head><body>
<h1>🏃 Lari Hebat — Halaman Guru</h1>
<div class="sub">Masukkan kode kelas yang dipakai siswa di lobby game, lalu lihat skor dan jawaban soal TIK mereka.</div>
<div class="bar">
  <input id="code" placeholder="KODE KELAS" maxlength="12">
  <button id="load">Lihat Hasil</button>
  <button id="all">Semua Kelas</button>
</div>
<div id="out" class="empty">Belum ada data ditampilkan.</div>
<script>
const out=document.getElementById('out'),code=document.getElementById('code')
async function load(q){
  out.textContent='Memuat…'
  const res=await fetch('/api/results'+q)
  const data=await res.json()
  if(!data.length){out.innerHTML='<div class="empty">Belum ada hasil untuk kode ini. Pastikan siswa mengisi nama dan kode kelas yang sama di lobby.</div>';return}
  const rows=data.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.classCode)+'</td><td>'+r.score.toLocaleString('id-ID')+'</td><td>'+r.coins+'</td><td>'+r.distance+' m</td><td>'+r.correct+'/'+r.questions+'</td><td>Level '+r.level+'</td><td>'+(r.phase==='won'?'Finish':'—')+(r.endless?' + Tanpa Akhir':'')+'</td><td>'+new Date(r.at).toLocaleString('id-ID')+'</td></tr>').join('')
  out.innerHTML='<table><thead><tr><th>#</th><th>Nama</th><th>Kelas</th><th>Skor</th><th>Koin</th><th>Jarak</th><th>Soal Benar</th><th>Level</th><th>Hasil</th><th>Waktu</th></tr></thead><tbody>'+rows+'</tbody></table>'
}
function esc(s){return String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))}
document.getElementById('load').onclick=()=>load('?code='+encodeURIComponent(code.value.trim().toUpperCase()))
document.getElementById('all').onclick=()=>load('')
code.addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('load').click()})
</script></body></html>`

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const json = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(body))
  }

  if (url.pathname === '/api/health') return json(200, { ok: true, results: results.length })

  if (url.pathname === '/api/results' && req.method === 'GET') {
    const code = (url.searchParams.get('code') || '').toUpperCase()
    const filtered = code ? results.filter(r => r.classCode === code) : results
    return json(200, [...filtered].sort((a, b) => b.score - a.score).slice(0, 200))
  }

  if (url.pathname === '/api/results' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => {
      body += chunk
      if (body.length > 20000) req.destroy()
    })
    req.on('end', () => {
      try {
        const r = JSON.parse(body)
        const entry = {
          name: String(r.name || 'PEMAIN').slice(0, 16),
          classCode: String(r.classCode || '').toUpperCase().slice(0, 12),
          score: Math.max(0, Math.floor(Number(r.score) || 0)),
          coins: Math.max(0, Math.floor(Number(r.coins) || 0)),
          distance: Math.max(0, Math.floor(Number(r.distance) || 0)),
          correct: Math.max(0, Math.floor(Number(r.correct) || 0)),
          questions: Math.max(0, Math.floor(Number(r.questions) || 0)),
          level: Math.min(3, Math.max(1, Math.floor(Number(r.level) || 1))),
          character: String(r.character || '').slice(0, 12),
          phase: r.phase === 'won' ? 'won' : 'lost',
          endless: r.endless === true,
          at: Number(r.at) || Date.now(),
        }
        if (!entry.classCode) return json(400, { error: 'classCode required' })
        results.push(entry)
        saveResults(results)
        return json(201, { ok: true })
      } catch {
        return json(400, { error: 'invalid json' })
      }
    })
    return
  }

  if (url.pathname === '/guru') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    return res.end(GURU_PAGE)
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    const file = path.join(ROOT, 'index.html')
    if (fs.existsSync(file)) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' })
      return res.end(fs.readFileSync(file))
    }
    res.writeHead(404)
    return res.end('index.html not found')
  }

  res.writeHead(404)
  res.end('not found')
})

server.listen(PORT, () => console.log(`Lari Hebat server on :${PORT}`))
