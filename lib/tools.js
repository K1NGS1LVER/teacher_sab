import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chart } from './svg-charts.js';
import { chartPage, diagramPage, formulaPage, quizCardPage } from './components.js';

const chartSchema = {
  type: 'object', required: ['type', 'series'], additionalProperties: false,
  properties: {
    type: { type: 'string', enum: ['line', 'bar', 'area'] }, title: { type: 'string' },
    xLabel: { type: 'string' }, yLabel: { type: 'string' },
    series: { type: 'array', minItems: 1, maxItems: 6, items: { type: 'object', required: ['points'], properties: {
      name: { type: 'string' }, points: { type: 'array', minItems: 1, maxItems: 500, items: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'number' } } },
    } } },
  },
};
function textResult(text, isError = false) { return { content: [{ type: 'text', text }], ...(isError ? { isError: true } : {}) }; }
function validateText(value, label, max = 20000) {
  if (typeof value !== 'string' || value.length > max) throw new Error(`${label} must be text of at most ${max} characters`);
  return value;
}
async function push(kind, payload, html) {
  if (process.env.TEACHER_SAB_NO_SPAWN === '1') return null;
  const port = Number(process.env.TEACHER_SAB_PORT || 4317);
  const post = async () => fetch(`http://127.0.0.1:${port}/api/visuals`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, payload, html }) });
  try {
    let response;
    try { response = await post(); } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED' && error.cause?.code !== 'ECONNRESET') throw error;
      const child = spawn(process.execPath, [path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/view.js'), '--no-open', '--port', String(port)], { detached: true, stdio: 'ignore' });
      child.unref();
      for (let i = 0; i < 50; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        try { await fetch(`http://127.0.0.1:${port}/api/ready`); response = await post(); break; } catch { /* retry until ready */ }
      }
    }
    if (!response?.ok) return null;
    const result = await response.json();
    return `http://127.0.0.1:${port}${result.url}`;
  } catch { return null; }
}
function tool(description, inputSchema, run) { return { description, inputSchema, run }; }
export function createTools() {
  return {
    render_chart: tool('Render structured line, bar, or area chart data.', chartSchema, async args => {
      const svg = chart(args), url = await push('chart', args, svg);
      return textResult(url ? `Chart rendered: ${url}` : `Chart is ready. Run npx teacher-sab-view, then ask me to resend. Summary: ${args.title || args.type} chart.`);
    }),
    render_diagram: tool('Render a concise Mermaid diagram.', { type: 'object', required: ['mermaid'], additionalProperties: false, properties: { mermaid: { type: 'string', minLength: 1, maxLength: 50000 } } }, async args => {
      const mermaid = validateText(args.mermaid, 'mermaid', 50000); if (!mermaid.trim()) throw new Error('mermaid must not be empty');
      const url = await push('diagram', { mermaid });
      return textResult(`${url ? `Diagram: ${url}\n` : 'Run npx teacher-sab-view and ask me to resend.\n'}${mermaid}`);
    }),
    render_formula: tool('Render a formula while retaining its plain text equivalent.', { type: 'object', required: ['latex', 'plain'], additionalProperties: false, properties: { latex: { type: 'string', maxLength: 20000 }, plain: { type: 'string', maxLength: 20000 } } }, async args => {
      const latex = validateText(args.latex, 'latex'), plain = validateText(args.plain, 'plain');
      const url = await push('formula', { latex, plain });
      return textResult(`${url ? `Formula: ${url}\n` : 'Run npx teacher-sab-view and ask me to resend.\n'}${plain}`);
    }),
    quiz_card: tool('Present four answer choices without receiving or grading the correct answer.', { type: 'object', required: ['question', 'options'], additionalProperties: false, properties: { question: { type: 'string', maxLength: 20000 }, options: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'string', maxLength: 2000 } }, allowDontKnow: { type: 'boolean' } } }, async args => {
      const question = validateText(args.question, 'question');
      if (!Array.isArray(args.options) || args.options.length !== 4) throw new Error('options must contain exactly 4 choices');
      const options = args.options.map((value, index) => validateText(value, `options[${index}]`, 2000));
      return textResult(`${question}\n\n${options.map((option, index) => `${index + 1}. ${option}`).join('\n')}\n\nReply with the number of your answer (X for "I don't know").`);
    }),
  };
}
