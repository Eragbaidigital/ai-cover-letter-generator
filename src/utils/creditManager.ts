// Credit Management System for LetterGen

const CREDITS_USED_KEY = 'lettergen_credits_used';
const RESET_DATE_KEY = 'lettergen_credits_reset_date';
const FIRST_CREDIT_TIMESTAMP_KEY = 'lettergen_first_credit_timestamp';

export const FREE_CREDITS_PER_DAY = 5;
const RESET_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export interface CreditStatus {
  creditsUsed: number;
  creditsRemaining: number;
  shouldReset: boolean;
  resetTimestamp: number | null; // When credits will reset (24h from first use)
}

export const getCreditStatus = (): CreditStatus => {
  const now = Date.now();

  const creditsUsedRaw = parseInt(localStorage.getItem(CREDITS_USED_KEY) || '0', 10);

  // Ensure we have a timestamp whenever credits have been used.
  // This also migrates legacy users so the countdown doesn't get stuck at 24:00:00.
  let firstCreditTimestamp = localStorage.getItem(FIRST_CREDIT_TIMESTAMP_KEY);
  if (!firstCreditTimestamp && creditsUsedRaw > 0) {
    firstCreditTimestamp = now.toString();
    localStorage.setItem(FIRST_CREDIT_TIMESTAMP_KEY, firstCreditTimestamp);
  }

  // Check if credits need to be reset (24 hours from first credit use)
  const shouldReset =
    !!firstCreditTimestamp && now - parseInt(firstCreditTimestamp, 10) >= RESET_INTERVAL_MS;

  if (shouldReset) {
    localStorage.removeItem(CREDITS_USED_KEY);
    localStorage.removeItem(FIRST_CREDIT_TIMESTAMP_KEY);
  }

  const creditsUsed = shouldReset ? 0 : creditsUsedRaw;
  const resetTimestamp = firstCreditTimestamp ? parseInt(firstCreditTimestamp, 10) + RESET_INTERVAL_MS : null;

  return {
    creditsUsed,
    creditsRemaining: FREE_CREDITS_PER_DAY - creditsUsed,
    shouldReset,
    resetTimestamp,
  };
};

export const useCredit = (): boolean => {
  const status = getCreditStatus();
  
  if (status.creditsUsed < FREE_CREDITS_PER_DAY) {
    // If this is the first credit being used, store the timestamp
    if (status.creditsUsed === 0) {
      localStorage.setItem(FIRST_CREDIT_TIMESTAMP_KEY, Date.now().toString());
    }
    
    const newCreditsUsed = status.creditsUsed + 1;
    localStorage.setItem(CREDITS_USED_KEY, newCreditsUsed.toString());
    return true;
  }
  
  return false;
};

export const refundCredit = (): void => {
  const creditsUsed = parseInt(localStorage.getItem(CREDITS_USED_KEY) || '0', 10);
  if (creditsUsed > 0) {
    localStorage.setItem(CREDITS_USED_KEY, (creditsUsed - 1).toString());
  }
  // If we refunded the only credit used, remove the timestamp too
  if (creditsUsed === 1) {
    localStorage.removeItem(FIRST_CREDIT_TIMESTAMP_KEY);
  }
};

export const getCreditsUsed = (): number => {
  return getCreditStatus().creditsUsed;
};

export const getCreditsRemaining = (): number => {
  return getCreditStatus().creditsRemaining;
};

export const getResetTimestamp = (): number | null => {
  return getCreditStatus().resetTimestamp;
};

export const resetAllData = (): void => {
  localStorage.removeItem(CREDITS_USED_KEY);
  localStorage.removeItem(FIRST_CREDIT_TIMESTAMP_KEY);
};