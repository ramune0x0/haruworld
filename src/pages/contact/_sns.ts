// Contact の SNS 一覧。ハンドルやリンク先が変わったらここだけ直す
import type { SimpleIconName } from '../../components/simpleIconPaths';

export interface SnsLink {
  service: string;
  href: string;
  handle: string;
  icon: SimpleIconName;
}

export const snsLinks: SnsLink[] = [
  { service: 'X', href: 'https://x.com/_haruworld', handle: '@_haruworld', icon: 'x' },
  { service: 'Discord', href: 'https://discord.com/users/1321392421581357146', handle: 'DM', icon: 'discord' },
  { service: 'Instagram', href: 'https://www.instagram.com/__haruworld/', handle: '@__haruworld', icon: 'instagram' },
  { service: 'LinkedIn', href: 'https://www.linkedin.com/in/haru-minemura-7b8897396/', handle: 'Haru Minemura', icon: 'linkedin' },
];
