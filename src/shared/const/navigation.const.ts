// labels: messages/*.json → nav.<key>
export type BottomNavItem = {
  href: string;
  key: 'today' | 'team' | 'discover' | 'profile';
};

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { href: '/today', key: 'today' },
  { href: '/team', key: 'team' },
  { href: '/discover', key: 'discover' },
  { href: '/profile', key: 'profile' },
];
