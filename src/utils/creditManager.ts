// Credit Management System for LetterGen

const CREDITS_KEY = 'lettergen_credits_remaining';
const RESET_DATE_KEY = 'lettergen_credits_reset_date';
const SUBSCRIPTION_STATUS_KEY = 'lettergen_subscription_status';
const SUBSCRIPTION_EXPIRES_KEY = 'lettergen_subscription_expires';

export const FREE_CREDITS_PER_DAY = 5;

export interface CreditStatus {
  creditsRemaining: number;
  isPro: boolean;
  subscriptionExpires: Date | null;
  shouldReset: boolean;
}

export const getCreditStatus = (): CreditStatus => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  
  // Check subscription status
  const subscriptionStatus = localStorage.getItem(SUBSCRIPTION_STATUS_KEY) || 'free';
  const subscriptionExpiresStr = localStorage.getItem(SUBSCRIPTION_EXPIRES_KEY);
  const subscriptionExpires = subscriptionExpiresStr ? new Date(subscriptionExpiresStr) : null;
  
  // Check if pro subscription is still valid
  const isPro = subscriptionStatus === 'pro' && subscriptionExpires && subscriptionExpires > now;
  
  if (isPro) {
    return {
      creditsRemaining: Infinity,
      isPro: true,
      subscriptionExpires,
      shouldReset: false,
    };
  }
  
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
    isPro: false,
    subscriptionExpires: null,
    shouldReset,
  };
};

export const useCredit = (): boolean => {
  const status = getCreditStatus();
  
  if (status.isPro) {
    return true;
  }
  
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

export const isPro = (): boolean => {
  return getCreditStatus().isPro;
};

export const setProSubscription = (months: number = 1): void => {
  const expiryDate = new Date();
  expiryDate.setMonth(expiryDate.getMonth() + months);
  
  localStorage.setItem(SUBSCRIPTION_STATUS_KEY, 'pro');
  localStorage.setItem(SUBSCRIPTION_EXPIRES_KEY, expiryDate.toISOString());
};

export const cancelSubscription = (): void => {
  localStorage.setItem(SUBSCRIPTION_STATUS_KEY, 'free');
  localStorage.removeItem(SUBSCRIPTION_EXPIRES_KEY);
};

export const getSubscriptionExpiry = (): Date | null => {
  const expiryStr = localStorage.getItem(SUBSCRIPTION_EXPIRES_KEY);
  return expiryStr ? new Date(expiryStr) : null;
};

export const resetAllData = (): void => {
  localStorage.removeItem(CREDITS_KEY);
  localStorage.removeItem(RESET_DATE_KEY);
  localStorage.removeItem(SUBSCRIPTION_STATUS_KEY);
  localStorage.removeItem(SUBSCRIPTION_EXPIRES_KEY);
};
