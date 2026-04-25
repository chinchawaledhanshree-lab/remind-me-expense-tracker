import { useState, useEffect, useCallback } from 'react';
import type { User, Expense } from '@/types/expense';
import { DEMO_USERS, DEMO_EXPENSES, ADMIN_ID } from '@/types/expense';

const USERS_KEY = 'remindme_users';
const EXPENSES_KEY = 'remindme_expenses';
const CURRENT_USER_KEY = 'remindme_current_user';

function loadUsers(): User[] {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
  return DEMO_USERS;
}

function loadExpenses(): Expense[] {
  try {
    const stored = localStorage.getItem(EXPENSES_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(DEMO_EXPENSES));
  return DEMO_EXPENSES;
}

function loadCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return null;
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveExpenses(expenses: Expense[]) {
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}

function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function useUserManager() {
  const [users, setUsers] = useState<User[]>(loadUsers);
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses);
  const [currentUser, setCurrentUserState] = useState<User | null>(loadCurrentUser);
  const [isAdmin, setIsAdmin] = useState(() => currentUser?.id === ADMIN_ID);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveCurrentUser(currentUser);
    setIsAdmin(currentUser?.id === ADMIN_ID);
  }, [currentUser]);

  const setCurrentUser = useCallback((user: User | null) => {
    setCurrentUserState(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUserState(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  }, []);

  const addUser = useCallback((name: string) => {
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [...prev, newUser]);
    return newUser;
  }, []);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    setExpenses(prev => prev.filter(e => e.userId !== userId));
  }, []);

  const getUserExpenses = useCallback((userId: string) => {
    return expenses.filter(e => e.userId === userId);
  }, [expenses]);

  const addExpense = useCallback((expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
  }, []);

  const deleteExpense = useCallback((expenseId: string) => {
    setExpenses(prev => prev.filter(e => e.id !== expenseId));
  }, []);

  const getAllUserExpenses = useCallback(() => {
    return users.map(user => ({
      user,
      expenses: expenses.filter(e => e.userId === user.id),
      totalSpent: expenses.filter(e => e.userId === user.id).reduce((sum, e) => sum + e.amount, 0),
    }));
  }, [users, expenses]);

  return {
    users,
    expenses,
    currentUser,
    isAdmin,
    setCurrentUser,
    logout,
    addUser,
    deleteUser,
    getUserExpenses,
    addExpense,
    deleteExpense,
    getAllUserExpenses,
  };
}
