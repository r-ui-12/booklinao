import { todayManila, addDays } from "@/lib/dates";

export const POLICY = {
  LOAN_DAYS: 3,
  MAX_LOAN_DAYS: 7,
  MAX_ACTIVE_LOANS: 3,
  PROBATION_MAX_LOANS: 1,
  PROBATION_DAYS: 30,
  CLEAN_RETURNS_TO_CLEAR: 3,
  HOLD_DAYS: 1,
  MAX_ACTIVE_RESERVATIONS: 3,
};

export function onProbation(p) {
  return !!p.probation_until && p.probation_until >= todayManila();
}
export function maxLoansFor(p) {
  return onProbation(p) ? POLICY.PROBATION_MAX_LOANS : POLICY.MAX_ACTIVE_LOANS;
}
// Returns the new due date, or null if the loan can't be renewed.
export function renewedDue(loan) {
  if (loan.return_date || loan.due_date < todayManila() || (loan.renewals || 0) >= 1) return null;
  return addDays(loan.borrow_date, POLICY.MAX_LOAN_DAYS);
}
// Returns the patron fields to update after a return.
export function patronAfterReturn(p, loan, returnDate) {
  if (returnDate > loan.due_date) {
    return {
      has_negative_history: true,
      probation_until: addDays(returnDate, POLICY.PROBATION_DAYS),
      clean_return_streak: 0,
    };
  }
  if (!onProbation(p)) return { clean_return_streak: 0 };
  const streak = (p.clean_return_streak || 0) + 1;
  return streak >= POLICY.CLEAN_RETURNS_TO_CLEAR
    ? { probation_until: null, clean_return_streak: 0 }
    : { clean_return_streak: streak };
}