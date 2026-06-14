export interface Animal {
  id: string;
  name: string;
  type: 'Dogs' | 'Cats' | 'Birds' | 'Fish' | 'Mice' | 'Pigeons' | 'Parrots';
  breed: string;
  color: string;
  age: string;
  price: number;
  healthCondition: string;
  eyeColor: string;
  imageUrl: string;
  isFancy: boolean;
  status: 'Available' | 'Sold';
  soldTo?: string; // User ID
  soldDate?: string;
  soldAt?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  purchasesCount: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: string; // e.g., "Food", "Accessory"
  quantity: number;
  price: number;
  description: string;
  forAnimalTypes: string[]; // e.g., ["Dogs", "Cats"]
}

export interface Doctor {
  id: string;
  name: string;
  imageUrl: string;
  isAvailable: boolean;
  timingFrom: string;
  timingTo: string;
  address: string;
  phone: string;
  specialization: string;
  gender: 'Male' | 'Female';
  description: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  price: number;
  targetAnimals: string[];
  description: string;
}

export interface Transaction {
  id: string;
  type: 'Adoption' | 'Food' | 'Medicine';
  itemId: string; // ID of the sold/transacted entity
  itemName: string; // Saved name of item
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  buyerId?: string; // Optional (associated user ID)
  buyerName?: string; // Optional buyer name (for display)
  date: string; // ISO Date YYYY-MM-DD
  timestamp: number; // Unix Epoch timestamp (ms)
}

export type ActiveTab = 'dashboard' | 'animals' | 'users' | 'inventory' | 'doctors' | 'medicines' | 'transactions';
