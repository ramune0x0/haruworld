// Projects の掲載データ。並び順は index.astro が date の降順で決めるので、追加は順不同でよい。
// 動画とポスターと画像は src/assets/projects/ に置いて import する。URL のハッシュ付与と WebP 化はビルドが行う。
import type { ImageMetadata } from 'astro';
import cleanroboticsPoster from '../../assets/projects/cleanrobotics-site-poster.jpg';
import cleanroboticsVideo from '../../assets/projects/cleanrobotics-site.mp4';
import ftIrcPoster from '../../assets/projects/ft_irc-poster.jpg';
import ftIrcVideo from '../../assets/projects/ft_irc.mp4';
import galaxySurvival from '../../assets/projects/galaxy-survival.png';
import inceptionOverview from '../../assets/projects/inception-overview.png';

/** 説明文の 1 行を構成する断片。{ nowrap } はスラッシュ並びなど途中で折らない語 */
export type DescriptionSegment = string | { nowrap: string };

export type ProjectVisual =
  | { kind: 'video'; src: string; poster: ImageMetadata; alt: string }
  | { kind: 'image'; src: ImageMetadata; alt: string };

export interface ProjectEntry {
  title: string;
  /** YYYY.MM。文字列の降順比較で新しい順になる */
  date: string;
  /** 技術と人数。"C++ / Linux / 2名" */
  tech: string;
  /** 1 要素 = 1 行 (文単位)。行内は断片の並び */
  description: DescriptionSegment[][];
  links: { label: string; href: string }[];
  visual: ProjectVisual;
}

export const projectEntries: ProjectEntry[] = [
  {
    title: 'ft_irc',
    date: '2026.07',
    tech: 'C++ / Linux / 2名',
    description: [
      ['poll で複数接続を扱う IRC サーバー。'],
      [{ nowrap: 'JOIN / KICK / INVITE / PRIVMSG / TOPIC' }, ' に対応。'],
      ['1万接続の負荷テストを実施。'],
    ],
    links: [],
    visual: { kind: 'video', src: ftIrcVideo, poster: ftIrcPoster, alt: 'ft_irc のクライアントとサーバーの動作画面' },
  },
  {
    title: 'Inception',
    date: '2026.06',
    tech: 'Docker / nginx / MariaDB',
    description: [
      [{ nowrap: 'nginx / WordPress / MariaDB' }, ' を分けた3層構成。'],
      ['TLS の入口だけを公開し、'],
      ['アプリと DB は内部ネットワークに隔離。'],
    ],
    links: [{ label: 'Repo', href: 'https://github.com/ramune0x0/inception' }],
    visual: {
      kind: 'image',
      src: inceptionOverview,
      alt: 'Inception の構成図: NGINX / WordPress / MariaDB の 3 コンテナとボリューム',
    },
  },
  {
    title: 'Corporate Site',
    date: '2026.02',
    tech: 'Next.js / React / Figma / 2名',
    description: [['フロントエンドを設計・実装して納品。'], ['スクロール連動の動的 UI とロゴ制作。']],
    links: [{ label: 'Site', href: 'https://cleanrobotics.jp/' }],
    visual: {
      kind: 'video',
      src: cleanroboticsVideo,
      poster: cleanroboticsPoster,
      alt: 'CleanRobotics コーポレートサイトの画面',
    },
  },
  {
    title: 'Galaxy Survival',
    date: '2025.09',
    tech: 'C# / Unity / Photon Fusion / 5名',
    description: [['Progate 58ハッカソンの3D オンライン対戦ゲーム。'], ['マッチングと UI を担当。最優秀賞・企業賞。']],
    links: [
      { label: 'Post', href: 'https://x.com/_58hack/status/1969732435245224145' },
      { label: 'Topaz', href: 'https://topaz.dev/projects/be299aa8d1619240c394' },
    ],
    visual: { kind: 'image', src: galaxySurvival, alt: 'Galaxy Survival の画面' },
  },
];
