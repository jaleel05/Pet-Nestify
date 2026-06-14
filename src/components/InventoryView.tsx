import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { 
  Plus, 
  Search, 
  Package, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  Trash2, 
  Tag, 
  ShoppingBag,
  PlusCircle,
  TrendingDown
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface InventoryViewProps {
  items: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
  onSellItem: (itemId: string, qtyNeeded?: number) => void;
  onDeleteItem: (itemId: string) => void;
  onRestockItem: (itemId: string, amount: number) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  items,
  onAddItem,
  onSellItem,
  onDeleteItem,
  onRestockItem
}) => {
  // Query filters
  const [searchTerm, setSearchTerm] = useState('');
  const [animalFilter, setAnimalFilter] = useState('All');

  // Restock Control
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockAmount, setRestockAmount] = useState<number>(10);

  // Modal Control
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [type, setType] = useState('Food');
  const [quantity, setQuantity] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [forAnimals, setForAnimals] = useState<string[]>([]);

  // Toggle checklist
  const handleCheckboxChange = (animal: string) => {
    if (forAnimals.includes(animal)) {
      setForAnimals(forAnimals.filter(a => a !== animal));
    } else {
      setForAnimals([...forAnimals, animal]);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddItem({
      name: name.trim(),
      type: type || 'Food',
      quantity: Number(quantity) || 1,
      price: Number(price) || 500,
      description: description.trim() || 'No description listed',
      forAnimalTypes: forAnimals.length > 0 ? forAnimals : ['Dogs']
    });

    // Reset fields
    setName('');
    setType('Food');
    setQuantity(0);
    setPrice(0);
    setDescription('');
    setForAnimals([]);
    setIsAddOpen(false);
  };

  const deductOneUnit = (itemId: string, currentQty: number) => {
    if (currentQty <= 0) return;
    onSellItem(itemId, 1);
  };

  // Filter lists
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAnimal = animalFilter === 'All' || item.forAnimalTypes.includes(animalFilter);
    return matchesSearch && matchesAnimal;
  });

  return (
    <div className="space-y-6" id="inventory_view">
      {/* Header section with Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            📦 Food Inventory Ledger
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Optimize, track, and record premium feed inventories, accessories, and dietary supplements.
          </p>
        </div>
        <button 
          id="add_inventory_item_btn"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 font-medium text-xs sm:text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Item
        </button>
      </div>

      {/* Filter and Queries Block */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search food items by name, category, brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 dark:focus:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          />
        </div>

        <div>
          <select 
            value={animalFilter}
            onChange={(e) => setAnimalFilter(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3.5 text-sm text-slate-800 dark:text-white focus:outline-hidden"
          >
            <option value="All">All Animal Feed</option>
            <option value="Dogs">For Dogs</option>
            <option value="Cats">For Cats</option>
            <option value="Birds">For Birds</option>
            <option value="Fish">For Fish</option>
            <option value="Mice">For Mice</option>
            <option value="Pigeons">For Pigeons</option>
            <option value="Parrots">For Parrots</option>
          </select>
        </div>
      </div>

      {/* Grid or Table for desktop workstation */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-900/20">
              <th className="py-4 px-6">Item Spec & description</th>
              <th className="py-4 px-4">Classification</th>
              <th className="py-4 px-4">Target Pets</th>
              <th className="py-4 px-4">Price (PKR/Rs.)</th>
              <th className="py-4 px-4">Stock Level</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-sm">
            {filteredItems.map((item) => {
              const isLowStock = item.quantity <= 10;
              const isOut = item.quantity === 0;

              return (
                <tr key={item.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="py-4 px-6 space-y-1 max-w-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 shadow-xs">
                        <Package className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-slate-900 dark:text-white">{item.name}</span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 pl-9 truncate" title={item.description}>
                      {item.description}
                    </p>
                  </td>

                  <td className="py-4 px-4">
                    <span className="text-[10px] uppercase font-bold tracking-wide px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800">
                      {item.type}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1">
                      {item.forAnimalTypes.map((anim, idx) => (
                        <span key={idx} className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded-full border border-indigo-400/10">
                          {anim.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Rs. {item.price.toLocaleString()}</span>
                  </td>

                  <td className="py-4 px-4">
                    {isOut ? (
                      <span className="text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3.5 h-3.5" /> Out of stock
                      </span>
                    ) : isLowStock ? (
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3.5 h-3.5" /> {item.quantity} units left
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <CheckCircle className="w-3.5 h-3.5" /> {item.quantity} units
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-right space-x-2">
                    <button 
                      onClick={() => deductOneUnit(item.id, item.quantity)}
                      disabled={isOut}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1 ${isOut ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'}`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Sell 1 Unit
                    </button>
                    <button 
                      onClick={() => {
                        setRestockItem(item);
                        setRestockAmount(10);
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1 shadow-xs"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Restock
                    </button>
                    <button 
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1 px-2.5 text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 border border-slate-200/40 dark:border-slate-800 bg-white/5 rounded-lg active:scale-95 cursor-pointer"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-10 h-10 text-slate-400 mx-auto stroke-1" />
            <p className="mt-2 text-slate-700 dark:text-slate-300 font-semibold">No dietary inventory found</p>
            <p className="text-xs text-slate-400 mt-1">Refine your classification filters or query.</p>
          </div>
        )}
      </div>

      {/* Modal: Add New Supply Item */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                📦 Register New Supply Item
              </h2>
              <p className="text-xs text-slate-500">Seed food feeds, accessories, and treatment kits into stock.</p>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Item Name *</label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Royal Canin Kitten Food"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Type / Category *</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:outline-hidden"
                >
                  <option value="Food">Gourmet Feed / Food</option>
                  <option value="Accessory">Pet Accessory</option>
                  <option value="Treat">Nibbled Treats</option>
                  <option value="Grooming">Coat Grooming Goods</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Supply Quantity *</label>
                  <input 
                    type="number"
                    required
                    value={quantity || ''}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    placeholder="e.g., 20"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Unit Price (PKR/Rs.) *</label>
                  <input 
                    type="number"
                    required
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    placeholder="e.g., 1250"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Quick Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., High-protein dynamic raw seed mix..."
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:outline-hidden resize-none"
                />
              </div>

              {/* Checkboxes for animal targeted types */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350 block">Target Animal Feeds</label>
                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
                  {['Dogs', 'Cats', 'Birds', 'Fish', 'Mice', 'Pigeons', 'Parrots'].map((animal) => (
                    <div key={animal} className="flex items-center gap-2">
                      <input 
                        type="checkbox"
                        id={`check_${animal}`}
                        checked={forAnimals.includes(animal)}
                        onChange={() => handleCheckboxChange(animal)}
                        className="w-4 h-4 text-indigo-600 rounded-sm focus:ring-indigo-500"
                      />
                      <label htmlFor={`check_${animal}`} className="text-xs font-medium text-slate-700 dark:text-slate-350 select-none cursor-pointer">
                        {animal}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Confirm Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Restock Supply Item */}
      {restockItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl relative animate-fadeInUp">
            <button 
              onClick={() => setRestockItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-lg font-display font-medium text-slate-900 dark:text-white flex items-center gap-2">
                📈 Restock Supply Inventory
              </h2>
              <p className="text-xs text-slate-500">
                Increase levels of <span className="text-slate-800 dark:text-slate-350 font-bold">{restockItem.name}</span>
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/50 dark:border-slate-800/80 flex justify-between items-center text-xs">
                <span className="text-slate-500">Current Stock:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">{restockItem.quantity} units</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Quantity to Add</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="number"
                    min="1"
                    required
                    value={restockAmount === 0 ? '' : restockAmount}
                    onChange={(e) => setRestockAmount(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-850 dark:text-white focus:outline-hidden font-semibold text-center"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {[5, 10, 25, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setRestockAmount(amt)}
                    className={`flex-1 py-1 rounded-lg text-xs font-semibold cursor-pointer border ${restockAmount === amt ? 'bg-indigo-600/10 text-indigo-500 border-indigo-500/30' : 'bg-slate-50 dark:bg-slate-900 text-slate-550 border-slate-200/50 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300'}`}
                  >
                    +{amt}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setRestockItem(null)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    onRestockItem(restockItem.id, restockAmount);
                    setRestockItem(null);
                    setRestockAmount(10);
                  }}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md cursor-pointer"
                >
                  Restock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
