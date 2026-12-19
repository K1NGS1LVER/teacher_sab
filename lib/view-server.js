import http from 'node:http';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadIndex, loadTopic, dueToday, listTopics } from './artifacts.js';
import { escapeHtml, page, diagramPage, formulaPage, chartPage } from './components.js';
import { chart } from './svg-charts.js';

function send(res, status, body, type = 'text/html; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self' https://cdn.jsdelivr.net; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net" });
  res.end(body);
}
const table = rows => `<table><thead><tr><th>Topic</th><th>Last session</th><th>Next due</th><th>Status</th></tr></thead><tbody>${rows.map(row => `<tr><td><a href="/topic/${encodeURIComponent(row.topic)}">${escapeHtml(row.topic)}</a></td><td>${escapeHtml(row.lastSession)}</td><td>${escapeHtml(row.nextDue)}</td><td>${escapeHtml(row.status)}</td></tr>`).join('')}</tbody></table>`;

export function createViewServer({ dir = process.cwd(), port = 4317 } = {}) {
  const artifactDir = fs.existsSync(path.join(dir, 'index.md')) ? dir : path.join(dir, 'study-artifacts');
  const visuals = new Map();
  const server = http.createServer(async (req, res) => {
    const address = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && address.pathname === '/api/ready') return send(res, 200, 'ok', 'text/plain');
    if (req.method === 'GET' && address.pathname === '/api/visuals') return send(res, 200, JSON.stringify([...visuals.keys()]), 'application/json');
    if (req.method === 'GET' && address.pathname === '/') {
      const due = dueToday(artifactDir), topics = listTopics(artifactDir);
      const dueHtml = due.map(item => `<article class="card"><strong>${escapeHtml(item.topic)}</strong>: ${escapeHtml(item.item)} <span>box ${item.box}, due ${item.due}</span></article>`).join('') || '<p>No reviews due.</p>';
      const links = topics.map(topic => `<li><a href="/topic/${topic.slug.split('/').map(encodeURIComponent).join('/')}">${escapeHtml(topic.slug)}</a>${topic.isCourse ? ` (${topic.children.length} sessions)<ul>${topic.children.map(file => `<li><a href="/topic/${encodeURIComponent(topic.slug)}/${encodeURIComponent(file.slice(0, -3))}">${escapeHtml(file.replace(/\.md$/, ''))}</a></li>`).join('')}</ul>` : ''}</li>`).join('');
      return send(res, 200, page({ title: 'teacher-sab study dashboard', body: `<h1>Study dashboard</h1><h2>Due now</h2>${dueHtml}<h2>Topics</h2><ul>${links}</ul><h2>Study index</h2>${table(loadIndex(artifactDir))}<section id="latest-visuals"></section><script>async function refresh(){try{const ids=await(await fetch('/api/visuals')).json();document.getElementById('latest-visuals').innerHTML=ids.slice(-5).map(id=>'<p><a href="/v/'+encodeURIComponent(id)+'">Open recent visual</a></p>').join('')}catch{}}refresh();setInterval(refresh,2000)</script>` }));
    }
    const topicMatch = /^\/topic\/([a-zA-Z0-9._/-]+)$/.exec(address.pathname);
    if (req.method === 'GET' && topicMatch) {
      const topic = loadTopic(artifactDir, decodeURIComponent(topicMatch[1]));
      const diagrams = topic.mermaidBlocks.map((source, index) => `<h2>Diagram ${index + 1}</h2><pre class="diagram-source">${escapeHtml(source)}</pre><div class="mermaid-source" data-diagram="${escapeHtml(source)}"></div>`).join('');
      const reviews = topic.reviewItems.map(item => `<li>${escapeHtml(item.text)} — box ${item.box}, due ${item.due}</li>`).join('');
      const misses = topic.misses.map(item => `<li>${escapeHtml(item)}</li>`).join('');
      return send(res, 200, page({ title: topic.slug, body: `<p><a href="/">← Dashboard</a></p><h1>${escapeHtml(topic.slug)}</h1>${diagrams}<h2>Review items</h2><ul>${reviews}</ul><h2>Misses</h2><ul>${misses}</ul><h2>Source notes</h2><pre>${escapeHtml(topic.raw)}</pre>`, scripts: `<script src="https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js" integrity="sha384-rbtjAdnIQE/aQJGEgXrVUlMibdfTSa4PQju4HDhN3sR2PmaKFzhEafuePsl9H/9I" crossorigin="anonymous"></script><script>if(window.mermaid){mermaid.initialize({securityLevel:"strict",startOnLoad:false});document.querySelectorAll(".mermaid-source").forEach(async(el,i)=>{try{const r=await mermaid.render("topic-diagram-"+i,el.dataset.diagram);el.innerHTML=r.svg;el.previousElementSibling.hidden=true}catch{}})}</script>` }));
    }
    const visualMatch = /^\/v\/([a-f0-9-]+)$/.exec(address.pathname);
    if (req.method === 'GET' && visualMatch && visuals.has(visualMatch[1])) return send(res, 200, visuals.get(visualMatch[1]).html);
    if (req.method === 'POST' && address.pathname === '/api/visuals') {
      let body = ''; let tooLarge = false;
      for await (const chunk of req) { body += chunk; if (Buffer.byteLength(body) > 100 * 1024) { tooLarge = true; break; } }
      if (tooLarge) { req.resume(); return send(res, 413, 'payload too large', 'text/plain'); }
      try {
        const input = JSON.parse(body);
        let html;
        if (input.kind === 'chart') { const svg = chart(input.payload); html = chartPage(input.payload, svg); }
        else if (input.kind === 'diagram' && typeof input.payload?.mermaid === 'string' && input.payload.mermaid.length <= 50000) html = diagramPage(input.payload.mermaid);
        else if (input.kind === 'formula' && typeof input.payload?.latex === 'string' && typeof input.payload?.plain === 'string') html = formulaPage(input.payload.latex, input.payload.plain);
        else return send(res, 400, 'invalid visual payload', 'text/plain');
        const id = randomUUID(); visuals.set(id, { kind: input.kind, html });
        while (visuals.size > 100) visuals.delete(visuals.keys().next().value);
        return send(res, 201, JSON.stringify({ id, url: `/v/${id}` }), 'application/json');
      } catch (error) { return send(res, 400, error.message, 'text/plain'); }
    }
    return send(res, 404, 'not found', 'text/plain');
  });
  server.on('clientError', (_err, socket) => socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'));
  return { server, visuals, listen: (targetPort = port) => new Promise((resolve, reject) => {
    server.once('error', reject); server.listen(targetPort, '127.0.0.1', () => { server.removeListener('error', reject); resolve(server.address().port); });
  }) };
}
