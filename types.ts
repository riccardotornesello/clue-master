export enum CardType {
  SUSPECT = 'SUSPECT',
  WEAPON = 'WEAPON',
  ROOM = 'ROOM'
}

export interface Card {
  id: string;
  name: string;
  type: CardType;
}

export interface Player {
  id: string;
  name: string;
  color: string;
  order: number; // 0-indexed turn order
}

export interface LogEntry {
  id: string;
  askerId: string;
  suspectId: string;
  weaponId: string;
  roomId: string;
  responderId: string | null; // null if no one showed
  timestamp: number;
}

export enum CellStatus {
  UNKNOWN = 'UNKNOWN',
  HAS = 'HAS', // Confirmed user has it (manual override)
  DEDUCED_HAS = 'DEDUCED_HAS', // Deducted by logic (Yellow)
  DOES_NOT_HAVE = 'DOES_NOT_HAVE' // Deducted that they don't have it
}

export type GridState = Record<string, Record<string, CellStatus>>; // [PlayerId][CardId] -> Status