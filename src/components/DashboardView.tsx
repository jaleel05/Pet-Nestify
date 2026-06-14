import React from 'react';
import { Animal, User, InventoryItem, Doctor, Medicine, ActiveTab } from '../types';
import { 
  Compass, 
  Users, 
  Heart, 
  BriefcaseMedical, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  ShoppingBag,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface DashboardViewProps {
  animals: Animal[];
  users: User[];
  inventory: InventoryItem[];
  doctors: Doctor[];
  medicines: Medicine[];
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  animals,
  users,
  inventory,
  doctors,
  medicines,
  onNavigate
}) => {
  // Calculations
  const totalAnimals = animals.length;
  const availableAnimals = animals.filter(a => a.status === 'Available').length;
  const totalUsers = users.length;
  const totalDoctors = doctors.length;

  const categoryCounts = {
    Dogs: animals.filter(a => a.type === 'Dogs').length,
    Cats: animals.filter(a => a.type === 'Cats').length,
    Birds: animals.filter(a => a.type === 'Birds').length,
    Fish: animals.filter(a => a.type === 'Fish').length,
    Mice: animals.filter(a => a.type === 'Mice').length,
    Pigeons: animals.filter(a => a.type === 'Pigeons').length,
    Parrots: animals.filter(a => a.type === 'Parrots').length,
  };

  const lowStockItems = inventory.filter(item => item.quantity <= 10);
  const totalInventoryAlerts = lowStockItems.length;

  return (
    <div className="space-y-8" id="dashboard_view">
      {/* Welcome Banner */}
      <FadeInUp delay={0.05}>
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-850 bg-linear-to-b from-white to-slate-50/50 dark:from-slate-900/60 dark:to-slate-950 p-8 sm:p-10 shadow-sm shadow-slate-100 dark:shadow-none">
          {/* Subtle decorative circles */}
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-400/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              Next-Gen Pet Care Platform
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-medium text-slate-900 dark:text-white tracking-tight leading-none font-display">
              Welcome back to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 dark:from-indigo-300 dark:via-sky-300 dark:to-emerald-300 font-extrabold">Pet Nestify</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
              Empower your pet shelter operations with our sleek, high-fidelity hub. Monitor veterinary schedules, track gourmet pet feed inventories, administer therapeutics, and log user adoption transactions seamlessly.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button 
                id="quick_add_animal_trigger"
                onClick={() => onNavigate('animals')}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-2xl shadow-lg shadow-indigo-600/15 active:scale-95 cursor-pointer hover:-translate-y-0.5"
              >
                Manage Animal Shelter
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => onNavigate('doctors')}
                className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-2xl active:scale-95 cursor-pointer"
              >
                Consult Veterinarians
              </button>
            </div>
          </div>
        </div>
      </FadeInUp>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            id: 'stat_total_animals',
            title: 'Total Animals',
            value: totalAnimals,
            desc: 'Animals registered',
            color: 'from-indigo-500 via-sky-500 to-indigo-600',
            icon: <Compass className="w-5 h-5" />,
            badge: `${availableAnimals} Active`,
            tab: 'animals' as ActiveTab
          },
          {
            id: 'stat_available_animals',
            title: 'Available Pets',
            value: availableAnimals,
            desc: 'Awaiting adoption',
            color: 'from-emerald-500 via-teal-500 to-emerald-600',
            icon: <Heart className="w-5 h-5" />,
            badge: `${animals.filter(a => a.isFancy).length} Fancy Edition`,
            tab: 'animals' as ActiveTab
          },
          {
            id: 'stat_total_users',
            title: 'Customers & Adopters',
            value: totalUsers,
            desc: 'Registered profiles',
            color: 'from-pink-500 via-purple-500 to-rose-600',
            icon: <Users className="w-5 h-5" />,
            badge: `${users.filter(u => u.purchasesCount > 0).length} Transacted`,
            tab: 'users' as ActiveTab
          },
          {
            id: 'stat_total_doctors',
            title: 'Total Vets',
            value: totalDoctors,
            desc: 'On-staff practitioners',
            color: 'from-sky-500 via-blue-500 to-indigo-600',
            icon: <BriefcaseMedical className="w-5 h-5" />,
            badge: `${doctors.filter(d => d.isAvailable).length} Available Today`,
            tab: 'doctors' as ActiveTab
          }
        ].map((stat, idx) => (
          <HoverScale key={stat.id} className="h-full">
            <div 
              id={stat.id}
              onClick={() => onNavigate(stat.tab)}
              className="h-full relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 p-6 shadow-xs cursor-pointer flex flex-col justify-between group hover:border-indigo-500/40 dark:hover:border-indigo-500/30 hover:shadow-xl hover:shadow-slate-100 dark:hover:shadow-none transition-all duration-300"
            >
              {/* Highlight gradient spot */}
              <div className={`absolute -right-8 -bottom-8 w-24 h-24 rounded-full bg-gradient-to-tr ${stat.color} blur-2xl opacity-15 dark:opacity-10 group-hover:scale-125 duration-500`} />

              <div className="flex items-start justify-between relative z-10">
                <div className="p-3 bg-linear-to-b from-indigo-500/10 to-indigo-550/5 text-indigo-600 dark:text-indigo-400 border border-indigo-500/10 dark:border-indigo-500/20 rounded-2xl group-hover:scale-110 duration-200">
                  {stat.icon}
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-150/70 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/40">
                  {stat.badge}
                </span>
              </div>
              <div className="mt-5 space-y-1 relative z-10">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold tracking-wider uppercase">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4.5xl font-display font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 duration-200">{stat.value}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{stat.desc}</p>
              </div>
            </div>
          </HoverScale>
        ))}
      </div>

      {/* Categories Panel */}
      <FadeInUp delay={0.15}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-medium dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-indigo-400" />
              Shelter Categories
            </h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {[
              { label: 'Dogs', key: 'Dogs', icon: '🐶', theme: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
              { label: 'Cats', key: 'Cats', icon: '🐱', theme: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
              { label: 'Birds', key: 'Birds', icon: '🐦', theme: 'bg-sky-500/10 text-sky-500 border-sky-500/20' },
              { label: 'Fish', key: 'Fish', icon: '🐠', theme: 'bg-cyan-500/10 text-cyan-500 border-cyan-400/20' },
              { label: 'Mice', key: 'Mice', icon: '🐹', theme: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
              { label: 'Pigeons', key: 'Pigeons', icon: '🕊️', theme: 'bg-fuchsia-500/10 text-fuchsia-500 border-fuchsia-400/20' },
              { label: 'Parrots', key: 'Parrots', icon: '🦜', theme: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
            ].map((cat) => (
              <div 
                key={cat.key}
                onClick={() => onNavigate('animals')}
                className={`group rounded-2xl p-5 border text-center cursor-pointer transition-all hover:shadow-xl dark:bg-slate-900/65 ${cat.theme}`}
              >
                <div className="text-3xl mb-2 transition-transform group-hover:scale-125 duration-300">
                  {cat.icon}
                </div>
                <p className="font-semibold text-xs text-slate-800 dark:text-slate-250 tracking-wide">{cat.label}</p>
                <p className="text-xl font-bold mt-1 dark:text-white">
                  {categoryCounts[cat.key as keyof typeof categoryCounts] || 0}
                </p>
              </div>
            ))}
          </div>
        </div>
      </FadeInUp>

      {/* Joint Lower panel (Inventory alerts + Latest Additions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Status panel */}
        <FadeInUp delay={0.25}>
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-6 space-y-4 shadow-xs h-full">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <div>
                <h3 className="font-display font-medium text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Inventory Alerts
                </h3>
                <p className="text-xs text-slate-500 mt-1">Gourmet pet feed and nutrition low-stock metrics</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${totalInventoryAlerts > 0 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'}`}>
                {totalInventoryAlerts} Low Stock Warnings
              </span>
            </div>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {lowStockItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <p className="font-medium text-sm text-slate-700 dark:text-slate-300">All supplies stable</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">All pet foods and goods exceed secure restock limits.</p>
                </div>
              ) : (
                lowStockItems.map((item) => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">{item.name}</p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] uppercase font-bold py-0.5 px-2 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                          {item.type}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          For: {item.forAnimalTypes.join(', ')}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 flex items-center justify-end gap-1">
                        ⚠️Only {item.quantity} units
                      </p>
                      <button 
                        onClick={() => onNavigate('inventory')}
                        className="text-[11px] font-medium text-indigo-500 hover:text-indigo-400 hover:underline mt-1 cursor-pointer"
                      >
                        Adjust Stock
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {totalInventoryAlerts > 0 && (
              <button 
                onClick={() => onNavigate('inventory')}
                className="w-full py-2.5 text-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850/80 text-xs font-semibold text-indigo-500 rounded-xl cursor-pointer"
              >
                View Full Inventory Ledger
              </button>
            )}
          </div>
        </FadeInUp>

        {/* Latest Admissions list */}
        <FadeInUp delay={0.3}>
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-6 space-y-4 shadow-xs h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-4">
                <div>
                  <h3 className="font-display font-medium text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                    Latest Admissions
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Recently logged animals on-site</p>
                </div>
                <button 
                  onClick={() => onNavigate('animals')}
                  className="text-xs font-semibold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                >
                  View All
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                {animals.slice(0, 3).map((pet) => (
                  <div key={pet.id} className="flex items-center gap-3.5">
                    <img 
                      src={pet.imageUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1"} 
                      alt={pet.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{pet.name}</p>
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${pet.status === 'Available' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-slate-500/10 text-slate-500'}`}>
                          {pet.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">{pet.breed} • {pet.age} old</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-950 dark:text-slate-100">Rs. {pet.price.toLocaleString()}</p>
                      <p className="text-[10px] text-slate-400">{pet.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
              <span>Primary focus: Desktop workstation responsive</span>
              <span className="font-mono text-[10px]">v1.1.2 Premium</span>
            </div>
          </div>
        </FadeInUp>
      </div>
    </div>
  );
};
