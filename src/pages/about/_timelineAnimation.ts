/**
 * タイムラインの自動送りと年号ボタンの CSS を entries から生成する。
 * 件数・年数に依存する値 (列オフセット、keyframes の停車 %) は静的 CSS に書けないため。
 */
import type { TimelineEntry } from './_timeline';

const COLUMN_PX = 260;
const DWELL_MS = 4500;
const MOVE_MS = 700;
const RETURN_MS = 1000;

export interface TimelineYear {
  year: string;
  /** 帯が占める最初の項目の index */
  start: number;
  /** 帯が占める最後の項目の index */
  end: number;
}

/** entries は from 昇順であること */
export function groupByYear(entries: TimelineEntry[]): TimelineYear[] {
  const years: TimelineYear[] = [];
  entries.forEach(({ from }, index) => {
    const year = from.slice(0, 4);
    const last = years[years.length - 1];
    if (last?.year === year) last.end = index;
    else years.push({ year, start: index, end: index });
  });
  return years;
}

function percent(ms: number, totalMs: number): string {
  return `${((ms / totalMs) * 100).toFixed(2)}%`;
}

export function buildTimelineAnimation(entries: TimelineEntry[]): { years: TimelineYear[]; css: string } {
  const years = groupByYear(entries);
  const yearCount = years.length;
  const totalMs = yearCount * DWELL_MS + (yearCount - 1) * MOVE_MS + RETURN_MS;
  const edgeMin = `calc(100vw - ${entries.length * COLUMN_PX}px - 2 * var(--htl-pad))`;
  const offset = ({ start }: TimelineYear): string =>
    `max(${start === 0 ? 0 : -start * COLUMN_PX}px, ${edgeMin})`;

  const stops = years.flatMap((year, k) => {
    const dwellStartMs = k * (DWELL_MS + MOVE_MS);
    return [
      { at: percent(dwellStartMs, totalMs), year: k },
      { at: percent(dwellStartMs + DWELL_MS, totalMs), year: k },
    ];
  });

  const stepFrames = [...stops.map(({ at, year }) => `${at}{transform:translateX(${offset(years[year])})}`), `100%{transform:translateX(${offset(years[0])})}`];

  const dotKeyframes = years.map((_, k) => {
    const color = (year: number): string => `background-color:var(${year === k ? '--accent' : '--divider'})`;
    const frames = [...stops.map(({ at, year }) => `${at}{${color(year)}}`), `100%{${color(0)}}`];
    return `@keyframes htl-dot-${k + 1}{${frames.join('')}}`;
  });

  const dotNames = years.map((_, k) => `.htl-dots label[for="tl-${k + 1}"]{animation-name:htl-dot-${k + 1}}`);

  const pinned = years.map(
    (year, k) =>
      `#tl-${k + 1}:checked ~ .center .htl{animation:none;transform:translateX(${offset(year)})}` +
      `#tl-${k + 1}:checked ~ .center .htl-dots label{animation:none}` +
      `#tl-${k + 1}:checked ~ .center .htl-dots label[for="tl-${k + 1}"]{background-color:var(--accent)}`,
  );

  // reduced-motion では帯を動かさず、about.css 側で横スクロールにする
  const css = [
    '@media (prefers-reduced-motion:no-preference){',
    `@keyframes htl-step{${stepFrames.join('')}}`,
    ...dotKeyframes,
    `.htl{animation:htl-step ${totalMs}ms linear infinite}`,
    `.htl-dots label{animation-duration:${totalMs}ms}`,
    ...dotNames,
    '}',
    ...pinned,
  ].join('\n');

  return { years, css };
}
