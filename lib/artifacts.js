import fs from 'node:fs';
import path from 'node:path';

const MAX_FILE = 1024 * 1024;
const safeName = name => /^[a-zA-Z0-9._-]+$/.test(name) && name !== '.' && name !== '..';
function readSafe(file) {
  let fd;
  try {
    fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.size > MAX_FILE) return '';
    return fs.readFileSync(fd, 'utf8');
  } catch { return ''; }
  finally { if (fd !== undefined) fs.closeSync(fd); }
}
export function loadIndex(dir) {
  const text = readSafe(path.join(dir, 'index.md'));
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const cols = line.split('|').slice(1, -1).map(cell => cell.trim());
    if (cols.length < 4 || cols.every(cell => /^:?-{3,}:?$/.test(cell))) continue;
    if (/topic/i.test(cols[0]) && /session/i.test(cols[1])) continue;
    rows.push({ topic: cols[0], lastSession: cols[1], nextDue: cols[2], status: cols[3] });
  }
  return rows;
}
export function listTopics(dir) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
  const result = [];
  for (const entry of entries) {
    if (!safeName(entry.name)) continue;
    const full = path.join(dir, entry.name);
    try { if (fs.lstatSync(full).isSymbolicLink()) continue; } catch { continue; }
    if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'index.md' && fs.statSync(full).size <= MAX_FILE) {
      result.push({ slug: entry.name.slice(0, -3), file: full, isCourse: false, children: [] });
    } else if (entry.isDirectory()) {
      const children = fs.readdirSync(full, { withFileTypes: true }).filter(child => child.isFile() && /^\d{2}-.+\.md$/.test(child.name)).map(child => child.name).sort();
      if (children.length) result.push({ slug: entry.name, file: path.join(full, `${entry.name}.md`), isCourse: true, children });
    }
  }
  const courses = new Map(result.filter(topic => topic.isCourse).map(topic => [topic.slug, topic]));
  const merged = result.filter(topic => topic.isCourse || !courses.has(topic.slug));
  for (const course of courses.values()) {
    const hub = result.find(topic => !topic.isCourse && topic.slug === course.slug);
    if (hub) course.file = hub.file;
  }
  return merged.sort((a, b) => a.slug.localeCompare(b.slug));
}
function extract(raw, slug) {
  const mermaidBlocks = [...raw.matchAll(/```mermaid\s*\n([\s\S]*?)```/gi)].map(match => match[1].trim());
  const reviewItems = [];
  for (const line of raw.split(/\r?\n/)) {
    const match = /(.*?)\bbox\s+(\d+)\s*[-–]\s*due\s+(\d{4}-\d{2}-\d{2})/i.exec(line);
    if (match) reviewItems.push({ text: match[1].replace(/^\s*[-*]\s*/, '').trim() || line.trim(), box: Number(match[2]), due: match[3] });
  }
  const misses = [];
  let inMisses = false;
  for (const line of raw.split(/\r?\n/)) {
    if (/^#{1,4}\s+.*miss/i.test(line)) { inMisses = true; continue; }
    if (/^#{1,4}\s+/.test(line)) inMisses = false;
    if (inMisses && /^\s*[-*]\s+/.test(line)) misses.push(line.replace(/^\s*[-*]\s+/, '').trim());
  }
  return {
    slug, raw, mermaidBlocks, reviewItems, misses,
    sessions: [...raw.matchAll(/^##\s+(\d{4}-\d{2}-\d{2})\s*$/gm)].map(match => match[1]),
    checklist: [...raw.matchAll(/^\s*[-*]\s+\[([ xX])\]\s+(.+)$/gm)].map(match => ({ label: match[2].trim(), done: match[1].toLowerCase() === 'x' })),
  };
}
export function loadTopic(dir, slug) {
  const parts = String(slug).split('/');
  if (!parts.length || parts.some(part => !safeName(part))) return extract('', slug);
  const base = path.resolve(dir), file = path.resolve(base, ...parts.slice(0, -1), `${parts.at(-1)}.md`);
  if (!file.startsWith(`${base}${path.sep}`)) return extract('', slug);
  let current = base;
  for (const part of [...parts.slice(0, -1), `${parts.at(-1)}.md`]) {
    current = path.join(current, part);
    try { if (fs.lstatSync(current).isSymbolicLink()) return extract('', slug); } catch { return extract('', slug); }
  }
  return extract(readSafe(file), slug);
}
export function dueToday(dir, today = new Date().toISOString().slice(0, 10)) {
  const due = [];
  for (const topic of listTopics(dir)) {
    const files = topic.isCourse
      ? topic.children.map(file => ({ slug: `${topic.slug}/${file.slice(0, -3)}`, path: path.join(dir, topic.slug, file) }))
      : [{ slug: topic.slug, path: topic.file }];
    for (const file of files) {
      for (const item of extract(readSafe(file.path), file.slug).reviewItems) {
        if (item.due <= today) due.push({ topic: file.slug, item: item.text, box: item.box, due: item.due });
      }
    }
  }
  return due;
}
