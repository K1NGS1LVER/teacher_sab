#!/usr/bin/env bash
set -euo pipefail
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { page, diagramPage, formulaPage, quizCardPage } from './lib/components.js';
import { appHtml, appResource } from './lib/mcp-app.js';
assert.match(page({title:'<x>',body:'ok'}),/&lt;x&gt;/);
assert.match(diagramPage('<script>alert(1)</script>'),/&lt;script&gt;/);
assert.match(diagramPage('graph TD; A-->B'),/diagram-fallback/);
assert.match(diagramPage('A'),/mermaid@11\.4\.1/);
assert.match(formulaPage('x^2','x squared'),/katex@0\.16\.11/);
assert.doesNotMatch(formulaPage('<script>','safe'),/<script>alert/);
assert.match(formulaPage('<script>','safe'),/\\u003cscript/);
const quiz=quizCardPage({question:'Q',options:['a','b','c','d']});
assert.match(quiz,/I don’t know/); assert.doesNotMatch(quiz,/correctAnswer/);
const app=appHtml(page({title:'App',body:'<main></main>'}),'quiz-card');
assert.match(app,/ui\/initialize/); assert.match(app,/ui\/notifications\/tool-input/);
for (const [, script] of app.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(script);
assert.equal(appResource('ui://teacher-sab/quiz-card','<html></html>','quiz-card').mimeType,'text/html;profile=mcp-app');
console.log('unit-components: ok');
NODE
