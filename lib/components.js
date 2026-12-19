export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export const escapeXml = escapeHtml;

const STYLE = `<style>body{font:16px system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;background:#101820;color:#e7edf2}a{color:#80cbc4}pre,code{white-space:pre-wrap;overflow-wrap:anywhere}svg{max-width:100%;height:auto}.card,table{background:#1b2833;border:1px solid #40505c;border-radius:10px;padding:1rem}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:.65rem;border-bottom:1px solid #40505c}button{padding:.6rem;margin:.25rem;background:#263b48;color:inherit;border:1px solid #607d8b;border-radius:6px}</style>`;

export function page({ title, body, data = null, scripts = '' }) {
  const embedded = data === null ? '' : `<script>window.__DATA__=${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>${STYLE}</head><body><main>${body}</main>${embedded}${scripts}</body></html>`;
}

export function chartPage(spec, svg) {
  return page({ title: spec.title || 'Chart', body: `<h1>${escapeHtml(spec.title || 'Chart')}</h1>${svg}` });
}

export function diagramPage(source) {
  const safe = escapeHtml(source);
  return page({ title: 'Diagram', body: `<pre class="diagram-fallback">${safe}</pre><div id="mermaid-view"></div>`, data: { mermaid: source }, scripts: '<script src="https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js" integrity="sha384-rbtjAdnIQE/aQJGEgXrVUlMibdfTSa4PQju4HDhN3sR2PmaKFzhEafuePsl9H/9I" crossorigin="anonymous"></script><script>if(window.mermaid){mermaid.initialize({startOnLoad:false,securityLevel:"strict"});mermaid.render("teacher-sab-diagram",window.__DATA__.mermaid).then(({svg})=>{document.getElementById("mermaid-view").innerHTML=svg;document.querySelector(".diagram-fallback").hidden=true}).catch(()=>{})}</script>' });
}

export function formulaPage(latex, plainText = '') {
  return page({ title: 'Formula', body: `<div class="formula-fallback">${escapeHtml(plainText || latex)}</div><div id="formula"></div>`, data: { latex }, scripts: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" integrity="sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5+" crossorigin="anonymous"><script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" integrity="sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg" crossorigin="anonymous"></script><script>if(window.katex){try{katex.render(window.__DATA__.latex,document.getElementById("formula"),{throwOnError:true});document.querySelector(".formula-fallback").hidden=true}catch{}}</script>' });
}

export function quizCardPage({ question, options = [], allowDontKnow = true }) {
  const choices = options.map((option, index) => `<button data-choice="${index}">${escapeHtml(option)}</button>`).join('');
  return page({ title: 'Quiz', body: `<section class="card"><h1>${escapeHtml(question)}</h1>${choices}${allowDontKnow ? '<button data-choice="x">X — I don’t know</button>' : ''}<p id="answer" aria-live="polite"></p></section><script>document.querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>document.getElementById("answer").textContent="Your choice: "+b.dataset.choice))</script>` });
}
