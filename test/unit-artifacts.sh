#!/usr/bin/env bash
set -euo pipefail
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os'; import path from 'node:path';
import { loadIndex, loadTopic, dueToday, listTopics } from './lib/artifacts.js';
const dir=mkdtempSync(path.join(os.tmpdir(),'teacher-sab-artifacts-'));
try {
 writeFileSync(path.join(dir,'index.md'),'| Topic | Last Session | Next Due | Status |\n| --- | --- | --- | --- |\n| docker | 2026-01-01 | 2026-01-02 | learning |');
 writeFileSync(path.join(dir,'docker.md'),'## 2026-01-01\n- Review HTTP box 2 - due 2026-01-02\n```mermaid\ngraph TD; A-->B\n```\n## Misses\n- <script>bad</script>');
 mkdirSync(path.join(dir,'course')); writeFileSync(path.join(dir,'course','01-intro.md'),'hello');
 assert.equal(loadIndex(dir)[0].topic,'docker'); assert.equal(loadTopic(dir,'docker').mermaidBlocks.length,1);
 assert.equal(loadTopic(dir,'docker').sessions[0],'2026-01-01'); assert.equal(dueToday(dir,'2026-01-02').length,1);
 assert.equal(listTopics(dir).find(x=>x.slug==='course').isCourse,true);
 assert.doesNotThrow(()=>loadTopic(dir,'../etc/passwd'));
} finally {rmSync(dir,{recursive:true,force:true});}
console.log('unit-artifacts: ok');
NODE
