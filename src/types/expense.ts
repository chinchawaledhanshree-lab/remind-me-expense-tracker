export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  isEssential: boolean;
  userId: string;
}

export interface User {
  id: string;
  name: string;
  createdAt: string;
}

export interface CategoryTotal {
  category: string;
  amount: number;
  percentage: number;
  icon: string;
  color: string;
}

export interface Insight {
  type: 'top' | 'warning' | 'pattern' | 'savings';
  title: string;
  message: string;
}

export interface Recommendation {
  icon: string;
  text: string;
  impact: string;
}

export interface UserExpenses {
  user: User;
  expenses: Expense[];
  totalSpent: number;
}

export const ADMIN_ID = 'admin';

export const CATEGORIES: Record<string, { icon: string; color: string; essential: boolean }> = {
  'Food': { icon: 'UtensilsCrossed', color: '#F59E0B', essential: true },
  'Transport': { icon: 'Car', color: '#3B82F6', essential: true },
  'Shopping': { icon: 'ShoppingBag', color: '#EC4899', essential: false },
  'Bills': { icon: 'Receipt', color: '#8B5CF6', essential: true },
  'Entertainment': { icon: 'Gamepad2', color: '#F97316', essential: false },
  'Health': { icon: 'Heart', color: '#EF4444', essential: true },
  'Education': { icon: 'GraduationCap', color: '#10B981', essential: true },
  'Others': { icon: 'MoreHorizontal', color: '#6B7280', essential: false },
};

export const DEMO_USERS: User[] = [
  { id: 'user_1', name: 'Alice', createdAt: '2026-04-20' },
  { id: 'user_2', name: 'Bob', createdAt: '2026-04-21' },
  { id: 'user_3', name: 'Charlie', createdAt: '2026-04-22' },
];

export const DEMO_EXPENSES: Expense[] = [
  { id: '1', category: 'Food', amount: 200, description: 'Lunch with colleagues', date: '2026-04-25', isEssential: true, userId: 'user_1' },
  { id: '2', category: 'Transport', amount: 100, description: 'Cab to office', date: '2026-04-25', isEssential: true, userId: 'user_1' },
  { id: '3', category: 'Shopping', amount: 500, description: 'New headphones', date: '2026-04-24', isEssential: false, userId: 'user_1' },
  { id: '4', category: 'Bills', amount: 299, description: 'Mobile recharge', date: '2026-04-23', isEssential: true, userId: 'user_1' },
  { id: '5', category: 'Food', amount: 150, description: 'Dinner', date: '2026-04-25', isEssential: true, userId: 'user_2' },
  { id: '6', category: 'Entertainment', amount: 350, description: 'Movie tickets', date: '2026-04-24', isEssential: false, userId: 'user_2' },
  { id: '7', category: 'Bills', amount: 500, description: 'Electricity bill', date: '2026-04-22', isEssential: true, userId: 'user_2' },
  { id: '8', category: 'Transport', amount: 80, description: 'Bus fare', date: '2026-04-25', isEssential: true, userId: 'user_3' },
  { id: '9', category: 'Health', amount: 250, description: 'Medicine', date: '2026-04-23', isEssential: true, userId: 'user_3' },
  { id: '10', category: 'Education', amount: 999, description: 'Online course', date: '2026-04-20', isEssential: true, userId: 'user_3' },
];
