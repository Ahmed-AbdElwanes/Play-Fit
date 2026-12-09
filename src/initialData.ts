import { 
  Transaction, 
  Debt, 
  Targets, 
  BrandCustomerTicket, 
  BrandOnlineOrder, 
  BrandSalesDeal,
  BrandInternalTransaction,
  BrandMonthlyReport,
  BrandCustomer,
  PlayFitBranch,
  PlayFitSubscriber
} from "./types";

export const INITIAL_BRANDS = [
  "Play Fit"
];

export const INITIAL_EXPENSE_CATEGORIES = [
  "Coaches & Staff Salaries",
  "Branch Rent & Facility",
  "Sports Equipment & Gear",
  "Maintenance & Court Care",
  "Marketing & Advertising",
  "Utilities & Electricity",
  "Beverages & Nutrition",
  "Taxes & Licenses",
  "Operations & Admin",
  "Other"
];

export const INITIAL_INCOME_CATEGORIES = [
  "Memberships & Subscriptions",
  "Private Coaching (PT)",
  "Sports Merchandise & Store",
  "Tournament & Event Fees",
  "Court & Field Rentals",
  "Cafeteria & Supplements",
  "Other"
];

export const INITIAL_TARGETS: Targets = {
  monthlyIncomeGoal: 0,
  monthlyExpenseLimit: 0,
  monthlyProfitGoal: 0
};

// All operational collections are cleared for clean production start
export const INITIAL_DEBTS: Debt[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_BRAND_ORDERS: BrandOnlineOrder[] = [];

export const INITIAL_BRAND_TICKETS: BrandCustomerTicket[] = [];

export const INITIAL_BRAND_SALES_DEALS: BrandSalesDeal[] = [];

export const INITIAL_BRAND_INTERNAL_TRANSACTIONS: BrandInternalTransaction[] = [];

export const INITIAL_BRAND_MONTHLY_REPORTS: BrandMonthlyReport[] = [];

export const INITIAL_BRAND_CUSTOMERS: BrandCustomer[] = [];

export const INITIAL_PLAYFIT_BRANCHES: PlayFitBranch[] = [];

export const INITIAL_PLAYFIT_SUBSCRIBERS: PlayFitSubscriber[] = [];
