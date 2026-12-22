/**
 * タイムラインの自動送りと年号ボタンの CSS を entries から生成する。
 * 件数・年数に依存する値 (列オフセット、keyframes の停車 %) は静的 CSS に書けないため。
 */
import type { TimelineEntry } from './_timeline';

const DWELL_MS = 4500;
const MOVE_MS = 700;
const RETURN_MS = 1000;

export interface TimelineYear {
  year: string;
  /** 年号ボタンに対応する radio の id */
  radioId: string;
  /** 帯が占める最初の項目の index */
  start: number;
  /** 帯が占める最後の項目の index */
  end: number;
}

/** entries は from 昇順であること。違反はビルド時に throw する */
export function groupByYear(entries: TimelineEntry[]): TimelineYear[] {
  const years: TimelineYear[] = [];
  entries.forEach(({ from }, index) => {
    if (index > 0 && from < entries[index - 1].from) throw new Error(`timeline が from 昇順でない: ${from}`);
    const year = from.slice(0, 4);
    const last = years[years.length - 1];
    if (last?.year === year) last.end = index;
    else years.push({ year, radioId: `tl-${years.length + 1}`, start: index, end: index });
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
  const edgeMin = `calc(100vw - ${entries.length} * var(--htl-col) - 2 * var(--htl-pad))`;
  const offset = ({ start }: TimelineYear): string =>
    `max(calc(${-start} * var(--htl-col)), ${edgeMin})`;

  const stops = years.flatMap((_, yearIndex) => {
    const dwellStartMs = yearIndex * (DWELL_MS + MOVE_MS);
    return [
      { at: percent(dwellStartMs, totalMs), yearIndex },
      { at: percent(dwellStartMs + DWELL_MS, totalMs), yearIndex },
    ];
  });

  const stepFrames = [
    ...stops.map(({ at, yearIndex }) => `${at}{transform:translateX(${offset(years[yearIndex])})}`),
    `100%{transform:translateX(${offset(years[0])})}`,
  ];

  const dotKeyframes = years.map((_, labelYearIndex) => {
    const color = (yearIndex: number): string =>
      `background-color:var(${yearIndex === labelYearIndex ? '--accent' : '--divider'})`;
    const frames = [...stops.map(({ at, yearIndex }) => `${at}{${color(yearIndex)}}`), `100%{${color(0)}}`];
    return `@keyframes htl-dot-${labelYearIndex + 1}{${frames.join('')}}`;
  });

  const dotNames = years.map(
    ({ radioId }, labelYearIndex) => `.htl-dots label[for="${radioId}"]{animation-name:htl-dot-${labelYearIndex + 1}}`,
  );

  const pinned = years.map(
    (year) =>
      `#${year.radioId}:checked ~ .center .htl{animation:none;transform:translateX(${offset(year)})}` +
      `#${year.radioId}:checked ~ .center .htl-dots label{animation:none}` +
      `#${year.radioId}:checked ~ .center .htl-dots label[for="${year.radioId}"]{background-color:var(--accent)}`,
  );

  // reduced-motion では帯を動かさず about.css 側で横スクロールにするので、年号で固定する規則も同じ条件で閉じる
  const css = [
    '@media (prefers-reduced-motion:no-preference){',
    `@keyframes htl-step{${stepFrames.join('')}}`,
    ...dotKeyframes,
    `.htl{animation:htl-step ${totalMs}ms linear infinite}`,
    `.htl-dots label{animation-duration:${totalMs}ms}`,
    ...dotNames,
    ...pinned,
    '}',
  ].join('\n');

  return { years, css };
}
