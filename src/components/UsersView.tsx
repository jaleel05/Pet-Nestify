import React, { useState } from 'react';
import { User } from '../types';
import { 
  Plus, 
  Search, 
  UserCheck, 
  Mail, 
  Phone, 
  ShoppingBag, 
  X, 
  Edit3, 
  Users, 
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface UsersViewProps {
  users: User[];
  onAddUser: (user: Omit<User, 'id' | 'purchasesCount'>) => void;
  onEditUser: (userId: string, updatedFields: Partial<User>) => void;
  onDeleteUser: (userId: string) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  onAddUser,
  onEditUser,
  onDeleteUser
}) => {
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');

  // Modal control states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Submit functions
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddUser({ name: name.trim(), email: email.trim() || 'guest@nestify.com', phone: phone.trim() || 'Unlisted' });
    
    setName('');
    setEmail('');
    setPhone('');
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    onEditUser(editingUser.id, {
      name: editingUser.name,
      email: editingUser.email,
      phone: editingUser.phone
    });

    setEditingUser(null);
  };

  // Filter
  const filteredUsers = users.filter(user => {
    return user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
           user.phone.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6" id="users_view">
      {/* Header section with Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            👨‍👩‍👧 Adopters & Customers
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Monitor communication details and transaction logs for shelter customers.
          </p>
        </div>
        <button 
          id="add_user_btn"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 font-medium text-xs sm:text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New User
        </button>
      </div>

      {/* Modern Filter Bars */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search users by name, email, or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 dark:focus:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-9 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          />
        </div>
      </div>

      <div className="text-xs text-slate-400 px-1">
        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredUsers.length}</span> adopter accounts
      </div>

      {/* Users dynamic display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <HoverScale key={user.id} className="h-full">
            <div className="bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all h-full flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-sm border border-indigo-500/20 shadow-xs uppercase">
                    {user.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-500 flex items-center gap-1.5 mt-0.5">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                      Verified Adopter
                    </p>
                  </div>
                </div>

                <div className="space-y-2 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-650 dark:text-slate-300">
                    <Mail className="w-4 h-4 text-slate-400 flex-none" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-650 dark:text-slate-300">
                    <Phone className="w-4 h-4 text-slate-400 flex-none" />
                    <span>{user.phone}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <ShoppingBag className="w-4 h-4 text-emerald-500" />
                  Adopted: <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded-md">{user.purchasesCount} pets</span>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setEditingUser(user)}
                    className="p-2 text-indigo-500 hover:text-indigo-400 hover:bg-slate-500/5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/5 shadow-xs cursor-pointer"
                    title="Edit User Info"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => onDeleteUser(user.id)}
                    className="p-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/5 shadow-xs cursor-pointer"
                    title="Delete Account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </HoverScale>
        ))}

        {filteredUsers.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white dark:bg-slate-950/20 border border-slate-250 dark:border-slate-805 rounded-xl">
            <Users className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
            <p className="mt-2.5 font-semibold text-slate-700 dark:text-slate-300">No adopter accounts located</p>
            <p className="text-xs text-slate-400 mt-1">Try modifying your text query parameters.</p>
          </div>
        )}
      </div>

      {/* Modal: Add Adopter Profile */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-5 shadow-2xl relative">
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                Register New Customer
              </h2>
              <p className="text-xs text-slate-500">Enable accurate records for adopt-ready animal handovers.</p>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Display Name / Title *</label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Sarah Fatima"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Adopter Email Address</label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Phone Number Contact</label>
                <input 
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 0316xxxxxxxx"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Adopter Profile */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-5 shadow-2xl relative">
            <button 
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                Modify Profile Info
              </h2>
              <p className="text-xs text-slate-500">Edit contact listings for the active shelter adopter.</p>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Customer Name *</label>
                <input 
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Email Address</label>
                <input 
                  type="email"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Phone Number Contact</label>
                <input 
                  type="text"
                  value={editingUser.phone}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Discard Changes
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Save Modifies
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
