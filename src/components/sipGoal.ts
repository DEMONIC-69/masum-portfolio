import { sipMonthlyGrowth } from './investmentProjection';

export type SipGoal = {
  id: string;
  target: number;
  monthly: number;
  annualReturn: number;
  start: string;
  contributions: Record<string, number>;
};

export function currentMonth(date = new Date()) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

function monthNumber(key: string) {
  const [year, month] = key.split('-').map(Number);
  return year * 12 + month - 1;
}

const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function monthLabel(month: number | string) {
  const index = typeof month === 'number' ? month : monthNumber(month);
  const date = new Date(0);
  date.setUTCFullYear(Math.floor(index / 12), index % 12, 1);
  return monthFormat.format(date);
}

export function projectGoal(goal: SipGoal, today: string) {
  const start = monthNumber(goal.start);
  const current = monthNumber(today);
  const growth = sipMonthlyGrowth(goal.annualReturn);
  let plannedValue = 0;
  let updatedValue = 0;
  let planned: number | null = null;
  let updated: number | null = null;
  // Both paths use the calculator's beginning-of-month deposit and month-end valuation.
  for (let index = start; index < current + 600; index++) {
    const key = String(Math.floor(index / 12)).padStart(4, '0') + '-' + String(index % 12 + 1).padStart(2, '0');
    const deposit = goal.contributions[key] ?? (index < current ? 0 : goal.monthly);
    plannedValue = (plannedValue + goal.monthly) * growth;
    updatedValue = (updatedValue + deposit) * growth;
    if (planned === null && plannedValue >= goal.target) planned = index;
    if (updated === null && updatedValue >= goal.target) updated = index;
    if (planned !== null && updated !== null) break;
  }
  return { planned, updated, logged: Object.values(goal.contributions).reduce((sum, amount) => sum + amount, 0) };
}

// Read and update the latest plan inside one transaction so simultaneous monthly check-ins are preserved.
export function accessGoal(change?: (stored: SipGoal | null) => SipGoal | null): Promise<SipGoal | null> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('masum-sip-goal', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('plans');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('plans', change ? 'readwrite' : 'readonly');
      const store = tx.objectStore('plans');
      const read = store.get('active');
      let result: SipGoal | null = null;
      let failure: unknown;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error);
      read.onsuccess = () => {
        try {
          result = read.result ?? null;
          if (change) {
            result = change(result);
            if (result === null) store.delete('active');
            else store.put(result, 'active');
          }
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
      db.close();
    };
  });
}
