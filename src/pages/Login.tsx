import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wallet, UserPlus, Shield, LogIn, Users, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { User } from '@/types/expense';
import { ADMIN_ID } from '@/types/expense';

import AnimatedBackground from '@/components/AnimatedBackground';

interface LoginProps {
  users: User[];
  onSelectUser: (user: User) => void;
  onAddUser: (name: string) => User;
  onDeleteUser: (userId: string) => void;
}

export default function Login({ users, onSelectUser, onAddUser, onDeleteUser }: LoginProps) {
  const navigate = useNavigate();
  const [newName, setNewName] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [adminError, setAdminError] = useState('');

  const handleSelectUser = (user: User) => {
    onSelectUser(user);
    navigate('/');
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'admin123') {
      const adminUser: User = { id: ADMIN_ID, name: 'Administrator', createdAt: '' };
      onSelectUser(adminUser);
      setAdminError('');
      setShowAdminDialog(false);
      setAdminPassword('');
      navigate('/admin');
    } else {
      setAdminError('Invalid password');
    }
  };

  const handleAddUser = () => {
    if (!newName.trim()) return;
    const user = onAddUser(newName.trim());
    setNewName('');
    setShowAddDialog(false);
    onSelectUser(user);
    navigate('/');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <AnimatedBackground variant="dark" />
      <div className="w-full max-w-lg relative z-10">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 mx-auto mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Remind Me</h1>
          <p className="text-slate-400 mt-1">Daily Expense Tracker</p>
        </motion.div>

        {/* User Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">Select User</h2>
            </div>
            <Badge variant="secondary" className="bg-slate-800 text-slate-400 rounded-lg">
              {users.length} users
            </Badge>
          </div>

          <div className="space-y-3">
            {users.map((user, idx) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.05 }}
              >
                <Card
                  className="bg-slate-900/80 border-slate-800 hover:border-emerald-500/50 transition-colors cursor-pointer group"
                  onClick={() => handleSelectUser(user)}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                        <span className="text-emerald-400 font-bold text-lg">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-white font-medium">{user.name}</p>
                        <p className="text-slate-500 text-sm">User ID: {user.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <LogIn className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteUser(user.id);
                        }}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 space-y-3"
        >
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full rounded-xl border-slate-700 bg-slate-900/50 text-white hover:bg-slate-800 hover:border-emerald-500/50 gap-2 h-12"
              >
                <UserPlus className="w-4 h-4" />
                Create New User
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-800">
              <DialogHeader>
                <DialogTitle className="text-white">Create New User</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="text-sm font-medium text-slate-400 mb-2 block">Name</label>
                  <Input
                    placeholder="Enter your name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddUser()}
                    className="bg-slate-800 border-slate-700 text-white"
                    autoFocus
                  />
                </div>
                <Button
                  onClick={handleAddUser}
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                >
                  Create & Login
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showAdminDialog} onOpenChange={(open) => { setShowAdminDialog(open); setAdminError(''); }}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full rounded-xl border-slate-700 bg-slate-900/50 text-white hover:bg-slate-800 hover:border-violet-500/50 gap-2 h-12"
              >
                <Shield className="w-4 h-4" />
                Admin Login
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-800">
              <DialogHeader>
                <DialogTitle className="text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-violet-400" />
                  Admin Access
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="text-sm font-medium text-slate-400 mb-2 block">Password</label>
                  <Input
                    type="password"
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
                    className="bg-slate-800 border-slate-700 text-white"
                    autoFocus
                  />
                  {adminError && (
                    <p className="text-red-400 text-sm mt-2">{adminError}</p>
                  )}
                </div>
                <Button
                  onClick={handleAdminLogin}
                  className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white"
                >
                  Login as Admin
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-slate-600 text-xs mt-8"
        >
          Admin password: admin123
        </motion.p>
      </div>
    </div>
  );
}
