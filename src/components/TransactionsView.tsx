import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Coins, 
  ShoppingBag, 
  Pill, 
  Calendar, 
  Search, 
  PlusCircle, 
  Filter, 
  Download, 
  Heart,
  Sparkles,
  ArrowUpRight,
  ChevronDown,
  X,
  CreditCard
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { Transaction, InventoryItem, Medicine, User } from '../types';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface TransactionsViewProps {
  transactions: Transaction[];
  inventory: InventoryItem[];
  medicines: Medicine[];
  users: User[];
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  inventory,
  medicines,
  users,
  onAddTransaction
}) => {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Adoption' | 'Food' | 'Medicine'>('All');
  const [timeRange, setTimeRange] = useState<'7days' | '30days'>('7days');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New manual sale state
  const [saleType, setSaleType] = useState<'Food' | 'Medicine'>('Food');
  const [selectedItemId, setSelectedItemId] = useState('');
  const [saleQuantity, setSaleQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [associatedUserId, setAssociatedUserId] = useState('');

  // Selected item reference
  const selectedItem = useMemo(() => {
    if (saleType === 'Food') {
      return inventory.find(i => i.id === selectedItemId);
    } else {
      return medicines.find(m => m.id === selectedItemId);
    }
  }, [saleType, selectedItemId, inventory, medicines]);

  // Reset selected item on type switch
  React.useEffect(() => {
    if (saleType === 'Food' && inventory.length > 0) {
      setSelectedItemId(inventory[0].id);
    } else if (saleType === 'Medicine' && medicines.length > 0) {
      setSelectedItemId(medicines[0].id);
    } else {
      setSelectedItemId('');
    }
    setSaleQuantity(1);
  }, [saleType, inventory, medicines]);

  // Financial Stats
  const stats = useMemo(() => {
    let total = 0;
    let adoptionValue = 0;
    let foodValue = 0;
    let medicineValue = 0;

    let adoptionCount = 0;
    let foodCount = 0;
    let medicineCount = 0;

    transactions.forEach(t => {
      total += t.totalPrice;
      if (t.type === 'Adoption') {
        adoptionValue += t.totalPrice;
        adoptionCount += t.quantity;
      } else if (t.type === 'Food') {
        foodValue += t.totalPrice;
        foodCount += t.quantity;
      } else if (t.type === 'Medicine') {
        medicineValue += t.totalPrice;
        medicineCount += t.quantity;
      }
    });

    return {
      total,
      adoptionValue,
      foodValue,
      medicineValue,
      adoptionCount,
      foodCount,
      medicineCount,
      avgTicket: transactions.length > 0 ? Math.round(total / transactions.length) : 0
    };
  }, [transactions]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = 
        t.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.buyerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      return matchesSearch && matchesType;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, searchTerm, typeFilter]);

  // Prepare chart data (group by date)
  const chartData = useMemo(() => {
    const daysToGenerate = timeRange === '7days' ? 7 : 30;
    const dataMap: { [key: string]: { date: string; Adoption: number; Food: number; Medicine: number; Total: number } } = {};
    
    // Initialize days
    for (let i = daysToGenerate - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      // Format simple label: "Jun 11"
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dataMap[dateStr] = {
        date: label,
        Adoption: 0,
        Food: 0,
        Medicine: 0,
        Total: 0
      };
    }

    // Accumulate actual transaction data
    transactions.forEach(t => {
      if (dataMap[t.date]) {
        dataMap[t.date][t.type] += t.totalPrice;
        dataMap[t.date].Total += t.totalPrice;
      }
    });

    return Object.keys(dataMap).map(k => dataMap[k]);
  }, [transactions, timeRange]);

  // Export utility for audit completeness
  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Type', 'Item Name', 'Qty', 'Unit Price', 'Total (Rs.)', 'Customer', 'Date'];
    const rows = filteredTransactions.map(t => [
      t.id,
      t.type,
      `"${t.itemName}"`,
      t.quantity,
      t.pricePerUnit,
      t.totalPrice,
      `"${t.buyerName || 'Walk-in'}"`,
      t.date
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PetNestify_Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || !selectedItem) return;

    if (saleQuantity > selectedItem.quantity) {
      alert(`Insufficient stock! Only ${selectedItem.quantity} units are available.`);
      return;
    }

    // Resolve buyer info (associated user profile optional)
    let finalBuyerName = buyerName || 'Walk-in Customer';
    if (associatedUserId) {
      const u = users.find(usr => usr.id === associatedUserId);
      if (u) finalBuyerName = u.name;
    }

    onAddTransaction({
      type: saleType,
      itemId: selectedItemId,
      itemName: selectedItem.name,
      quantity: saleQuantity,
      pricePerUnit: selectedItem.price,
      totalPrice: selectedItem.price * saleQuantity,
      buyerId: associatedUserId || undefined,
      buyerName: finalBuyerName,
      date: new Date().toISOString().split('T')[0]
    });

    // Reset details
    setIsAddOpen(false);
    setBuyerName('');
    setAssociatedUserId('');
    setSaleQuantity(1);
  };

  return (
    <div className="space-y-8" id="transactions_view_root">
      
      {/* Header and Quick Buttons */}
      <FadeInUp delay={0.05} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 dark:text-white tracking-tight">
            📈 Revenue & Sales Hub
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Analyze veterinary therapeutics, pet adoptions, and nutritional feed transaction trails.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 active:scale-95 duration-200 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-indigo-500" />
            Export Ledger
          </button>
          
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 px-4.5 py-2.5 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/15 duration-200 hover:-translate-y-0.5 cursor-pointer active:scale-95"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Log Custom Checkout
          </button>
        </div>
      </FadeInUp>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { 
            title: 'Gross Revenue', 
            val: `Rs. ${stats.total.toLocaleString()}`, 
            desc: `Across ${transactions.length} receipts`, 
            icon: <Coins className="w-5 h-5 text-indigo-500" />,
            badge: 'Active Hub',
            bg: 'bg-indigo-500/5 border-indigo-500/10'
          },
          { 
            title: 'Adoptions (Pet)', 
            val: `Rs. ${stats.adoptionValue.toLocaleString()}`, 
            desc: `${stats.adoptionCount} pets matches`, 
            icon: <Heart className="w-5 h-5 text-emerald-500" />,
            badge: `${stats.adoptionCount} Homed`,
            bg: 'bg-emerald-500/5 border-emerald-500/10'
          },
          { 
            title: 'Feed Inventory Sales', 
            val: `Rs. ${stats.foodValue.toLocaleString()}`, 
            desc: `${stats.foodCount} packages transacted`, 
            icon: <ShoppingBag className="w-5 h-5 text-amber-500" />,
            badge: 'Logistics',
            bg: 'bg-amber-500/5 border-amber-500/10'
          },
          { 
            title: 'Medical Sales', 
            val: `Rs. ${stats.medicineValue.toLocaleString()}`, 
            desc: `${stats.medicineCount} vials dispensed`, 
            icon: <Pill className="w-5 h-5 text-rose-500" />,
            badge: 'Therapeutics',
            bg: 'bg-rose-500/5 border-rose-500/10'
          }
        ].map((item, idx) => (
          <FadeInUp key={item.title} delay={0.1 + idx * 0.05}>
            <div className={`p-6 rounded-2xl border bg-white dark:bg-slate-950/40 shadow-xs relative overflow-hidden group hover:shadow-md duration-300 ${item.bg}`}>
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl group-hover:scale-105 duration-200">
                  {item.icon}
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-850 text-slate-500">
                  {item.badge}
                </span>
              </div>
              <div className="mt-4 space-y-1">
                <span className="text-[11px] font-bold tracking-widest text-slate-400 group-hover:text-slate-500 uppercase">{item.title}</span>
                <p className="text-2xl font-black text-slate-850 dark:text-white font-display mt-1">{item.val}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium pl-0.5">{item.desc}</p>
              </div>
              <div className="absolute right-0 bottom-0 w-32 h-32 rounded-full bg-slate-100/10 dark:bg-slate-800/5 blur-2xl group-hover:scale-125 duration-500 pointer-events-none" />
            </div>
          </FadeInUp>
        ))}
      </div>

      {/* Chart Window Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Chart Area */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-900/60 shadow-xs rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500">Analytics Graph</span>
              <h2 className="text-base font-bold text-slate-850 dark:text-white">Revenue Generation Trend</h2>
            </div>
            
            <div className="flex gap-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-1 rounded-xl">
              <button
                onClick={() => setTimeRange('7days')}
                className={`px-3 py-1 text-[11px] font-bold rounded-lg cursor-pointer ${timeRange === '7days' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeRange('30days')}
                className={`px-3 py-1 text-[11px] font-bold rounded-lg cursor-pointer ${timeRange === '30days' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
              >
                30 Days
              </button>
            </div>
          </div>

          {/* Interactive Recharts area */}
          <div className="h-72 w-full pr-1 shrink-0 font-sans text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAdoption" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMedicine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888888" strokeOpacity={0.12} />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#888888" 
                  tickMargin={8}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#888888"
                  tickFormatter={(val) => `Rs.${val >= 1000 ? (val / 1000) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                    borderColor: 'rgba(99, 102, 241, 0.2)',
                    borderRadius: '12px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => [`Rs. ${value.toLocaleString()}`, '']}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                <Area type="monotone" dataKey="Adoption" name="Adoptions" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdoption)" />
                <Area type="monotone" dataKey="Food" name="Feed Sales" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFood)" />
                <Area type="monotone" dataKey="Medicine" name="Medicines" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMedicine)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown by Category & Volume */}
        <div className="bg-white dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-900/60 shadow-xs rounded-3xl p-6 flex flex-col justify-between">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500">Distribution Profile</span>
            <h2 className="text-base font-bold text-slate-850 dark:text-white">Transaction Category Mix</h2>
          </div>

          {/* Simple distribution volume metrics */}
          <div className="space-y-5 pt-3">
            {[
              { 
                label: 'Pet Adoptions', 
                pct: stats.total > 0 ? Math.round((stats.adoptionValue / stats.total) * 100) : 0, 
                val: `Rs. ${stats.adoptionValue.toLocaleString()}`, 
                color: 'bg-emerald-500' 
              },
              { 
                label: 'Gourmet Feed', 
                pct: stats.total > 0 ? Math.round((stats.foodValue / stats.total) * 100) : 0, 
                val: `Rs. ${stats.foodValue.toLocaleString()}`, 
                color: 'bg-amber-500' 
              },
              { 
                label: 'Medical Dispensors', 
                pct: stats.total > 0 ? Math.round((stats.medicineValue / stats.total) * 100) : 0, 
                val: `Rs. ${stats.medicineValue.toLocaleString()}`, 
                color: 'bg-rose-500' 
              }
            ].map(item => (
              <div key={item.label} className="space-y-2">
                <div className="flex justify-between items-end text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-350">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-normal">{item.pct}%</span>
                    <span className="font-bold text-slate-900 dark:text-white">{item.val}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${item.color} duration-500`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 mt-5 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-850 flex justify-between items-center text-xs">
            <span className="text-slate-500 font-semibold">Average Transaction Size:</span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">Rs. {stats.avgTicket.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Transaction Records Table */}
      <div className="bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-900/80 rounded-3xl overflow-hidden shadow-xs">
        
        {/* Filter Bar */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-850/80 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by transaction ID, item name, or buyer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 focus:dark:bg-slate-850/70 border border-slate-200 dark:border-slate-800 rounded-xl py-2 pl-9.5 pr-4 text-xs text-slate-850 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Adoption', 'Food', 'Medicine'] as const).map(type => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${typeFilter === type ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-900 text-slate-550 border-slate-200/50 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 text-slate-705'}`}
              >
                {type === 'All' ? 'All Channels' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left" id="transactions_log_table_data">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <th className="py-4.5 px-6">ID & Date</th>
                <th className="py-4.5 px-6">Channel</th>
                <th className="py-4.5 px-6">Transacted Item</th>
                <th className="py-4.5 px-6">Purchaser/Adopter Client</th>
                <th className="py-4.5 px-6 text-right">Units</th>
                <th className="py-4.5 px-6 text-right">Total Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 font-semibold italic">
                     No transactions tracked under current query filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => {
                  let badgeStyle = '';
                  if (t.type === 'Adoption') badgeStyle = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
                  else if (t.type === 'Food') badgeStyle = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
                  else if (t.type === 'Medicine') badgeStyle = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/20 transition-all duration-200">
                      <td className="py-4 px-6 space-y-0.5">
                        <span className="font-mono text-[10px] uppercase font-bold text-slate-400">#{t.id}</span>
                        <div className="text-slate-500 font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
                          {t.date}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase ${badgeStyle}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{t.itemName}</p>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {t.itemId}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{t.buyerName || 'Walk-in Customer'}</span>
                      </td>
                      <td className="py-4 px-6 text-right font-semibold font-mono text-slate-500 dark:text-slate-400">
                        {t.quantity}
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-slate-800 dark:text-white font-mono">
                        Rs. {t.totalPrice.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Manual Transaction Sale */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-6 shadow-2xl relative animate-fadeInUp">
            
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-lg font-display font-medium text-slate-900 dark:text-white flex items-center gap-2">
                💰 Record Custom Sale & Checkout
              </h2>
              <p className="text-xs text-slate-500">
                Log purchases of food inventories or medicines and automatically update physical stock.
              </p>
            </div>

            <form onSubmit={handleCreateSale} className="space-y-4">
                       {/* Type selector */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900 p-1 border border-slate-200/50 dark:border-slate-800 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setSaleType('Food')}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${saleType === 'Food' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500'}`}
                >
                  🌾 Gourmet Feed Sale
                </button>
                <button
                  type="button"
                  onClick={() => setSaleType('Medicine')}
                  className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${saleType === 'Medicine' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500'}`}
                >
                  💊 Medical Supply
                </button>
              </div>

              {/* Item selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Item to Sell *</label>
                <select
                  required
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                >
                  <option value="" disabled>-- Select a supply item --</option>
                  {saleType === 'Food' 
                    ? inventory.map(item => (
                        <option key={item.id} value={item.id} disabled={item.quantity <= 0}>
                          {item.name} (Stock: {item.quantity} | Rs. {item.price})
                        </option>
                      ))
                    : medicines.map(med => (
                        <option key={med.id} value={med.id} disabled={med.quantity <= 0}>
                          {med.name} (Stock: {med.quantity} | Rs. {med.price})
                        </option>
                      ))
                  }
                </select>
              </div>

              {/* Input quantity & unit price specs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Checkout Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={saleQuantity}
                    onChange={(e) => setSaleQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-hidden font-bold"
                  />
                </div>

                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex flex-col justify-center text-xs">
                  <span className="text-slate-400 text-[10px] font-bold uppercase pl-0.5">Estimated Bill:</span>
                  <div className="text-sm font-black text-indigo-600 dark:text-indigo-400 pl-0.5 mt-1 font-mono">
                    Rs. {selectedItem ? (selectedItem.price * saleQuantity).toLocaleString() : '0'}
                  </div>
                </div>
              </div>

              {/* Client links */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Link to Registered Adopter (Optional)</label>
                <select
                  value={associatedUserId}
                  onChange={(e) => {
                    setAssociatedUserId(e.target.value);
                    if (e.target.value) {
                      const found = users.find(u => u.id === e.target.value);
                      if (found) setBuyerName(found.name);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                >
                  <option value="">-- Generic / Walk-in Customer --</option>
                  {users.map(usr => (
                    <option key={usr.id} value={usr.id}>
                      {usr.name} ({usr.phone})
                    </option>
                  ))}
                </select>
              </div>

              {!associatedUserId && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Walk-in Customer Name</label>
                  <input
                    type="text"
                    placeholder="Enter purchaser display name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  />
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  disabled={!selectedItemId || (selectedItem && saleQuantity > selectedItem.quantity)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer ${(!selectedItemId || (selectedItem && saleQuantity > selectedItem.quantity)) ? 'bg-slate-400 cursor-not-allowed opacity-50' : 'bg-indigo-600 hover:bg-indigo-500'}`}
                >
                  Log Transaction
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
