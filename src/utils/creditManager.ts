// Credit Management System for LetterGen

const CREDITS_USED_KEY = 'lettergen_credits_used';
const RESET_DATE_KEY = 'lettergen_credits_reset_date';

export const FREE_CREDITS_PER_DAY = 5;

export interface CreditStatus {
  creditsUsed: number;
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
    localStorage.setItem(CREDITS_USED_KEY, '0');
    localStorage.setItem(RESET_DATE_KEY, today);
  }
  
  const creditsUsed = parseInt(localStorage.getItem(CREDITS_USED_KEY) || '0', 10);
  
  return {
    creditsUsed,
    creditsRemaining: FREE_CREDITS_PER_DAY - creditsUsed,
    shouldReset,
  };
};

export const useCredit = (): boolean => {
  const status = getCreditStatus();
  
  if (status.creditsUsed < FREE_CREDITS_PER_DAY) {
    const newCreditsUsed = status.creditsUsed + 1;
    localStorage.setItem(CREDITS_USED_KEY, newCreditsUsed.toString());
    return true;
  }
  
  return false;
};

export const getCreditsUsed = (): number => {
  return getCreditStatus().creditsUsed;
};

export const getCreditsRemaining = (): number => {
  return getCreditStatus().creditsRemaining;
};

export const resetAllData = (): void => {
  localStorage.removeItem(CREDITS_USED_KEY);
  localStorage.removeItem(RESET_DATE_KEY);
};