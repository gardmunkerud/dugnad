// Dugnad prototype – data model.
// Two tracks: "timer" (time bank: 1 hour = 1 credit, never cashed out) and
// "jobb" (paid jobs in NOK, paid out as ordinary taxable income).

export type Mode = 'timer' | 'jobb';
export type Level = 'apen' | 'fag' | 'autorisert'; // open · skilled · licensed (checked against public registers)

export interface Skill { name: string; level: Level; proof?: string }

export interface User {
  id: string;
  name: string;
  area: string;
  rating: number;
  done: number;
  bankId: boolean;
  about?: string;
  skills: Skill[];
  rotation?: { pattern: string; offFrom: string; offTo: string };
  company?: boolean;
}

export type Status = 'open' | 'applied' | 'accepted' | 'checkedIn' | 'awaitingConfirm' | 'confirmed' | 'disputed';

export interface Task {
  id: string;
  mode: Mode;
  category: string;
  title: string;
  description: string;
  hours: number;             // estimated hours
  priceNok?: number;         // per hour, jobs only
  when: string;              // ISO date
  area: string;
  requesterId: string;
  level: Level;
  status: Status;
  helperId?: string;
  loggedHours?: number;      // hours from check-in/out, confirmed by both
  checkInAt?: string;
  applicants?: string[];
}

/** Double-entry ledger: every line moves credits from one account to another, so credits are never created from nothing.
 *  Accounts: a user id, "escrow:<taskId>" while a booking is in progress, or "fond:<name>" for credits a company has donated. */
export interface LedgerLine { id: string; date: string; from: string; to: string; hours: number; taskId?: string; note: string }

export interface Payout { id: string; date: string; taskId: string; gross: number; status: 'pending' | 'paid' }
