/** About のタイムラインの正本。年ごとの帯・年号ボタン・keyframes は _timelineAnimation.ts がここから生成する */

export interface TimelineEntry {
  /** YYYY.MM */
  from: string;
  /** YYYY.MM か 'now'。省略時は from だけを表示 */
  to?: string;
  title: string;
  /** あるとき title 全体を `<a>` にする */
  titleHref?: string;
  /** リンクの外に続ける語。"42 Tokyo" だけにリンクを張り「入学」には張らないため */
  titleSuffix?: string;
  /** 1 要素 = 1 行 */
  lines: string[];
}

export const timelineEntries: TimelineEntry[] = [
  {
    from: '2025.04',
    to: 'now',
    title: '42 Tokyo',
    titleHref: 'https://42tokyo.jp/',
    titleSuffix: ' 入学',
    lines: ['高校3年と並行。', 'C / C++ とインフラの課題'],
  },
  {
    from: '2025.09',
    title: 'Progate 58ハッカソン',
    lines: ['最優秀賞・企業賞。', 'Unity でマッチングと UI'],
  },
  {
    from: '2025.11',
    title: 'CODE BLUE 2025',
    titleHref: 'https://codeblue.jp/',
    lines: ['学生スタッフとして運営に参加'],
  },
  {
    from: '2025.12',
    to: '2026.03',
    title: 'インターン / 業務自動化',
    lines: ['n8n で自動化3件を', '1名で設計・運用'],
  },
  {
    from: '2026.02',
    title: '受託 / コーポレートサイト',
    lines: ['Next.js で実装し納品。', 'ロゴも制作'],
  },
  {
    from: '2026.03',
    title: 'S 高等学校 卒業',
    lines: ['角川ドワンゴ学園'],
  },
  {
    from: '2026.05',
    to: 'now',
    title: 'インターン / インフラ',
    lines: ['GCP の Terraform の', 'CI/CD を構築・運用'],
  },
];

/** `<time datetime>` 用。'2025.04' → '2025-04' */
export function toDatetime({ from }: TimelineEntry): string {
  return from.replace('.', '-');
}

export function formatPeriod({ from, to }: TimelineEntry): string {
  if (!to) return from;
  return `${from} 〜 ${to === 'now' ? '現在' : to}`;
}
