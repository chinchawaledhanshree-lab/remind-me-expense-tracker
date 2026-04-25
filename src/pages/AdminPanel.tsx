import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Users, IndianRupee, Trash2, ArrowLeft,
  BarChart3, PieChart, TrendingUp, Receipt,
  Sparkles, UtensilsCrossed, Car, ShoppingBag,
  Gamepad2, Heart, GraduationCap, MoreHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CATEGORIES } from '@/types/expense';
import type { Expense, User } from '@/types/expense';
import { toast } from 'sonner';
import AnimatedBackground from '@/components/AnimatedBackground';

interface AdminPanelProps {
  users: User[];
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
  onDeleteUser: (id: string) => void;
  onLogout: () => void;
}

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

export default function AdminPanel({ users, expenses, onDeleteExpense, onDeleteUser, onLogout }: AdminPanelProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUser, setSelectedUser] = useState<string>('all');

  const filteredExpenses = useMemo(() => {
    if (selectedUser === 'all') return expenses;
    return expenses.filter(e => e.userId === selectedUser);
  }, [expenses, selectedUser]);

  const totalSpent = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  const totalTransactions = expenses.length;
  const avgPerUser = users.length > 0 ? totalSpent / users.length : 0;

  const userStats = useMemo(() => {
    return users.map(user => {
      const userExpenses = expenses.filter(e => e.userId === user.id);
      const spent = userExpenses.reduce((sum, e) => sum + e.amount, 0);
      const essential = userExpenses.filter(e => e.isEssential).reduce((sum, e) => sum + e.amount, 0);
      const nonEssential = spent - essential;
      return { user, expenses: userExpenses, spent, essential, nonEssential, count: userExpenses.length };
    }).sort((a, b) => b.spent - a.spent);
  }, [users, expenses]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    filteredExpenses.forEach(e => map.set(e.category, (map.get(e.category) || 0) + e.amount));
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((sum, [, amt]) => sum + amt, 0);
    return sorted.map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      color: CATEGORIES[category]?.color || '#6B7280',
    }));
  }, [filteredExpenses]);

  const handleDeleteExpense = (id: string) => {
    onDeleteExpense(id);
    toast.success('Expense deleted');
  };

  const handleDeleteUser = (userId: string) => {
    onDeleteUser(userId);
    toast.success('User deleted');
    if (selectedUser === userId) setSelectedUser('all');
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground variant="admin" />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="rounded-xl hover:bg-slate-800 text-slate-400"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Admin Panel</h1>
                <p className="text-xs text-slate-400">Expense Tracker Admin</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={onLogout}
            className="rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-400"
          >
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Overview Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <Card className="bg-slate-900/80 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Total Users</p>
                  <p className="text-2xl font-bold text-white">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Total Spent</p>
                  <p className="text-2xl font-bold text-white">&#8377;{totalSpent.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Transactions</p>
                  <p className="text-2xl font-bold text-white">{totalTransactions}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/80 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Avg/User</p>
                  <p className="text-2xl font-bold text-white">&#8377;{Math.round(avgPerUser).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-900 border border-slate-800 rounded-xl p-1">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400">
              <PieChart className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="expenses" className="rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400">
              <Receipt className="w-4 h-4 mr-2" />
              All Expenses
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Breakdown */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="bg-slate-900/80 border-slate-800">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-emerald-400" />
                      <CardTitle className="text-lg text-white">Category Breakdown</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {categoryBreakdown.map((cat, idx) => {
                      const Icon = getCategoryIcon(cat.category);
                      return (
                        <motion.div
                          key={cat.category}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-4 rounded-xl bg-slate-800/50 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cat.color}20` }}>
                                <Icon className="w-4 h-4" style={{ color: cat.color }} />
                              </div>
                              <span className="font-medium text-white">{cat.category}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-white">&#8377;{cat.amount.toLocaleString()}</span>
                              <span className="text-sm text-slate-400 ml-2">{cat.percentage}%</span>
                            </div>
                          </div>
                          <div className="relative h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${cat.color}15` }}>
                            <motion.div
                              className="absolute inset-y-0 left-0 rounded-full"
                              style={{ backgroundColor: cat.color }}
                              initial={{ width: 0 }}
                              animate={{ width: `${cat.percentage}%` }}
                              transition={{ duration: 0.8, delay: idx * 0.1 }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>

              {/* User Leaderboard */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="bg-slate-900/80 border-slate-800">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <CardTitle className="text-lg text-white">User Leaderboard</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {userStats.map((stat, idx) => (
                      <motion.div
                        key={stat.user.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-4 rounded-xl bg-slate-800/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                              <span className="text-violet-400 font-bold">#{idx + 1}</span>
                            </div>
                            <span className="font-medium text-white">{stat.user.name}</span>
                          </div>
                          <span className="font-bold text-white">&#8377;{stat.spent.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-400">
                          <span>{stat.count} transactions</span>
                          <span className="text-emerald-400">&#8377;{stat.essential.toLocaleString()} essential</span>
                          <span className="text-pink-400">&#8377;{stat.nonEssential.toLocaleString()} non-essential</span>
                        </div>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-6">
            <Card className="bg-slate-900/80 border-slate-800">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-violet-400" />
                    <CardTitle className="text-lg text-white">All Users</CardTitle>
                  </div>
                  <Badge variant="secondary" className="bg-slate-800 text-slate-400 rounded-lg">
                    {users.length} users
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-auto max-h-[600px]">
                  <div className="space-y-3">
                    <AnimatePresence>
                      {userStats.map((stat) => (
                        <motion.div
                          key={stat.user.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="p-4 rounded-xl bg-slate-800/50 flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                              <span className="text-emerald-400 font-bold">
                                {stat.user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-white font-medium">{stat.user.name}</p>
                              <div className="flex items-center gap-3 text-sm text-slate-400">
                                <span>ID: {stat.user.id}</span>
                                <span>&#8377;{stat.spent.toLocaleString()} total</span>
                                <span>{stat.count} transactions</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right mr-4">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="text-emerald-400">&#8377;{stat.essential.toLocaleString()}</span>
                                <span className="text-slate-600">|</span>
                                <span className="text-pink-400">&#8377;{stat.nonEssential.toLocaleString()}</span>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteUser(stat.user.id)}
                              className="rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Expenses Tab */}
          <TabsContent value="expenses" className="mt-6 space-y-4">
            {/* User Filter */}
            <div className="flex items-center gap-3 flex-wrap">
              <Badge
                variant={selectedUser === 'all' ? 'default' : 'secondary'}
                className={`cursor-pointer rounded-lg ${selectedUser === 'all' ? 'bg-violet-500' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                onClick={() => setSelectedUser('all')}
              >
                All Users
              </Badge>
              {users.map(user => (
                <Badge
                  key={user.id}
                  variant={selectedUser === user.id ? 'default' : 'secondary'}
                  className={`cursor-pointer rounded-lg ${selectedUser === user.id ? 'bg-violet-500' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  onClick={() => setSelectedUser(user.id)}
                >
                  {user.name}
                </Badge>
              ))}
            </div>

            <Card className="bg-slate-900/80 border-slate-800">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-blue-400" />
                    <CardTitle className="text-lg text-white">All Transactions</CardTitle>
                  </div>
                  <Badge variant="secondary" className="bg-slate-800 text-slate-400 rounded-lg">
                    {filteredExpenses.length} items
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-auto max-h-[600px]">
                  <div className="space-y-3">
                    <AnimatePresence>
                      {filteredExpenses.map((expense, idx) => {
                        const Icon = getCategoryIcon(expense.category);
                        const color = getCategoryColor(expense.category);
                        const user = users.find(u => u.id === expense.userId);
                        return (
                          <motion.div
                            key={expense.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ delay: idx * 0.02 }}
                            className="p-4 rounded-xl bg-slate-800/50 flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                                <Icon className="w-5 h-5" style={{ color }} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-white">{expense.category}</p>
                                  <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">
                                    {user?.name || 'Unknown'}
                                  </Badge>
                                </div>
                                <p className="text-sm text-slate-400">{expense.description}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <p className="font-bold text-white">&#8377;{expense.amount.toLocaleString()}</p>
                                <p className="text-xs text-slate-400">{expense.date}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteExpense(expense.id)}
                                className="rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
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
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
