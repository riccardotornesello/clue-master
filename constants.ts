import { Card, CardType } from './types';

export const DEFAULT_SUSPECTS: Card[] = [
  { id: 'mustard', name: 'Col. Mustard', type: CardType.SUSPECT },
  { id: 'plum', name: 'Prof. Plum', type: CardType.SUSPECT },
  { id: 'green', name: 'Mr. Green', type: CardType.SUSPECT },
  { id: 'peacock', name: 'Mrs. Peacock', type: CardType.SUSPECT },
  { id: 'scarlet', name: 'Miss Scarlet', type: CardType.SUSPECT },
  { id: 'white', name: 'Mrs. White', type: CardType.SUSPECT },
];

export const DEFAULT_WEAPONS: Card[] = [
  { id: 'knife', name: 'Knife', type: CardType.WEAPON },
  { id: 'candlestick', name: 'Candlestick', type: CardType.WEAPON },
  { id: 'revolver', name: 'Revolver', type: CardType.WEAPON },
  { id: 'rope', name: 'Rope', type: CardType.WEAPON },
  { id: 'lead_pipe', name: 'Lead Pipe', type: CardType.WEAPON },
  { id: 'wrench', name: 'Wrench', type: CardType.WEAPON },
];

export const DEFAULT_ROOMS: Card[] = [
  { id: 'hall', name: 'Hall', type: CardType.ROOM },
  { id: 'lounge', name: 'Lounge', type: CardType.ROOM },
  { id: 'dining', name: 'Dining Room', type: CardType.ROOM },
  { id: 'kitchen', name: 'Kitchen', type: CardType.ROOM },
  { id: 'ballroom', name: 'Ballroom', type: CardType.ROOM },
  { id: 'conservatory', name: 'Conservatory', type: CardType.ROOM },
  { id: 'billiard', name: 'Billiard Room', type: CardType.ROOM },
  { id: 'library', name: 'Library', type: CardType.ROOM },
  { id: 'study', name: 'Study', type: CardType.ROOM },
];

export const PLAYER_COLORS = [
  'bg-red-500',
  'bg-yellow-500',
  'bg-green-500',
  'bg-blue-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-orange-500',
  'bg-teal-500'
];