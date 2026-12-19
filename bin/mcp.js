#!/usr/bin/env node
import { readStdioLoop, createServer } from '../lib/mcp-protocol.js';
import { createTools } from '../lib/tools.js';
import { chartPage, diagramPage, formulaPage, quizCardPage } from '../lib/components.js';
import { chart } from '../lib/svg-charts.js';

const version = '0.10.1';
const tools = createTools();
const sampleChart = { type: 'line', title: 'Chart preview', series: [{ name: 'Series', points: [[0, 0], [1, 1]] }] };
const resources = [
  { uri: 'ui://teacher-sab/render-chart', kind: 'render-chart', html: chartPage(sampleChart, chart(sampleChart)) },
  { uri: 'ui://teacher-sab/render-diagram', kind: 'render-diagram', html: diagramPage('graph TD; A-->B;') },
  { uri: 'ui://teacher-sab/render-formula', kind: 'render-formula', html: formulaPage('x^2', 'x squared') },
  { uri: 'ui://teacher-sab/quiz-card', kind: 'quiz-card', html: quizCardPage({ question: 'Choose an answer', options: ['One', 'Two', 'Three', 'Four'] }) },
];
if (process.argv.includes('--help')) {
  console.log('usage: teacher-sab-mcp [--print-config]');
} else if (process.argv.includes('--print-config')) {
  console.log(JSON.stringify({ mcpServers: { 'teacher-sab': { command: 'npx', args: ['--prefix=/tmp', '-y', '--package=teacher-sab@latest', 'teacher-sab-mcp'] } } }, null, 2));
} else {
  readStdioLoop(createServer({ tools, resources, serverInfo: { name: 'teacher-sab', version } }));
}
