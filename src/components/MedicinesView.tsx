import React, { useState } from 'react';
import { Medicine } from '../types';
import { 
  Plus, 
  Search, 
  Pill, 
  Trash2, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  X, 
  HeartHandshake,
  Tag
} from 'lucide-react';
import { FadeInUp, HoverScale } from './LayoutAnimationProvider';

interface MedicinesViewProps {
  medicines: Medicine[];
  onAddMedicine: (medicine: Omit<Medicine, 'id'>) => void;
  onSellMedicine: (medicineId: string, qtyNeeded?: number) => void;
  onDeleteMedicine: (medicineId: string) => void;
}

export const MedicinesView: React.FC<MedicinesViewProps> = ({
  medicines,
  onAddMedicine,
  onSellMedicine,
  onDeleteMedicine
}) => {
  // Queries
  const [searchTerm, setSearchTerm] = useState('');
  const [targetAnimalFilter, setTargetAnimalFilter] = useState('All');

  // Modal Control
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [targetAnimals, setTargetAnimals] = useState<string[]>([]);

  const handleCheckboxChange = (animal: string) => {
    if (targetAnimals.includes(animal)) {
      setTargetAnimals(targetAnimals.filter(a => a !== animal));
    } else {
      setTargetAnimals([...targetAnimals, animal]);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddMedicine({
      name: name.trim(),
      genericName: genericName.trim() || 'Multivitamin Formula',
      batchNumber: batchNumber.trim() || 'BATCH-2026',
      expiryDate: expiryDate || '2028-12-31',
      quantity: Number(quantity) || 1,
      price: Number(price) || 200,
      targetAnimals: targetAnimals.length > 0 ? targetAnimals : ['Dogs', 'Cats'],
      description: description.trim() || 'Broad spectrum veterinary supplement'
    });

    // Reset Form
    setName('');
    setGenericName('');
    setBatchNumber('');
    setExpiryDate('');
    setQuantity(0);
    setPrice(0);
    setDescription('');
    setTargetAnimals([]);
    setIsAddOpen(false);
  };

  const deductOneMedicineUnit = (medId: string, currentQty: number) => {
    if (currentQty <= 0) return;
    onSellMedicine(medId, 1);
  };

  // Filter listings
  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          med.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          med.batchNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAnimal = targetAnimalFilter === 'All' || med.targetAnimals.includes(targetAnimalFilter);
    return matchesSearch && matchesAnimal;
  });

  return (
    <div className="space-y-6" id="medicines_view">
      {/* Header section with Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            💊 Medicine & Therapeutics Ledger
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Monitor medical formulas, batch codes, expiration safety guidelines, and clinical prescription distributions.
          </p>
        </div>
        <button 
          id="add_medicine_item_btn"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 active:scale-95 font-medium text-xs sm:text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Medicine
        </button>
      </div>

      {/* Filter and Queries Box */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search medicines by formula name, generic compound, batch number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white dark:bg-slate-900 dark:focus:bg-slate-850 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-xl py-2 pl-9 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          />
        </div>

        <div>
          <select 
            value={targetAnimalFilter}
            onChange={(e) => setTargetAnimalFilter(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-slate-800 dark:text-white focus:outline-hidden"
          >
            <option value="All">All Applied Animals</option>
            <option value="Dogs">For Dogs</option>
            <option value="Cats">For Cats</option>
            <option value="Birds">For Birds / Parrots</option>
            <option value="Fish">For Fish</option>
            <option value="Mice">For Mice</option>
            <option value="Pigeons">For Pigeons</option>
          </select>
        </div>
      </div>

      {/* Grid or Table display */}
      <div className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-900/20">
              <th className="py-4 px-6">Generic Spec & Formula</th>
              <th className="py-4 px-4">Batch Number</th>
              <th className="py-4 px-4">Expiry date</th>
              <th className="py-4 px-4">Target Species</th>
              <th className="py-4 px-4">Price (PKR/Rs.)</th>
              <th className="py-4 px-4">Remaining Units</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-sm">
            {filteredMedicines.map((med) => {
              const isLowMed = med.quantity <= 10;
              const isExpired = new Date(med.expiryDate).getTime() < Date.now();
              const isOutMed = med.quantity === 0;

              return (
                <tr key={med.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="py-4 px-6 space-y-1 max-w-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 shadow-xs">
                        <Pill className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{med.name}</p>
                        <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 truncate" title={med.genericName}>
                          {med.genericName}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-mono text-xs text-slate-500 bg-slate-150 dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200/40 dark:border-slate-800">
                      {med.batchNumber}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className={`text-xs font-semibold flex items-center gap-1.5 ${isExpired ? 'text-rose-500' : 'text-slate-600 dark:text-slate-400'}`}>
                      <Calendar className="w-3.5 h-3.5 opacity-60" />
                      {med.expiryDate} {isExpired && "(Expired)"}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1">
                      {med.targetAnimals.map((anim, idx) => (
                        <span key={idx} className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded-full border border-indigo-400/10">
                          {anim.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Rs. {med.price.toLocaleString()}</span>
                  </td>

                  <td className="py-4 px-4">
                    {isOutMed ? (
                      <span className="text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3.5 h-3.5" /> Out of Stock
                      </span>
                    ) : isLowMed ? (
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <AlertTriangle className="w-3.5 h-3.5" /> {med.quantity} vials / tabs
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                        <CheckCircle className="w-3.5 h-3.5" /> {med.quantity} vials
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 text-right space-x-2">
                    <button 
                      onClick={() => deductOneMedicineUnit(med.id, med.quantity)}
                      disabled={isOutMed}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1 ${isOutMed ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'}`}
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      Dispense 1 Vial
                    </button>
                    <button 
                      onClick={() => onDeleteMedicine(med.id)}
                      className="p-1 px-2.5 text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 border border-slate-200/40 dark:border-slate-805 bg-white/5 rounded-lg active:scale-95 cursor-pointer"
                      title="Remove Medicine"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredMedicines.length === 0 && (
          <div className="text-center py-12">
            <Pill className="w-10 h-10 text-slate-400 mx-auto stroke-1 animate-pulse" />
            <p className="mt-2 text-slate-705 dark:text-slate-350 font-semibold">No medical pharmaceuticals located</p>
            <p className="text-xs text-slate-400 mt-1">Refine your classification filters or query.</p>
          </div>
        )}
      </div>

      {/* Modal: Add New Medicine Item */}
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
                💊 Register New Veterinary Medicine
              </h2>
              <p className="text-xs text-slate-500">Seed active medicine stocks, batch lists, and formula codes.</p>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Medicine Title Name *</label>
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Avian Amoxycillin Max"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:border-indigo-505 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Generic Chemical Formula</label>
                <input 
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="e.g., Pyrantel Pamoate & Praziquantel"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:border-indigo-550 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Batch Identifier Code</label>
                  <input 
                    type="text"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder="e.g., AAX-9988"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:border-indigo-550 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-750 dark:text-slate-350">Expiration Date *</label>
                  <input 
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-830 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white focus:border-indigo-550 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Vials / Pills Quantity *</label>
                  <input 
                    type="number"
                    required
                    value={quantity || ''}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:border-indigo-550 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-705 dark:text-slate-350">Price per unit (Rs.) *</label>
                  <input 
                    type="number"
                    required
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:border-indigo-550 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Checkboxes for applied animal species */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-705 dark:text-slate-350 block">Target Applied Species</label>
                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200/50 dark:border-slate-803">
                  {['Dogs', 'Cats', 'Birds', 'Fish', 'Mice', 'Pigeons'].map((animal) => (
                    <div key={animal} className="flex items-center gap-2">
                      <input 
                        type="checkbox"
                        id={`med_check_${animal}`}
                        checked={targetAnimals.includes(animal)}
                        onChange={() => handleCheckboxChange(animal)}
                        className="w-4 h-4 text-indigo-600 rounded-sm focus:ring-indigo-500"
                      />
                      <label htmlFor={`med_check_${animal}`} className="text-xs font-medium text-slate-700 dark:text-slate-350 select-none cursor-pointer">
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
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-803 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Save Compound
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
