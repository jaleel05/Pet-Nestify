import React, { useState, useEffect } from 'react';
import { Animal, User } from '../types';
import { 
  Plus, 
  Search, 
  Filter, 
  DollarSign, 
  Eye, 
  ShieldAlert, 
  Calendar, 
  Check, 
  Sparkles,
  ShoppingBag,
  Info,
  X,
  PlusCircle,
  HelpCircle,
  Clock
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

const SoldCountdown: React.FC<{ soldAt?: number }> = ({ soldAt }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!soldAt) {
      setTimeLeft('30m 00s');
      return;
    }

    const updateTimer = () => {
      const now = Date.now();
      const difference = (soldAt + 30 * 60 * 1000) - now;

      if (difference <= 0) {
        setTimeLeft('Pruning...');
        return;
      }

      const minutes = Math.floor(difference / (60 * 1000));
      const seconds = Math.floor((difference % (60 * 1000)) / 1000);

      const mStr = minutes > 0 ? `${minutes}m ` : '0m ';
      const sStr = `${seconds.toString().padStart(2, '0')}s`;
      setTimeLeft(`${mStr}${sStr}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [soldAt]);

  return (
    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/60 text-slate-300 text-[11px] font-mono shadow-xs animate-pulse">
      <Clock className="w-3.5 h-3.5 text-amber-400" />
      <span>Expires in {timeLeft}</span>
    </div>
  );
};

interface AnimalsViewProps {
  animals: Animal[];
  users: User[];
  onAddAnimal: (animal: Omit<Animal, 'id'>) => void;
  onSellAnimal: (animalId: string, userId: string) => void;
}

export const AnimalsView: React.FC<AnimalsViewProps> = ({
  animals,
  users,
  onAddAnimal,
  onSellAnimal
}) => {
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedPetForSale, setSelectedPetForSale] = useState<Animal | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [showAddUserInSale, setShowAddUserInSale] = useState(false);

  // Form states for new animal
  const [name, setName] = useState('');
  const [type, setType] = useState<Animal['type']>('Dogs');
  const [breed, setBreed] = useState('');
  const [color, setColor] = useState('');
  const [age, setAge] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [healthCondition, setHealthCondition] = useState('Good');
  const [eyeColor, setEyeColor] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFancy, setIsFancy] = useState(false);

  // Form submission
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Use placeholder unsplash image if empty
    const img = imageUrl.trim() || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600';

    onAddAnimal({
      name,
      type,
      breed,
      color,
      age: age || '1 month',
      price: Number(price) || 5000,
      healthCondition: healthCondition || 'Excellent',
      eyeColor: eyeColor || 'Brown',
      imageUrl: img,
      isFancy,
      status: 'Available'
    });

    // Reset Form
    setName('');
    setType('Dogs');
    setBreed('');
    setColor('');
    setAge('');
    setPrice(0);
    setHealthCondition('Good');
    setEyeColor('');
    setImageUrl('');
    setIsFancy(false);
    setIsAddOpen(false);
  };

  const handleSellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPetForSale) return;

    let targetUserId = selectedUserId;

    // Create custom user on the fly if user checked "Add new user"
    if (showAddUserInSale) {
      if (!newUserName.trim()) return;
      const newUserId = 'u_temp_' + Date.now();
      const customUser: User = {
        id: newUserId,
        name: newUserName,
        email: newUserEmail || 'guest@nestify.com',
        phone: newUserPhone || 'None',
        purchasesCount: 1
      };
      
      // We will push this new user directly to users list
      users.push(customUser);
      targetUserId = newUserId;
    }

    if (!targetUserId) return;

    onSellAnimal(selectedPetForSale.id, targetUserId);
    setSelectedPetForSale(null);
    setSelectedUserId('');
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setShowAddUserInSale(false);
  };

  // Filtered lists
  const filteredAnimals = animals.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          pet.color.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || pet.type === selectedType;
    const matchesStatus = selectedStatus === 'All' || pet.status === selectedStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6" id="animals_view">
      {/* Header section with Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            🐶 Shelter Animals
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Log active records, check premium tags, and coordinate direct customer adoptions.
          </p>
        </div>
        <button 
          id="add_animal_btn"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 font-medium text-xs sm:text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Animal
        </button>
      </div>

      {/* Modern Filter Bars */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search by name, breed, or color..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 dark:focus:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          />
        </div>

        <div>
          <select 
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="All">All Types</option>
            <option value="Dogs">Dogs</option>
            <option value="Cats">Cats</option>
            <option value="Birds">Birds</option>
            <option value="Fish">Fish</option>
            <option value="Mice">Mice</option>
            <option value="Pigeons">Pigeons</option>
            <option value="Parrots">Parrots</option>
          </select>
        </div>

        <div>
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Sold">Sold</option>
          </select>
        </div>
      </div>

      <div className="text-xs text-slate-400 px-1">
        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredAnimals.length}</span> entry records
      </div>

      {/* Animals Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAnimals.map((pet, index) => {
          const isSold = pet.status === 'Sold';
          const premiumBorder = pet.isFancy 
            ? "border-amber-500/30 dark:border-amber-500/20 shadow-md shadow-amber-500/5 hover:border-amber-500/80" 
            : "border-slate-205 dark:border-slate-800 hover:border-indigo-500/50";
          
          return (
            <HoverScale key={pet.id} className="h-full">
              <div className={`group h-full relative flex flex-col justify-between overflow-hidden bg-white dark:bg-slate-950/40 border ${premiumBorder} rounded-3xl shadow-xs hover:shadow-xl transition-all duration-300`}>
                {/* Visual Label Banner */}
                <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img 
                    src={pet.imageUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1"} 
                    alt={pet.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white shadow-md">
                      {pet.type}
                    </span>
                    {pet.isFancy && (
                      <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md flex items-center gap-1.5 animate-pulse">
                        <Sparkles className="w-3 h-3 text-white" />
                        Fancy Edition
                      </span>
                    )}
                  </div>

                  <span className={`absolute top-3 right-3 text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg shadow-md ${isSold ? 'bg-slate-850 text-slate-400 border border-slate-700/60' : 'bg-emerald-500 text-white'}`}>
                    {pet.status}
                  </span>

                  {isSold && (
                    <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center">
                      <div className="text-center p-4">
                        <Check className="w-10 h-10 text-emerald-400 mx-auto mb-1 stroke-[3.5]" />
                        <p className="font-display font-bold text-white text-base">Adopted & Sold</p>
                        <p className="text-[11px] text-slate-450 mt-1">Check logs in user details</p>
                        <div className="mt-1">
                          <SoldCountdown soldAt={pet.soldAt} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Content block */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-black text-xl text-slate-850 dark:text-white group-hover:text-indigo-500 duration-200">
                        {pet.name}
                      </h3>
                      {pet.isFancy && <span className="text-xl">🏆</span>}
                    </div>
                    
                    {/* Bento Spec box */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex flex-col p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-850">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-0.5">Breed</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate mt-1">{pet.breed}</span>
                      </div>
                      <div className="flex flex-col p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-850">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-0.5">Age</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate mt-1">{pet.age}</span>
                      </div>
                      <div className="flex flex-col p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-850">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-0.5">Coat Color</span>
                        <span className="text-xs font-bold text-slate-705 dark:text-slate-200 truncate mt-1">{pet.color}</span>
                      </div>
                      <div className="flex flex-col p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-850">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-0.5">Iris Eye</span>
                        <span className="text-xs font-bold text-slate-705 dark:text-slate-200 truncate mt-1">{pet.eyeColor || 'Brown'}</span>
                      </div>
                    </div>

                    {/* Interactive Health Evaluation */}
                    {(() => {
                      const cond = (pet.healthCondition || 'Excellent').toLowerCase();
                      const isExcellentOrGood = cond.includes('excel') || cond.includes('good') || cond.includes('stable');
                      const isSick = cond.includes('sick') || cond.includes('ill') || cond.includes('treat');
                      
                      return (
                        <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
                          isExcellentOrGood 
                            ? 'bg-emerald-500/5 dark:bg-emerald-900/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                            : isSick 
                              ? 'bg-rose-500/5 dark:bg-rose-900/20 border-rose-500/20 text-rose-600 dark:text-rose-400'
                              : 'bg-amber-500/5 dark:bg-amber-900/20 border-amber-500/20 text-amber-600 dark:text-amber-400'
                        }`}>
                          <span className="text-[10px] font-bold uppercase tracking-wider pl-0.5 opacity-80">Health Evaluation</span>
                          <span className="text-xs font-extrabold flex items-center gap-1">
                            {isExcellentOrGood ? <Check className="w-3.5 h-3.5 stroke-[3.5]" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                            {pet.healthCondition}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-3 border-t border-slate-101 dark:border-slate-900/60 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Adoption Price</p>
                      <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 font-display">Rs. {pet.price.toLocaleString()}</p>
                    </div>

                    {!isSold && (
                      <button 
                        onClick={() => setSelectedPetForSale(pet)}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-4 py-2 text-xs font-bold shadow-xs hover:shadow-md hover:shadow-emerald-500/10 active:scale-95 duration-200 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Adopt Pet
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </HoverScale>
          );
        })}
      </div>

      {filteredAnimals.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-950/20 border border-slate-250 dark:border-slate-800 rounded-2xl">
          <HelpCircle className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
          <p className="mt-3 font-semibold text-slate-700 dark:text-slate-300">No companion pet records located</p>
          <p className="text-xs text-slate-400 mt-1">Try modifying your query or select a different classification filter.</p>
        </div>
      )}

      {/* Modal 1: ADD NEW ANIMAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all duration-300">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5 shadow-2xl relative">
            <button 
              onClick={() => setIsAddOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-80.0"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5">
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                ✨ Register New Animal Companion
              </h2>
              <p className="text-xs text-slate-500">Provide registration specs to seed active dashboard lists.</p>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Pet Name *</label>
                  <input 
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Bella"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Animal Classification *</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as Animal['type'])}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  >
                    <option value="Dogs">Dogs</option>
                    <option value="Cats">Cats</option>
                    <option value="Birds">Birds</option>
                    <option value="Fish">Fish</option>
                    <option value="Mice">Mice</option>
                    <option value="Pigeons">Pigeons</option>
                    <option value="Parrots">Parrots</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Breed *</label>
                  <input 
                    type="text"
                    required
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="e.g., Persian Longhair"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Coat Color</label>
                  <input 
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g., Pure White"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Age (Period)</label>
                  <input 
                    type="text"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g., 3 months, 1 year"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Adoption Price (PKR/Rs.) *</label>
                  <input 
                    type="number"
                    required
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    placeholder="e.g., 25000"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Health Condition Status</label>
                  <input 
                    type="text"
                    value={healthCondition}
                    onChange={(e) => setHealthCondition(e.target.value)}
                    placeholder="Excellent, Good, Sick"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Iris Eye Color</label>
                  <input 
                    type="text"
                    value={eyeColor}
                    onChange={(e) => setEyeColor(e.target.value)}
                    placeholder="e.g., Ocean Blue / Amber"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350 flex justify-between items-center">
                  <span>Companion Portrait Image</span>
                  <span className="text-[10px] text-slate-400 font-normal">URL or local file upload</span>
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste image URL or browse a file"
                    className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  />
                  <input 
                    type="file" 
                    id="animal_jpg_browse"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          if (typeof reader.result === 'string') {
                            setImageUrl(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                  <label 
                    htmlFor="animal_jpg_browse"
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer select-none active:scale-95 duration-150 shrink-0 select-none cursor-pointer"
                  >
                    Browse...
                  </label>
                </div>
                {imageUrl && (
                  <div className="mt-2 relative inline-block">
                    <img 
                      src={imageUrl} 
                      alt="Preview" 
                      className="w-16 h-12 object-cover rounded-lg border border-slate-200 dark:border-slate-700" 
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 shadow-md hover:scale-110 duration-150"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 py-1.5">
                <input 
                  type="checkbox"
                  id="fancy_checkbox"
                  checked={isFancy}
                  onChange={(e) => setIsFancy(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 dark:border-slate-800 rounded-sm focus:ring-indigo-500"
                />
                <label htmlFor="fancy_checkbox" className="text-xs font-semibold text-slate-700 dark:text-slate-350 select-none cursor-pointer">
                  Tag as Fancy / Premium Edition (Shows gold spark icon)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button 
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md cursor-pointer"
                >
                  Add Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: SELL / RECORD TRANSACTION */}
      {selectedPetForSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-5 shadow-2xl relative">
            <button 
              onClick={() => setSelectedPetForSale(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-150 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 text-center">
              <span className="text-3xl">🤝</span>
              <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                Record Pet Sale
              </h2>
              <p className="text-xs text-slate-400">
                Register transaction details for <span className="font-semibold text-indigo-500">{selectedPetForSale.name}</span> (Rs. {selectedPetForSale.price.toLocaleString()})
              </p>
            </div>

            <form onSubmit={handleSellSubmit} className="space-y-4">
              <div className="flex items-center justify-between py-1 bg-indigo-500/5 px-3 rounded-lg border border-indigo-500/20">
                <span className="text-xs text-slate-400">Add Guest Adopter instead</span>
                <button 
                  type="button"
                  onClick={() => setShowAddUserInSale(!showAddUserInSale)}
                  className="text-xs font-bold text-indigo-500 hover:underline cursor-pointer flex items-center gap-1"
                >
                  {showAddUserInSale ? "Select Existing Profile" : "Register On-the-fly"}
                </button>
              </div>

              {!showAddUserInSale ? (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">Select Adopter Profile *</label>
                  <select 
                    required={!showAddUserInSale}
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-hidden"
                  >
                    <option value="">-- Choose User Profile --</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.phone})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-3 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] uppercase font-bold text-slate-400">New Adopter Details</p>
                  
                  <div className="space-y-1">
                    <label className="text-xs text-slate-350">Full Name *</label>
                    <input 
                      type="text"
                      required={showAddUserInSale}
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="e.g., Bilal Ahmed"
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-350">Email</label>
                      <input 
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-350">Phone</label>
                      <input 
                        type="text"
                        value={newUserPhone}
                        onChange={(e) => setNewUserPhone(e.target.value)}
                        placeholder="03xxxxxxxxx"
                        className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-end pt-3">
                <button 
                  type="button"
                  onClick={() => setSelectedPetForSale(null)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Finalize Adoption 🤝
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
