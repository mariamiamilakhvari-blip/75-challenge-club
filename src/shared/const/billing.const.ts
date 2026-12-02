export const APP_TRIAL_DAYS = 7;

// names, details and badges: messages/*.json → billing.plans.<id>; amounts are formatted per language
export type PlanOption = {
  id: 'monthly' | 'yearly';
  amount: number;
  // yearly: what it works out to per month
  monthlyEquivalent: number | null;
  hasBadge: boolean;
};

export const PLAN_CURRENCY = 'USD';

export const PLAN_OPTIONS: PlanOption[] = [
  { id: 'yearly', amount: 39.99, monthlyEquivalent: 3.33, hasBadge: true },
  { id: 'monthly', amount: 4.99, monthlyEquivalent: null, hasBadge: false },
];

export const PLANS_ROUTE = '/plans';

export const CHECKOUT_SUCCESS_PARAM = 'checkout';

export const SUBSCRIPTION_REQUIRED = 'SUBSCRIPTION_REQUIRED';
