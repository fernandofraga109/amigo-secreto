import { customAlphabet } from 'nanoid';

// Generate a readable invite code (uppercase letters + digits, no confusing chars)
const generateCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

export function createInviteCode(): string {
  return generateCode();
}

export function formatCurrency(amount: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat(currency === 'BRL' ? 'pt-BR' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDate(date: string, locale: string = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string, locale: string = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Secret Santa draw algorithm.
 * Ensures no one draws themselves using a derangement.
 */
export function performDraw(memberIds: string[]): Map<string, string> {
  if (memberIds.length < 3) {
    throw new Error('Need at least 3 members for a draw');
  }

  const assignments = new Map<string, string>();
  let shuffled: string[];
  let valid: boolean;

  // Keep shuffling until we get a valid derangement
  do {
    shuffled = [...memberIds];
    // Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    valid = true;
    for (let i = 0; i < memberIds.length; i++) {
      if (memberIds[i] === shuffled[i]) {
        valid = false;
        break;
      }
    }
  } while (!valid);

  for (let i = 0; i < memberIds.length; i++) {
    assignments.set(memberIds[i], shuffled[i]);
  }

  return assignments;
}
