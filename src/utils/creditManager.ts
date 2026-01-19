// Credit Management System for LetterGen

const CREDITS_KEY = 'lettergen_credits_remaining';
const RESET_DATE_KEY = 'lettergen_credits_reset_date';

export const FREE_CREDITS_PER_DAY = 5;

export interface CreditStatus {
  creditsRemaining: number;
  shouldReset: boolean;
}

export const getCreditStatus = (): CreditStatus => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  
  // Check if credits need to be reset
  const lastResetDate = localStorage.getItem(RESET_DATE_KEY);
  const shouldReset = !lastResetDate || lastResetDate !== today;
  
  if (shouldReset) {
    localStorage.setItem(CREDITS_KEY, FREE_CREDITS_PER_DAY.toString());
    localStorage.setItem(RESET_DATE_KEY, today);
  }
  
  const creditsRemaining = parseInt(localStorage.getItem(CREDITS_KEY) || FREE_CREDITS_PER_DAY.toString(), 10);
  
  return {
    creditsRemaining,
    shouldReset,
  };
};

export const useCredit = (): boolean => {
  const status = getCreditStatus();
  
  if (status.creditsRemaining > 0) {
    const newCredits = status.creditsRemaining - 1;
    localStorage.setItem(CREDITS_KEY, newCredits.toString());
    return true;
  }
  
  return false;
};

export const getCreditsRemaining = (): number => {
  return getCreditStatus().creditsRemaining;
};

export const resetAllData = (): void => {
  localStorage.removeItem(CREDITS_KEY);
  localStorage.removeItem(RESET_DATE_KEY);
};