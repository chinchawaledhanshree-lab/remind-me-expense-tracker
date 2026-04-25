import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet, Plus, Trash2, TrendingDown, PiggyBank, Moon, Sun,
  IndianRupee, Receipt, ArrowDownRight, CheckCircle2, AlertTriangle,
  Award, Target, BarChart3, Sparkles, LogOut, UtensilsCrossed, Car,
  ShoppingBag, Gamepad2, Heart, GraduationCap, MoreHorizontal, Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { useUserManager } from '@/hooks/useUserManager';
import Login from '@/pages/Login';
import AdminPanel from '@/pages/AdminPanel';
import { CATEGORIES } from '@/types/expense';
import type { Expense } from '@/types/expense';
import { ADMIN_ID } from '@/types/expense';
import { useState, useMemo } from 'react';

import AnimatedBackground from '@/components/AnimatedBackground';

const iconComponents: Record<string, React.ElementType> = {
  UtensilsCrossed, Car, ShoppingBag, Receipt, Gamepad2,
  Heart, GraduationCap, MoreHorizontal,
};

function getCategoryIcon(category: string) {
  const iconName = CATEGORIES[category]?.icon || 'MoreHorizontal';
  return iconComponents[iconName] || MoreHorizontal;
}

function getCategoryColor(category: string) {
  return CATEGORIES[category]?.color || '#6B7280';
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function Dashboard() {
  const navigate = useNavigate();
  const {
    currentUser, logout, addExpense, deleteExpense, getUserExpenses,
  } = useUserManager();

  const [darkMode, setDarkMode] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExpense, setNewExpense] = useState({ category: '', amount: '', description: '' });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  const userExpenses = getUserExpenses(currentUser.id);

  const bgClass = darkMode ? 'bg-slate-950' : 'bg-gray-50';
  const textClass = darkMode ? 'text-white' : 'text-slate-900';
  const cardBg = darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-gray-200';
  const subtextClass = darkMode ? 'text-slate-400' : 'text-gray-500';
  const accentBg = darkMode ? 'bg-slate-800/50' : 'bg-gray-100';

  const totalSpent = useMemo(() => userExpenses.reduce((sum, e) => sum + e.amount, 0), [userExpenses]);
  const transactionCount = userExpenses.length;

  const essentialSpend = useMemo(
    () => userExpenses.filter(e => e.isEssential).reduce((sum, e) => sum + e.amount, 0),
    [userExpenses]
  );
  const nonEssentialSpend = useMemo(
    () => userExpenses.filter(e => !e.isEssential).reduce((sum, e) => sum + e.amount, 0),
    [userExpenses]
  );

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    userExpenses.forEach(e => map.set(e.category, (map.get(e.category) || 0) + e.amount));
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return sorted.map(([category, amount]) => ({
      category,
      amount,
      percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      color: CATEGORIES[category]?.color || '#6B7280',
    }));
  }, [userExpenses, totalSpent]);

  const insights = useMemo(() => {
    const result: { type: string; title: string; message: string }[] = [];
    if (categoryTotals.length > 0) {
      result.push({ type: 'top', title: 'Top Category', message: `${categoryTotals[0].category} \u2014 \u20B9${categoryTotals[0].amount}` });
    }
    if (nonEssentialSpend > essentialSpend * 0.5) {
      result.push({ type: 'warning', title: 'Watch Out', message: 'High non-essential spending detected' });
    }
    const foodExpenses = userExpenses.filter(e => e.category === 'Food');
    if (foodExpenses.length >= 2) {
      result.push({ type: 'pattern', title: 'Pattern', message: 'Frequent food expenses \u2014 consider meal planning' });
    }
    const possibleSavings = Math.round(nonEssentialSpend * 0.3);
    if (possibleSavings > 0) {
      result.push({ type: 'savings', title: 'Savings Potential', message: `\u20B9${possibleSavings}\u2013\u20B9${possibleSavings + 200} monthly` });
    }
    return result;
  }, [categoryTotals, nonEssentialSpend, essentialSpend, userExpenses]);

  const recommendations = useMemo(() => {
    const recs: { text: string; impact: string }[] = [];
    if ((categoryTotals.find(c => c.category === 'Shopping')?.percentage || 0) > 30) {
      recs.push({ text: 'Reduce shopping expenses by 20%', impact: 'High' });
    }
    if (userExpenses.filter(e => e.category === 'Food').length >= 2) {
      recs.push({ text: 'Set a daily food budget (\u20B9150)', impact: 'Medium' });
    }
    recs.push({ text: 'Track small spends to avoid leaks', impact: 'High' });
    recs.push({ text: 'Automate savings on payday', impact: 'High' });
    return recs;
  }, [categoryTotals, userExpenses]);

  const savingsPotential = useMemo(() => {
    const min = Math.round(nonEssentialSpend * 0.3);
    const max = min + 200;
    const monthlyMin = min * 30;
    return { min, max, monthlyMin };
  }, [nonEssentialSpend]);

  const handleAddExpense = () => {
    if (!newExpense.category || !newExpense.amount || !newExpense.description) {
      toast.error('Please fill all fields');
      return;
    }
    const expense: Expense = {
      id: generateId(),
      category: newExpense.category,
      amount: Number(newExpense.amount),
      description: newExpense.description,
      date: new Date().toISOString().split('T')[0],
      isEssential: CATEGORIES[newExpense.category]?.essential || false,
      userId: currentUser.id,
    };
    addExpense(expense);
    setNewExpense({ category: '', amount: '', description: '' });
    setShowAddForm(false);
    toast.success('Expense added!');
  };

  const handleDelete = (id: string) => {
    deleteExpense(id);
    toast.success('Expense deleted');
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'top': return <Award className="w-5 h-5 text-amber-400" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'pattern': return <BarChart3 className="w-5 h-5 text-blue-400" />;
      case 'savings': return <PiggyBank className="w-5 h-5 text-emerald-400" />;
      default: return <Sparkles className="w-5 h-5 text-yellow-400" />;
    }
  };

  return (
    <div className={`${bgClass} min-h-screen transition-colors duration-300 relative`}>
      <AnimatedBackground variant={darkMode ? 'dark' : 'light'} />
      <Toaster position="top-center" />

      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-slate-950/80' : 'bg-white/80'} backdrop-blur-xl border-b ${darkMode ? 'border-slate-800' : 'border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${textClass}`}>Remind Me</h1>
              <p className={`text-xs ${subtextClass}`}>Daily Expense Tracker</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* User Badge */}
            <Badge variant="secondary" className={`rounded-lg gap-1 ${darkMode ? 'bg-slate-800 text-emerald-400' : 'bg-gray-100 text-emerald-700'}`}>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {currentUser.name}
            </Badge>
            {/* Admin Link */}
            {currentUser.id === ADMIN_ID && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin')}
                className={`rounded-lg gap-1 ${darkMode ? 'hover:bg-violet-500/20 text-violet-400' : 'hover:bg-violet-100 text-violet-600'}`}
              >
                <Shield className="w-4 h-4" />
                Admin
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDarkMode(!darkMode)}
              className={`rounded-xl ${darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-100 text-gray-600'}`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
              <DialogTrigger asChild>
                <Button className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20 gap-2">
                  <Plus className="w-4 h-4" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'}`}>
                <DialogHeader>
                  <DialogTitle className={textClass}>Add New Expense</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className={`text-sm font-medium ${subtextClass} mb-2 block`}>Category</label>
                    <Select value={newExpense.category} onValueChange={(v) => setNewExpense({ ...newExpense, category: v })}>
                      <SelectTrigger className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'}`}>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className={darkMode ? 'bg-slate-800 border-slate-700' : ''}>
                        {Object.entries(CATEGORIES).map(([cat, info]) => {
                          const Icon = getCategoryIcon(cat);
                          return (
                            <SelectItem key={cat} value={cat}>
                              <div className="flex items-center gap-2">
                                <Icon className="w-4 h-4" style={{ color: info.color }} />
                                {cat}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${subtextClass} mb-2 block`}>Amount (&#8377;)</label>
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                      className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                    />
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${subtextClass} mb-2 block`}>Description</label>
                    <Input
                      placeholder="What was this for?"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                      className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'}`}
                    />
                  </div>
                  <Button onClick={handleAddExpense} className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white">
                    Add Expense
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { logout(); navigate('/login'); }}
              className={`rounded-xl ${darkMode ? 'hover:bg-red-500/20 text-slate-400 hover:text-red-400' : 'hover:bg-red-100 text-gray-600 hover:text-red-600'}`}
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Total Spent Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className={`${cardBg} border-2 overflow-hidden relative`}>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-teal-500/10" />
            <CardContent className="p-8 relative">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <IndianRupee className="w-4 h-4 text-emerald-400" />
                    </div>
                    <span className={`text-sm font-medium ${subtextClass}`}>Total Spent</span>
                  </div>
                  <motion.h2 className={`text-5xl font-bold ${textClass} mt-2`} key={totalSpent} initial={{ scale: 1.1 }} animate={{ scale: 1 }}>
                    &#8377; {totalSpent.toLocaleString()}
                  </motion.h2>
                  <div className="flex items-center gap-4 mt-4">
                    <Badge variant="secondary" className={`${darkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-700'} rounded-lg`}>
                      <ArrowDownRight className="w-3 h-3 mr-1" />
                      Track every rupee
                    </Badge>
                    <span className={`text-sm ${subtextClass}`}>{transactionCount} transactions</span>
                  </div>
                </div>
                <div className={`w-24 h-24 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-gray-100'} flex items-center justify-center`}>
                  <Wallet className="w-12 h-12 text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className={`${cardBg}`}><CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><Receipt className="w-5 h-5 text-blue-400" /></div>
                <div><p className={`text-sm ${subtextClass}`}>Transactions</p><p className={`text-2xl font-bold ${textClass}`}>{transactionCount}</p></div>
              </div>
            </CardContent></Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className={`${cardBg}`}><CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-emerald-400" /></div>
                <div><p className={`text-sm ${subtextClass}`}>Essential</p><p className={`text-2xl font-bold ${textClass}`}>&#8377;{essentialSpend.toLocaleString()}</p></div>
              </div>
            </CardContent></Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${cardBg}`}><CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center"><TrendingDown className="w-5 h-5 text-pink-400" /></div>
                <div><p className={`text-sm ${subtextClass}`}>Non-Essential</p><p className={`text-2xl font-bold ${textClass}`}>&#8377;{nonEssentialSpend.toLocaleString()}</p></div>
              </div>
            </CardContent></Card>
          </motion.div>
        </div>

        {/* Category Breakdown + Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <Card className={`${cardBg}`}>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-400" />
                  <CardTitle className={`text-lg ${textClass}`}>Category Breakdown</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <AnimatePresence>
                  {categoryTotals.map((cat, idx) => {
                    const Icon = getCategoryIcon(cat.category);
                    return (
                      <motion.div key={cat.category} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                        transition={{ delay: idx * 0.05 }} className={`p-4 rounded-xl ${accentBg} space-y-3`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cat.color}20` }}>
                              <Icon className="w-4 h-4" style={{ color: cat.color }} />
                            </div>
                            <span className={`font-medium ${textClass}`}>{cat.category}</span>
                          </div>
                          <div className="text-right">
                            <span className={`font-bold ${textClass}`}>&#8377;{cat.amount.toLocaleString()}</span>
                            <span className={`text-sm ${subtextClass} ml-2`}>{cat.percentage}%</span>
                          </div>
                        </div>
                        <div className="relative h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${cat.color}15` }}>
                          <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ backgroundColor: cat.color }}
                            initial={{ width: 0 }} animate={{ width: `${cat.percentage}%` }} transition={{ duration: 0.8, delay: idx * 0.1 }} />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <Card className={`${cardBg}`}>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <CardTitle className={`text-lg ${textClass}`}>Spending Insights</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {insights.map((insight, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + idx * 0.1 }}
                    className={`p-4 rounded-xl ${accentBg} flex items-start gap-3`}>
                    <div className="mt-0.5">{getInsightIcon(insight.type)}</div>
                    <div>
                      <p className={`font-semibold text-sm ${textClass}`}>{insight.title}</p>
                      <p className={`text-sm ${subtextClass} mt-1`}>{insight.message}</p>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Smart Recommendations */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className={`${cardBg}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-violet-400" />
                <CardTitle className={`text-lg ${textClass}`}>Smart Recommendations</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + idx * 0.1 }}
                    className={`p-4 rounded-xl ${accentBg} flex items-start gap-3 group hover:scale-[1.02] transition-transform`}>
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${textClass}`}>{rec.text}</p>
                      <Badge variant="outline" className={`mt-2 text-xs ${darkMode ? 'border-slate-700 text-slate-400' : 'border-gray-300 text-gray-500'}`}>
                        {rec.impact} Impact
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Savings Potential */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className={`${cardBg} overflow-hidden relative`}>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5" />
            <CardContent className="p-8 relative">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <PiggyBank className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${subtextClass}`}>Savings Potential</p>
                    <motion.p className={`text-3xl font-bold ${textClass}`} key={`${savingsPotential.min}-${savingsPotential.max}`} initial={{ scale: 1.05 }} animate={{ scale: 1 }}>
                      &#8377;{savingsPotential.min.toLocaleString()} &#8211; &#8377;{savingsPotential.max.toLocaleString()}
                    </motion.p>
                    <p className={`text-sm ${subtextClass} mt-1`}>Possible savings per month</p>
                  </div>
                </div>
                <div className={`px-6 py-4 rounded-xl ${accentBg} text-center`}>
                  <p className={`text-sm ${subtextClass}`}>Monthly Impact</p>
                  <p className="text-2xl font-bold text-emerald-400">&#8377;{savingsPotential.monthlyMin.toLocaleString()}+</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card className={`${cardBg}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-blue-400" />
                  <CardTitle className={`text-lg ${textClass}`}>Recent Transactions</CardTitle>
                </div>
                <Badge variant="secondary" className={`${darkMode ? 'bg-slate-800 text-slate-400' : 'bg-gray-100 text-gray-600'} rounded-lg`}>
                  {userExpenses.length} items
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-auto max-h-[400px]">
                <div className="space-y-3">
                  <AnimatePresence>
                    {userExpenses.map((expense, idx) => {
                      const Icon = getCategoryIcon(expense.category);
                      const color = getCategoryColor(expense.category);
                      return (
                        <motion.div key={expense.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ delay: idx * 0.03 }}
                          className={`p-4 rounded-xl ${accentBg} flex items-center justify-between group`}>
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                              <Icon className="w-5 h-5" style={{ color }} />
                            </div>
                            <div>
                              <p className={`font-medium ${textClass}`}>{expense.category}</p>
                              <p className={`text-sm ${subtextClass}`}>{expense.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className={`font-bold ${textClass}`}>&#8377;{expense.amount.toLocaleString()}</p>
                              <p className={`text-xs ${subtextClass}`}>{expense.date}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(expense.id)}
                              className={`opacity-0 group-hover:opacity-100 transition-opacity rounded-lg ${darkMode ? 'hover:bg-red-500/20 hover:text-red-400' : 'hover:bg-red-100 hover:text-red-600'}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <footer className={`text-center py-8 ${subtextClass} text-sm`}>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className={`font-medium ${textClass}`}>Remind Me</span>
          </div>
          <p>Smart expense tracking for smarter savings</p>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  const {
    users, expenses, currentUser, isAdmin, setCurrentUser, logout,
    addUser, deleteUser, deleteExpense,
  } = useUserManager();

  return (
    <Routes>
      <Route path="/login" element={
        <Login
          users={users}
          onSelectUser={setCurrentUser}
          onAddUser={addUser}
          onDeleteUser={deleteUser}
        />
      } />
      <Route path="/admin" element={
        isAdmin ? (
          <AdminPanel
            users={users}
            expenses={expenses}
            onDeleteExpense={deleteExpense}
            onDeleteUser={deleteUser}
            onLogout={() => { logout(); }}
          />
        ) : (
          <Navigate to="/login" />
        )
      } />
      <Route path="/" element={
        currentUser ? (
          <Dashboard />
        ) : (
          <Navigate to="/login" />
        )
      } />
    </Routes>
  );
}
