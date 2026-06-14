import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Users, 
  Boxes, 
  BriefcaseMedical, 
  Pill, 
  Sparkles, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Lock, 
  User as UserIcon,
  Activity,
  Heart,
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Animal, User, InventoryItem, Doctor, Medicine, ActiveTab, Transaction } from './types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { 
  INITIAL_ANIMALS, 
  INITIAL_USERS, 
  INITIAL_INVENTORY, 
  INITIAL_DOCTORS, 
  INITIAL_MEDICINES 
} from './initialData';

// Views
import { DashboardView } from './components/DashboardView';
import { AnimalsView } from './components/AnimalsView';
import { UsersView } from './components/UsersView';
import { InventoryView } from './components/InventoryView';
import { DoctorsView } from './components/DoctorsView';
import { MedicinesView } from './components/MedicinesView';
import { TransactionsView } from './components/TransactionsView';

// Framer Motion Wrappers
import { PageWrapper, FadeInUp, HoverScale } from './components/LayoutAnimationProvider';

const INITIAL_TRANSACTIONS: Transaction[] = [];

export default function App() {
  // Authentication State
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  // Theme support (light/dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark'; // modern dark style as high-fidelity default
  });

  // Master lists
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Navigation state
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  // Helper to fetch collection data
  const getCollectionData = async (collectionName: string) => {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const data: any[] = [];
      querySnapshot.forEach((doc) => {
        data.push({ ...doc.data(), id: doc.id });
      });
      return data;
    } catch (error) {
      console.error(`Error loading collection ${collectionName}:`, error);
      throw error;
    }
  };

  // Load Full State from standard server API endpoints or localStorage fallback
  const loadState = async () => {
    try {
      const [animalsData, usersData, inventoryData, doctorsData, medicinesData, transactionsData] = await Promise.all([
        getCollectionData("animals"),
        getCollectionData("users"),
        getCollectionData("inventory"),
        getCollectionData("doctors"),
        getCollectionData("medicines"),
        getCollectionData("transactions")
      ]);
      setAnimals(animalsData);
      setUsers(usersData);
      setInventory(inventoryData);
      setDoctors(doctorsData);
      setMedicines(medicinesData);
      setTransactions(transactionsData);
    } catch (e) {
      console.warn("Firebase offline, utilizing offline active fallback database store.", e);
      const getOrSeed = <T,>(key: string, initial: T): T => {
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            return JSON.parse(stored) as T;
          } catch {
            return initial;
          }
        }
        localStorage.setItem(key, JSON.stringify(initial));
        return initial;
      };

      const loadedAnimalsRaw = getOrSeed<Animal[]>('nestify_animals', INITIAL_ANIMALS);
      const now = Date.now();
      let initialLoadChanged = false;

      const loadedAnimals = loadedAnimalsRaw.map(a => {
        if (a.status === 'Sold' && !a.soldAt) {
          initialLoadChanged = true;
          return { ...a, soldAt: now };
        }
        return a;
      }).filter(a => {
        if (a.status === 'Sold' && a.soldAt) {
          const hasExpired = (now - a.soldAt) >= 30 * 60 * 1000;
          if (hasExpired) {
            initialLoadChanged = true;
          }
          return !hasExpired;
        }
        return true;
      });

      if (initialLoadChanged) {
        localStorage.setItem('nestify_animals', JSON.stringify(loadedAnimals));
      }

      setAnimals(loadedAnimals);
      setUsers(getOrSeed<User[]>('nestify_users', INITIAL_USERS));
      setInventory(getOrSeed<InventoryItem[]>('nestify_inventory', INITIAL_INVENTORY));
      setDoctors(getOrSeed<Doctor[]>('nestify_doctors', INITIAL_DOCTORS));
      setMedicines(getOrSeed<Medicine[]>('nestify_medicines', INITIAL_MEDICINES));
      setTransactions(getOrSeed<Transaction[]>('nestify_transactions', INITIAL_TRANSACTIONS));
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  // Timer interval to remove sold animals in 30 minutes (real-time reactive UI + database update)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      let changed = false;

      setAnimals(prevAnimals => {
        const remaining = prevAnimals.filter(a => {
          if (a.status === 'Sold' && a.soldAt) {
            const hasExpired = (now - a.soldAt) >= 30 * 60 * 1000;
            if (hasExpired) {
              changed = true;
            }
            return !hasExpired;
          }
          return true;
        });

        if (changed) {
          localStorage.setItem('nestify_animals', JSON.stringify(remaining));
        }
        return remaining;
      });
    }, 1000); // Check every second for instant reactivity

    return () => clearInterval(timer);
  }, []);

  // Sync theme changes to Document interface
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Handle Login authentication
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput === 'admin' && passwordInput === 'admin123') {
      setIsLoggedIn(true);
      setLoginError('');
      localStorage.setItem('isLoggedIn', 'true');
    } else {
      setLoginError('Invalid administrator credentials.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // State modify actions
  // Animals
  const handleAddAnimal = async (newPet: Omit<Animal, 'id'>) => {
    try {
      const id = 'a_' + Date.now().toString();
      const added: Animal = { ...newPet, id, status: 'Available' };
      await setDoc(doc(db, "animals", id), added);
      setAnimals(prev => [added, ...prev]);
    } catch (e) {
      console.error("Firebase error, adding locally", e);
      const added: Animal = { ...newPet, id: 'a_' + Date.now() };
      setAnimals(prev => {
        const updated = [added, ...prev];
        localStorage.setItem('nestify_animals', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleSellAnimal = async (animalId: string, userId: string) => {
    let soldPetName = "";
    let soldPetPrice = 0;
    
    const animalObj = animals.find(a => a.id === animalId);
    if (animalObj) {
      soldPetName = `${animalObj.name} (${animalObj.breed})`;
      soldPetPrice = animalObj.price;
    }

    const updatedFields = {
      status: 'Sold' as const,
      soldTo: userId,
      soldDate: new Date().toISOString().split('T')[0],
      soldAt: Date.now()
    };

    const buyerObj = users.find(u => u.id === userId);
    const buyerName = buyerObj ? buyerObj.name : 'Registered Adopter';

    try {
      await updateDoc(doc(db, "animals", animalId), updatedFields);

      if (buyerObj) {
        await updateDoc(doc(db, "users", userId), { purchasesCount: buyerObj.purchasesCount + 1 });
      }

      if (soldPetName) {
        const txId = 'tx_ad_' + Date.now();
        const newTx: Transaction = {
          id: txId,
          type: 'Adoption',
          itemId: animalId,
          itemName: soldPetName,
          quantity: 1,
          pricePerUnit: soldPetPrice,
          totalPrice: soldPetPrice,
          buyerId: userId,
          buyerName: buyerName,
          date: new Date().toISOString().split('T')[0],
          timestamp: Date.now()
        };
        await setDoc(doc(db, "transactions", txId), newTx);
      }

      await loadState();
    } catch (e) {
      console.warn("Firebase error, falling back locally", e);
      const updatedAnimals = animals.map(a => {
        if (a.id === animalId) {
          return { ...a, ...updatedFields };
        }
        return a;
      });
      setAnimals(updatedAnimals);
      localStorage.setItem('nestify_animals', JSON.stringify(updatedAnimals));

      if (soldPetName) {
        const newTx: Transaction = {
          id: 'tx_ad_' + Date.now(),
          type: 'Adoption',
          itemId: animalId,
          itemName: soldPetName,
          quantity: 1,
          pricePerUnit: soldPetPrice,
          totalPrice: soldPetPrice,
          buyerId: userId,
          buyerName: buyerName,
          date: new Date().toISOString().split('T')[0],
          timestamp: Date.now()
        };
        setTransactions(prev => {
          const update = [newTx, ...prev];
          localStorage.setItem('nestify_transactions', JSON.stringify(update));
          return update;
        });
      }

      const updatedUsers = users.map(u => {
        if (u.id === userId) {
          return { ...u, purchasesCount: u.purchasesCount + 1 };
        }
        return u;
      });
      setUsers(updatedUsers);
      localStorage.setItem('nestify_users', JSON.stringify(updatedUsers));
    }
  };

  // Users
  const handleAddUser = async (userFields: Omit<User, 'id' | 'purchasesCount'>) => {
    try {
      const id = 'u_' + Date.now().toString();
      const added: User = { ...userFields, id, purchasesCount: 0 };
      await setDoc(doc(db, "users", id), added);
      setUsers(prev => [...prev, added]);
    } catch (e) {
      console.error("Firebase error, writing locally", e);
      const added: User = { ...userFields, id: 'u_' + Date.now(), purchasesCount: 0 };
      setUsers(prev => {
        const updated = [...prev, added];
        localStorage.setItem('nestify_users', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleEditUser = async (userId: string, updatedFields: Partial<User>) => {
    try {
      await updateDoc(doc(db, "users", userId), updatedFields);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updatedFields } : u));
    } catch (e) {
      setUsers(prev => {
        const updated = prev.map(u => u.id === userId ? { ...u, ...updatedFields } : u);
        localStorage.setItem('nestify_users', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteDoc(doc(db, "users", userId));
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (e) {
      setUsers(prev => {
        const updated = prev.filter(u => u.id !== userId);
        localStorage.setItem('nestify_users', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // Food Inventory
  const handleAddInventory = async (newItem: Omit<InventoryItem, 'id'>) => {
    try {
      const id = 'i_' + Date.now().toString();
      const added: InventoryItem = { ...newItem, id };
      await setDoc(doc(db, "inventory", id), added);
      setInventory(prev => [...prev, added]);
    } catch (e) {
      const added: InventoryItem = { ...newItem, id: 'i_' + Date.now() };
      setInventory(prev => {
        const updated = [...prev, added];
        localStorage.setItem('nestify_inventory', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleSellInventory = async (itemId: string, qty: number = 1) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;

    const updatedQty = Math.max(0, item.quantity - qty);

    try {
      await updateDoc(doc(db, "inventory", itemId), { quantity: updatedQty });

      const txId = 'tx_fd_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const newTx: Transaction = {
        id: txId,
        type: 'Food',
        itemId: itemId,
        itemName: item.name,
        quantity: qty,
        pricePerUnit: item.price,
        totalPrice: item.price * qty,
        buyerName: 'Walk-in Customer',
        date: new Date().toISOString().split('T')[0],
        timestamp: Date.now()
      };
      await setDoc(doc(db, "transactions", txId), newTx);

      await loadState();
    } catch (e) {
      const updated = inventory.map(item => {
        if (item.id === itemId) {
          return { ...item, quantity: updatedQty };
        }
        return item;
      });
      setInventory(updated);
      localStorage.setItem('nestify_inventory', JSON.stringify(updated));

      const newTx: Transaction = {
        id: 'tx_fd_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'Food',
        itemId: itemId,
        itemName: item.name,
        quantity: qty,
        pricePerUnit: item.price,
        totalPrice: item.price * qty,
        buyerName: 'Walk-in Customer',
        date: new Date().toISOString().split('T')[0],
        timestamp: Date.now()
      };
      setTransactions(prev => {
        const update = [newTx, ...prev];
        localStorage.setItem('nestify_transactions', JSON.stringify(update));
        return update;
      });
    }
  };

  const handleRestockInventory = async (itemId: string, qty: number) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;

    try {
      await updateDoc(doc(db, "inventory", itemId), { quantity: item.quantity + qty });
      setInventory(prev => prev.map(i => i.id === itemId ? { ...i, quantity: i.quantity + qty } : i));
    } catch (e) {
      const updated = inventory.map(item => {
        if (item.id === itemId) {
          return { ...item, quantity: item.quantity + qty };
        }
        return item;
      });
      setInventory(updated);
      localStorage.setItem('nestify_inventory', JSON.stringify(updated));
    }
  };

  const handleDeleteInventory = async (itemId: string) => {
    try {
      await deleteDoc(doc(db, "inventory", itemId));
      setInventory(prev => prev.filter(i => i.id !== itemId));
    } catch (e) {
      const updated = inventory.filter(item => item.id !== itemId);
      setInventory(updated);
      localStorage.setItem('nestify_inventory', JSON.stringify(updated));
    }
  };

  // Doctors / Veterinarians
  const handleAddDoctor = async (newDoc: Omit<Doctor, 'id'>) => {
    try {
      const id = 'd_' + Date.now().toString();
      const added: Doctor = { ...newDoc, id };
      await setDoc(doc(db, "doctors", id), added);
      setDoctors(prev => [added, ...prev]);
    } catch (e) {
      console.error("Firebase error, adding doctor locally", e);
      const added: Doctor = { ...newDoc, id: 'd_' + Date.now() };
      setDoctors(prev => {
        const updated = [added, ...prev];
        localStorage.setItem('nestify_doctors', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleEditDoctor = async (id: string, updatedFields: Partial<Doctor>) => {
    try {
      await updateDoc(doc(db, "doctors", id), updatedFields);
      setDoctors(prev => prev.map(d => d.id === id ? { ...d, ...updatedFields } : d));
    } catch (e) {
      console.error("Firebase error, editing doctor locally", e);
      setDoctors(prev => {
        const updated = prev.map(d => d.id === id ? { ...d, ...updatedFields } : d);
        localStorage.setItem('nestify_doctors', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    try {
      await deleteDoc(doc(db, "doctors", id));
      setDoctors(prev => prev.filter(d => d.id !== id));
    } catch (e) {
      console.error("Firebase error, deleting doctor locally", e);
      setDoctors(prev => {
        const updated = prev.filter(d => d.id !== id);
        localStorage.setItem('nestify_doctors', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // Medicines
  const handleAddMedicine = async (newMed: Omit<Medicine, 'id'>) => {
    try {
      const id = 'm_' + Date.now().toString();
      const added: Medicine = { ...newMed, id };
      await setDoc(doc(db, "medicines", id), added);
      setMedicines(prev => [added, ...prev]);
    } catch (e) {
      const added: Medicine = { ...newMed, id: 'm_' + Date.now() };
      setMedicines(prev => {
        const updated = [added, ...prev];
        localStorage.setItem('nestify_medicines', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleSellMedicine = async (medId: string, qty: number = 1) => {
    const med = medicines.find(m => m.id === medId);
    if (!med) return;

    const updatedQty = Math.max(0, med.quantity - qty);

    try {
      await updateDoc(doc(db, "medicines", medId), { quantity: updatedQty });

      const txId = 'tx_med_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const newTx: Transaction = {
        id: txId,
        type: 'Medicine',
        itemId: medId,
        itemName: med.name,
        quantity: qty,
        pricePerUnit: med.price,
        totalPrice: med.price * qty,
        buyerName: 'Walk-in Customer',
        date: new Date().toISOString().split('T')[0],
        timestamp: Date.now()
      };
      await setDoc(doc(db, "transactions", txId), newTx);

      await loadState();
    } catch (e) {
      const updated = medicines.map(med => {
        if (med.id === medId) {
          return { ...med, quantity: updatedQty };
        }
        return med;
      });
      setMedicines(updated);
      localStorage.setItem('nestify_medicines', JSON.stringify(updated));

      const newTx: Transaction = {
        id: 'tx_med_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'Medicine',
        itemId: medId,
        itemName: med.name,
        quantity: qty,
        pricePerUnit: med.price,
        totalPrice: med.price * qty,
        buyerName: 'Walk-in Customer',
        date: new Date().toISOString().split('T')[0],
        timestamp: Date.now()
      };
      setTransactions(prev => {
        const update = [newTx, ...prev];
        localStorage.setItem('nestify_transactions', JSON.stringify(update));
        return update;
      });
    }
  };

  const handleDeleteMedicine = async (medId: string) => {
    try {
      await deleteDoc(doc(db, "medicines", medId));
      setMedicines(prev => prev.filter(m => m.id !== medId));
    } catch (e) {
      const updated = medicines.filter(med => med.id !== medId);
      setMedicines(updated);
      localStorage.setItem('nestify_medicines', JSON.stringify(updated));
    }
  };

  // Standalone general sales checkout logging
  const handleAddTransaction = async (newTxFields: Omit<Transaction, 'id' | 'timestamp'>) => {
    try {
      const txId = 'tx_' + (newTxFields.type === 'Food' ? 'fd_' : newTxFields.type === 'Medicine' ? 'med_' : 'ad_') + Date.now();
      const added: Transaction = {
        ...newTxFields,
        id: txId,
        timestamp: Date.now()
      };
      await setDoc(doc(db, "transactions", txId), added);

      if (newTxFields.type === 'Food') {
        const item = inventory.find(i => i.id === newTxFields.itemId);
        if (item) {
          const quantity = Math.max(0, item.quantity - newTxFields.quantity);
          await updateDoc(doc(db, "inventory", newTxFields.itemId), { quantity });
        }
      } else if (newTxFields.type === 'Medicine') {
        const med = medicines.find(m => m.id === newTxFields.itemId);
        if (med) {
          const quantity = Math.max(0, med.quantity - newTxFields.quantity);
          await updateDoc(doc(db, "medicines", newTxFields.itemId), { quantity });
        }
      }

      await loadState();
    } catch (e) {
      console.error(e);
      const txId = 'tx_' + (newTxFields.type === 'Food' ? 'fd_' : newTxFields.type === 'Medicine' ? 'med_' : 'ad_') + Date.now();
      const added: Transaction = {
        ...newTxFields,
        id: txId,
        timestamp: Date.now()
      };
      
      setTransactions(prev => {
        const updated = [added, ...prev];
        localStorage.setItem('nestify_transactions', JSON.stringify(updated));
        return updated;
      });

      if (newTxFields.type === 'Food') {
        const updatedInv = inventory.map(item => {
          if (item.id === newTxFields.itemId) {
            return { ...item, quantity: Math.max(0, item.quantity - newTxFields.quantity) };
          }
          return item;
        });
        setInventory(updatedInv);
        localStorage.setItem('nestify_inventory', JSON.stringify(updatedInv));
      } else if (newTxFields.type === 'Medicine') {
        const updatedMeds = medicines.map(med => {
          if (med.id === newTxFields.itemId) {
            return { ...med, quantity: Math.max(0, med.quantity - newTxFields.quantity) };
          }
          return med;
        });
        setMedicines(updatedMeds);
        localStorage.setItem('nestify_medicines', JSON.stringify(updatedMeds));
      }
    }
  };

  // Conditional Sign In screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen relative flex items-center justify-center bg-slate-950 px-4 py-8 overflow-hidden font-sans">
        {/* Animated fluid gradient mesh indicators */}
        <div className="absolute top-1/4 left-1/4 w-[35rem] h-[35rem] rounded-full bg-indigo-600/10 blur-[150px] animate-pulseGlow" />
        <div className="absolute bottom-1/4 right-1/4 w-[25rem] h-[25rem] rounded-full bg-emerald-600/5 blur-[120px] animate-pulse" />

        <FadeInUp duration={0.6}>
          <div className="relative z-10 w-full max-w-md bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-8">
            {/* Header / Logo Icon */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-650 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-indigo-400/20">
                <Sparkles className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h1 className="text-2xl font-display font-black text-white tracking-tight">
                Pet Nestify
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">
                Log in to coordinate shelter & vet management portal
              </p>
            </div>

            {/* Error Notification wrap */}
            {loginError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-semibold text-center select-none animate-bounce">
                ⚠️ {loginError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-200 tracking-wide block">Admin Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input 
                    type="text"
                    required
                    id="username_field"
                    placeholder="Enter admin username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full bg-slate-950/50 hover:bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-200 tracking-wide block">System Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input 
                    type="password"
                    required
                    id="password_field"
                    placeholder="Enter password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-slate-950/50 hover:bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-hidden"
                  />
                </div>
              </div>

              <button 
                type="submit"
                id="sign_in_button"
                className="w-full py-3 px-4 bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-xl shadow-indigo-600/20 active:scale-98 transition-transform cursor-pointer"
              >
                Sign In
              </button>
            </form>
          </div>
        </FadeInUp>
      </div>
    );
  }

  // Active view router helper
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            animals={animals}
            users={users}
            inventory={inventory}
            doctors={doctors}
            medicines={medicines}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'animals':
        return (
          <AnimalsView 
            animals={animals}
            users={users}
            onAddAnimal={handleAddAnimal}
            onSellAnimal={handleSellAnimal}
          />
        );
      case 'users':
        return (
          <UsersView 
            users={users}
            onAddUser={handleAddUser}
            onEditUser={handleEditUser}
            onDeleteUser={handleDeleteUser}
          />
        );
      case 'inventory':
        return (
          <InventoryView 
            items={inventory}
            onAddItem={handleAddInventory}
            onSellItem={handleSellInventory}
            onDeleteItem={handleDeleteInventory}
            onRestockItem={handleRestockInventory}
          />
        );
      case 'doctors':
        return (
          <DoctorsView 
            doctors={doctors}
            onAddDoctor={handleAddDoctor}
            onEditDoctor={handleEditDoctor}
            onDeleteDoctor={handleDeleteDoctor}
          />
        );
      case 'medicines':
        return (
          <MedicinesView 
            medicines={medicines}
            onAddMedicine={handleAddMedicine}
            onSellMedicine={handleSellMedicine}
            onDeleteMedicine={handleDeleteMedicine}
          />
        );
      case 'transactions':
        return (
          <TransactionsView 
            transactions={transactions}
            inventory={inventory}
            medicines={medicines}
            users={users}
            onAddTransaction={handleAddTransaction}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      {/* Dynamic ambient overlays - lightmode vs darkmode subtle accents */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] rounded-full bg-indigo-500/5 dark:bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] rounded-full bg-emerald-500/4 dark:bg-emerald-500/5 blur-[100px] pointer-events-none" />

      {/* Primary Shell Container */}
      <div className="flex relative z-10 min-h-screen">
        
        {/* SIDEBAR NAVIGATION - Modern floating bento aesthetics */}
        <aside 
          className={`hidden md:flex flex-col justify-between p-5 border-r border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/80 backdrop-blur-md sticky top-0 h-screen transition-all duration-300 ${sidebarExpanded ? 'w-64' : 'w-20'}`}
        >
          <div className="space-y-8">
            {/* Sidebar Branding Header */}
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-500/20">
                <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              
              <AnimatePresence>
                {sidebarExpanded && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="min-w-0"
                  >
                    <p className="font-display font-bold text-slate-900 dark:text-white leading-none">Pet Nestify</p>
                    <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-0.5">Dare to Care</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Menu Items lists */}
            <nav className="space-y-1.5">
              {[
                { tab: 'dashboard', label: 'Dashboard', icon: <Activity className="w-4.5 h-4.5" /> },
                { tab: 'animals', label: 'Animals Shelter', icon: <Heart className="w-4.5 h-4.5" /> },
                { tab: 'users', label: 'Adopters Base', icon: <Users className="w-4.5 h-4.5" /> },
                { tab: 'inventory', label: 'Food Inventory', icon: <Boxes className="w-4.5 h-4.5" /> },
                { tab: 'doctors', label: 'Veterinarians', icon: <BriefcaseMedical className="w-4.5 h-4.5" /> },
                { tab: 'medicines', label: 'Medicines', icon: <Pill className="w-4.5 h-4.5" /> },
                { tab: 'transactions', label: 'Revenue Hub', icon: <Coins className="w-4.5 h-4.5" /> },
              ].map((item) => {
                const isActive = activeTab === item.tab;
                return (
                  <button
                    key={item.tab}
                    onClick={() => setActiveTab(item.tab as ActiveTab)}
                    className={`w-full flex items-center gap-3.5 py-3 px-3.5 rounded-xl text-sm font-semibold transition-all relative group cursor-pointer ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'}`}
                  >
                    <div className="flex-none">{item.icon}</div>
                    
                    {sidebarExpanded && (
                      <span className="truncate">{item.label}</span>
                    )}

                    {!isActive && !sidebarExpanded && (
                      <div className="absolute left-16 bg-slate-900 text-white text-xs px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none whitespace-nowrap">
                        {item.label}
                      </div>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer Controls / Collapse option */}
          <div className="space-y-4">
            <button 
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="w-full hidden md:flex items-center justify-center p-2.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 font-semibold cursor-pointer"
            >
              {sidebarExpanded ? "Collapse Sidebar" : "→"}
            </button>
          </div>
        </aside>

        {/* MAIN DISPLAY WORKSPACE AND STICKY HEADER */}
        <main className="flex-1 flex flex-col min-w-0">
          
          {/* STICKY HEADER SHELL */}
          <header className="sticky top-0 bg-white/70 dark:bg-slate-950/70 backdrop-blur-lg border-b border-slate-200 dark:border-slate-900 z-30 px-6 py-4 flex items-center justify-between">
            {/* Title / Mobile Menu trigger */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarExpanded(!sidebarExpanded)}
                className="p-1 px-2 md:hidden text-slate-700 dark:text-slate-350 bg-slate-100 dark:bg-slate-900 rounded-lg cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <div className="md:hidden flex items-center gap-2">
                <span className="text-xl">🐾</span>
                <span className="font-display font-extrabold text-sm text-slate-900 dark:text-white">Pet Nestify</span>
              </div>
              
              <div className="hidden md:block">
                <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/10">
                  📍 Premium Shelter Management
                </span>
              </div>
            </div>

            {/* Quick Actions and toggles */}
            <div className="flex items-center gap-4">
              
              {/* Profile Account details */}
              <div className="hidden sm:flex items-center gap-2.5 bg-slate-10 w-max bg-white/40 dark:bg-slate-900/45 px-3.5 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-805">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Welcome, <strong className="text-slate-800 dark:text-white font-bold">admin</strong>
                </span>
              </div>

              {/* Theme Selector Toggle */}
              <button
                onClick={toggleTheme}
                id="theme_support_toggle"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-605 dark:text-slate-350 cursor-pointer shadow-xs active:scale-95"
                title="Toggle System Theme Accent"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                id="panel_logout_btn"
                className="inline-flex items-center gap-2 bg-rose-500/10 dark:bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white px-3.5 py-2.5 sm:px-4 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer border border-rose-550/15"
                title="Exit Workspace Console"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>

          {/* Central responsive container */}
          <div className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
            {/* Mobile quick navigations indicator */}
            <div className="flex md:hidden overflow-x-auto gap-2 pb-4 mb-4 border-b border-slate-250 dark:border-slate-900">
              {[
                { tab: 'dashboard', label: 'Dashboard' },
                { tab: 'animals', label: 'Pets' },
                { tab: 'users', label: 'Adopters' },
                { tab: 'inventory', label: 'Feed' },
                { tab: 'doctors', label: 'Vets' },
                { tab: 'medicines', label: 'Medicines' },
                { tab: 'transactions', label: 'Revenue' },
              ].map(t => (
                <button
                  key={t.tab}
                  onClick={() => setActiveTab(t.tab as ActiveTab)}
                  className={`text-xs font-bold py-1.5 px-3.5 rounded-lg whitespace-nowrap cursor-pointer ${activeTab === t.tab ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Layout Page Switch wrapper */}
            <PageWrapper id={activeTab}>
              {renderActiveView()}
            </PageWrapper>
          </div>
        </main>
      </div>
    </div>
  );
}
