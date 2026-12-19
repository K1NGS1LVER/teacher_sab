import { escapeXml } from './components.js';

const COLORS = ['#4fc3f7', '#ffb74d', '#81c784', '#e57373', '#ba68c8', '#fff176'];
export class ChartError extends Error {}

function niceStep(range, target = 5) {
  if (!(range > 0)) return 1;
  const raw = range / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  return (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power;
}

function validate(spec) {
  if (!spec || !['line', 'bar', 'area'].includes(spec.type)) throw new ChartError('type must be line, bar, or area');
  for (const key of ['title', 'xLabel', 'yLabel']) {
    if (spec[key] !== undefined && (typeof spec[key] !== 'string' || spec[key].length > 5000)) throw new ChartError(`${key} must be text of at most 5000 characters`);
  }
  if (!Array.isArray(spec.series) || spec.series.length < 1 || spec.series.length > 6) throw new ChartError('series must contain between 1 and 6 entries');
  spec.series.forEach((series, si) => {
    if (series.name !== undefined && (typeof series.name !== 'string' || series.name.length > 5000)) throw new ChartError(`series[${si}].name must be text of at most 5000 characters`);
    if (!Array.isArray(series.points) || series.points.length < 1 || series.points.length > 500) throw new ChartError(`series[${si}].points must contain between 1 and 500 points`);
    series.points.forEach((point, pi) => {
      if (!Array.isArray(point) || point.length !== 2 || !Number.isFinite(point[0])) throw new ChartError(`series[${si}].points[${pi}][0] must be a number`);
      if (!Number.isFinite(point[1])) throw new ChartError(`series[${si}].points[${pi}][1] must be a number`);
    });
  });
}

export function chart(spec) {
  validate(spec);
  const points = spec.series.flatMap(s => s.points);
  const minX = Math.min(...points.map(p => p[0])), maxX = Math.max(...points.map(p => p[0]));
  const minY = Math.min(0, ...points.map(p => p[1])), maxY = Math.max(0, ...points.map(p => p[1]));
  const dx = niceStep(maxX - minX), dy = niceStep(maxY - minY);
  const x0 = Math.floor(minX / dx) * dx, x1 = Math.ceil(maxX / dx) * dx || x0 + dx;
  const y0 = Math.floor(minY / dy) * dy, y1 = Math.ceil(maxY / dy) * dy || y0 + dy;
  const X = x => 66 + (x - x0) / (x1 - x0) * 540;
  const Y = y => 292 - (y - y0) / (y1 - y0) * 238;
  const ticks = (lo, hi, step, map, horizontal) => {
    const out = [];
    for (let n = lo, i = 0; n <= hi + step * 1e-8 && i < 100; n += step, i++) {
      const pos = map(n);
      out.push(horizontal
        ? `<line x1="${pos}" y1="54" x2="${pos}" y2="292" stroke="#d4dce2" stroke-opacity=".12"/><text x="${pos}" y="315" text-anchor="middle">${n}</text>`
        : `<line x1="66" y1="${pos}" x2="606" y2="${pos}" stroke="#d4dce2" stroke-opacity=".12"/><text x="58" y="${pos + 4}" text-anchor="end">${n}</text>`);
    }
    return out.join('');
  };
  let marks = '';
  spec.series.forEach((s, si) => {
    const color = COLORS[si];
    if (spec.type === 'bar') {
      const width = Math.max(2, Math.min(28, 22 / spec.series.length));
      marks += s.points.map(([x, y]) => `<rect x="${X(x) - width / 2 + si * width}" y="${Math.min(Y(y), Y(0))}" width="${width - 1}" height="${Math.abs(Y(y) - Y(0))}" fill="${color}"/>`).join('');
    } else {
      const path = s.points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(2)},${Y(y).toFixed(2)}`).join(' ');
      const area = spec.type === 'area' ? `<path d="${path} L${X(s.points.at(-1)[0])},${Y(0)} L${X(s.points[0][0])},${Y(0)} Z" fill="${color}" fill-opacity=".22"/>` : '';
      marks += `${area}<path d="${path}" fill="none" stroke="${color}" stroke-width="3"/>`;
    }
  });
  const title = escapeXml(spec.title || 'Chart');
  const legend = spec.series.map((s, i) => `<text x="${74 + i * 125}" y="35" fill="${COLORS[i]}">${escapeXml(s.name || `Series ${i + 1}`)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="chart-title chart-desc" viewBox="0 0 640 360"><title id="chart-title">${title}</title><desc id="chart-desc">${escapeXml(`${spec.type} chart. ${spec.xLabel || 'X'} by ${spec.yLabel || 'Y'}.`)}</desc><rect width="640" height="360" fill="#101820"/><g font-family="monospace" font-size="11" fill="#e7edf2">${legend}${ticks(x0, x1, dx, X, true)}${ticks(y0, y1, dy, Y, false)}${marks}<text x="336" y="350" text-anchor="middle">${escapeXml(spec.xLabel || '')}</text><text x="16" y="170" transform="rotate(-90 16 170)" text-anchor="middle">${escapeXml(spec.yLabel || '')}</text></g></svg>`;
}
export const lineChart = spec => chart({ ...spec, type: 'line' });
export const barChart = spec => chart({ ...spec, type: 'bar' });
export const areaChart = spec => chart({ ...spec, type: 'area' });
