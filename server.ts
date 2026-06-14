import express from "express";
import path from "path";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";

const app = express();
const PORT = 3000;

// Express JSON parsing middlewares
app.use(express.json());

// Firebase Configuration from user
const firebaseConfig = {
  apiKey: "AIzaSyBl8jtAJleWKtqi4y-7fTppNvBrpbe5w0M",
  authDomain: "pet-nestify.firebaseapp.com",
  projectId: "pet-nestify",
  storageBucket: "pet-nestify.firebasestorage.app",
  messagingSenderId: "38614395328",
  appId: "1:38614395328:web:e932a2520dc52cfbc04025",
  measurementId: "G-RCQH8YZE39"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// Helper to fetch collection data
async function getCollectionData(collectionName: string) {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const data: any[] = [];
    querySnapshot.forEach((doc) => {
      data.push({ ...doc.data(), id: doc.id });
    });
    return data;
  } catch (error) {
    console.error(`Error loading collection ${collectionName}:`, error);
    return [];
  }
}

// A unified dump of full database state
async function getDBState() {
  const [animals, users, inventory, doctors, medicines, transactions] = await Promise.all([
    getCollectionData("animals"),
    getCollectionData("users"),
    getCollectionData("inventory"),
    getCollectionData("doctors"),
    getCollectionData("medicines"),
    getCollectionData("transactions")
  ]);
  return { animals, users, inventory, doctors, medicines, transactions };
}

// ------------------------------------------------------------
// API Endpoints
// ------------------------------------------------------------

app.get("/api/state", async (req, res) => {
  try {
    const state = await getDBState();
    res.json(state);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Animals Routing
app.post("/api/animals", async (req, res) => {
  try {
    const id = 'a_' + Date.now().toString();
    const newAnimal = {
      id,
      ...req.body,
      status: 'Available'
    };
    await setDoc(doc(db, "animals", id), newAnimal);
    res.status(201).json(newAnimal);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/animals/:id", async (req, res) => {
  try {
    const animalId = req.params.id;
    const ref = doc(db, "animals", animalId);
    await setDoc(ref, req.body, { merge: true });
    const snap = await getDoc(ref);
    if (snap.exists()) {
      res.json(snap.data());
    } else {
      res.status(404).json({ error: "Animal not found" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/animals/:id", async (req, res) => {
  try {
    await deleteDoc(doc(db, "animals", req.params.id));
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Users/Adopters Routing
app.post("/api/users", async (req, res) => {
  try {
    const id = 'u_' + Date.now().toString();
    const newUser = {
      id,
      purchasesCount: 0,
      ...req.body
    };
    await setDoc(doc(db, "users", id), newUser);
    res.status(201).json(newUser);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const ref = doc(db, "users", userId);
    await setDoc(ref, req.body, { merge: true });
    const snap = await getDoc(ref);
    if (snap.exists()) {
      res.json(snap.data());
    } else {
      res.status(404).json({ error: "User profile not found" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Inventory Routing
app.post("/api/inventory", async (req, res) => {
  try {
    const id = 'i_' + Date.now().toString();
    const newItem = {
      id,
      ...req.body
    };
    await setDoc(doc(db, "inventory", id), newItem);
    res.status(201).json(newItem);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/inventory/:id", async (req, res) => {
  try {
    const itemId = req.params.id;
    const ref = doc(db, "inventory", itemId);
    await setDoc(ref, req.body, { merge: true });
    const snap = await getDoc(ref);
    if (snap.exists()) {
      res.json(snap.data());
    } else {
      res.status(404).json({ error: "Inventory item not found" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/inventory/:id", async (req, res) => {
  try {
    await deleteDoc(doc(db, "inventory", req.params.id));
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Doctors/Practitioners Routing
app.post("/api/doctors", async (req, res) => {
  try {
    const id = 'd_' + Date.now().toString();
    const newDoctor = {
      id,
      ...req.body
    };
    await setDoc(doc(db, "doctors", id), newDoctor);
    res.status(201).json(newDoctor);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/doctors/:id", async (req, res) => {
  try {
    const doctorId = req.params.id;
    const ref = doc(db, "doctors", doctorId);
    await setDoc(ref, req.body, { merge: true });
    const snap = await getDoc(ref);
    if (snap.exists()) {
      res.json(snap.data());
    } else {
      res.status(404).json({ error: "Doctor profile not found" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/doctors/:id", async (req, res) => {
  try {
    await deleteDoc(doc(db, "doctors", req.params.id));
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Medicines Routing
app.post("/api/medicines", async (req, res) => {
  try {
    const id = 'm_' + Date.now().toString();
    const newMedicine = {
      id,
      ...req.body
    };
    await setDoc(doc(db, "medicines", id), newMedicine);
    res.status(201).json(newMedicine);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/medicines/:id", async (req, res) => {
  try {
    const medicineId = req.params.id;
    const ref = doc(db, "medicines", medicineId);
    await setDoc(ref, req.body, { merge: true });
    const snap = await getDoc(ref);
    if (snap.exists()) {
      res.json(snap.data());
    } else {
      res.status(404).json({ error: "Medicine not found" });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/medicines/:id", async (req, res) => {
  try {
    await deleteDoc(doc(db, "medicines", req.params.id));
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Transactions Routing
app.post("/api/transactions", async (req, res) => {
  try {
    const id = 'tx_' + (req.body.type === 'Food' ? 'fd_' : req.body.type === 'Medicine' ? 'med_' : 'ad_') + Date.now();
    const newTx = {
      id,
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0],
      ...req.body
    };
    await setDoc(doc(db, "transactions", id), newTx);

    // Apply deductions based on Type
    if (newTx.type === 'Food') {
      const itemRef = doc(db, "inventory", newTx.itemId);
      const itemSnap = await getDoc(itemRef);
      if (itemSnap.exists()) {
        const itemData = itemSnap.data();
        const quantity = Math.max(0, (itemData.quantity || 0) - newTx.quantity);
        await updateDoc(itemRef, { quantity });
      }
    } else if (newTx.type === 'Medicine') {
      const medRef = doc(db, "medicines", newTx.itemId);
      const medSnap = await getDoc(medRef);
      if (medSnap.exists()) {
        const medData = medSnap.data();
        const quantity = Math.max(0, (medData.quantity || 0) - newTx.quantity);
        await updateDoc(medRef, { quantity });
      }
    }

    const state = await getDBState();
    res.status(201).json({ transaction: newTx, state });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default app;

// Static files / Dev environment config
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
