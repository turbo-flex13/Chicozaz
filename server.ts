import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { STORE_INFO, PRODUCTS, REVIEWS } from "./src/data";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  deleteDoc 
} from "firebase/firestore";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const DB_FILE = path.join(process.cwd(), "db.json");

interface DBStructure {
  storeInfo: typeof STORE_INFO & { adminPassword?: string };
  products: any[];
  reviews: any[];
  orders: any[];
}

// Standard fallback local database functions
function loadLocalDB(): DBStructure {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (!parsed.storeInfo) parsed.storeInfo = STORE_INFO;
      if (!parsed.storeInfo.adminPassword) parsed.storeInfo.adminPassword = "admin";
      if (!parsed.products) parsed.products = PRODUCTS;
      if (!parsed.reviews) parsed.reviews = REVIEWS;
      if (!parsed.orders) parsed.orders = [];
      return parsed;
    } catch (e) {
      console.error("Failed to parse db.json, using defaults", e);
    }
  }

  const initialDB: DBStructure = {
    storeInfo: { ...STORE_INFO, adminPassword: "admin" },
    products: PRODUCTS,
    reviews: REVIEWS,
    orders: []
  };

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write initial db.json", e);
  }

  return initialDB;
}

function saveLocalDB(dbData: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save db.json", e);
  }
}

let dbState = loadLocalDB();

// Initialize Firebase SDK
let firebaseApp: any = null;
let db: any = null;
let useFirebase = false;

try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    const firebaseConfig = {
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
      measurementId: config.measurementId || ""
    };
    
    firebaseApp = initializeApp(firebaseConfig);
    if (config.firestoreDatabaseId) {
      db = getFirestore(firebaseApp, config.firestoreDatabaseId);
    } else {
      db = getFirestore(firebaseApp);
    }
    useFirebase = true;
    console.log("🔥 Firebase Firestore connected successfully on database:", config.firestoreDatabaseId || "(default)");
  } else {
    console.warn("⚠️ firebase-applet-config.json not found, using local db.json fallback");
  }
} catch (e) {
  console.error("❌ Failed to initialize Firebase:", e);
}

// Seeding and storage helpers
async function getStoreInfo() {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "settings", "storeInfo");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        const defaultInfo = { ...STORE_INFO, adminPassword: "admin" };
        await setDoc(docRef, defaultInfo);
        return defaultInfo;
      }
    } catch (e) {
      console.error("Error getting storeInfo from Firestore:", e);
    }
  }
  return dbState.storeInfo;
}

async function updateStoreInfo(info: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "settings", "storeInfo");
      await setDoc(docRef, info, { merge: true });
      return;
    } catch (e) {
      console.error("Error updating storeInfo in Firestore:", e);
      throw e;
    }
  }
  dbState.storeInfo = info;
  saveLocalDB(dbState);
}

async function getProducts() {
  if (useFirebase && db) {
    try {
      const colRef = collection(db, "products");
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list: any[] = [];
        snap.forEach(docSnap => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        return list;
      } else {
        // If products are empty, check if storeInfo already exists.
        // If storeInfo exists, it means the store is initialized and the user deleted all products intentionally.
        const infoDocRef = doc(db, "settings", "storeInfo");
        const infoSnap = await getDoc(infoDocRef);
        if (infoSnap.exists()) {
          return [];
        }

        console.log("🌱 Seeding default products to Firestore...");
        for (const prod of PRODUCTS) {
          const docRef = doc(db, "products", prod.id);
          await setDoc(docRef, prod);
        }
        return PRODUCTS;
      }
    } catch (e) {
      console.error("Error getting products from Firestore:", e);
      throw e;
    }
  }
  return dbState.products;
}

async function addProduct(prod: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "products", prod.id);
      await setDoc(docRef, prod);
      return;
    } catch (e) {
      console.error("Error adding product to Firestore:", e);
      throw e;
    }
  }
  dbState.products.unshift(prod);
  saveLocalDB(dbState);
}

async function updateProduct(id: string, prod: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "products", id);
      await setDoc(docRef, prod, { merge: true });
      return;
    } catch (e) {
      console.error("Error updating product in Firestore:", e);
      throw e;
    }
  }
  const index = dbState.products.findIndex(p => p.id === id);
  if (index !== -1) {
    dbState.products[index] = { ...dbState.products[index], ...prod };
    saveLocalDB(dbState);
  }
}

async function deleteProduct(id: string) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "products", id);
      await deleteDoc(docRef);
      return;
    } catch (e) {
      console.error("Error deleting product from Firestore:", e);
      throw e;
    }
  }
  dbState.products = dbState.products.filter(p => p.id !== id);
  saveLocalDB(dbState);
}

async function getReviews() {
  if (useFirebase && db) {
    try {
      const colRef = collection(db, "reviews");
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list: any[] = [];
        snap.forEach(docSnap => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        return list.sort((a, b) => b.id.localeCompare(a.id));
      } else {
        console.log("🌱 Seeding default reviews to Firestore...");
        for (const rev of REVIEWS) {
          const docRef = doc(db, "reviews", rev.id);
          await setDoc(docRef, rev);
        }
        return REVIEWS;
      }
    } catch (e) {
      console.error("Error getting reviews from Firestore:", e);
      throw e;
    }
  }
  return dbState.reviews;
}

async function addReview(rev: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "reviews", rev.id);
      await setDoc(docRef, rev);
      return;
    } catch (e) {
      console.error("Error adding review to Firestore:", e);
      throw e;
    }
  }
  dbState.reviews.unshift(rev);
  saveLocalDB(dbState);
}

async function updateReview(id: string, rev: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "reviews", id);
      await setDoc(docRef, rev, { merge: true });
      return;
    } catch (e) {
      console.error("Error updating review in Firestore:", e);
      throw e;
    }
  }
  const index = dbState.reviews.findIndex(r => r.id === id);
  if (index !== -1) {
    dbState.reviews[index] = { ...dbState.reviews[index], ...rev };
    saveLocalDB(dbState);
  }
}

async function deleteReview(id: string) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "reviews", id);
      await deleteDoc(docRef);
      return;
    } catch (e) {
      console.error("Error deleting review from Firestore:", e);
      throw e;
    }
  }
  dbState.reviews = dbState.reviews.filter(r => r.id !== id);
  saveLocalDB(dbState);
}

async function getOrders() {
  if (useFirebase && db) {
    try {
      const colRef = collection(db, "orders");
      const snap = await getDocs(colRef);
      const list: any[] = [];
      snap.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      return list.sort((a, b) => b.id.localeCompare(a.id));
    } catch (e) {
      console.error("Error getting orders from Firestore:", e);
      throw e;
    }
  }
  return dbState.orders;
}

async function addOrder(order: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "orders", order.id);
      await setDoc(docRef, order);
      return;
    } catch (e) {
      console.error("Error adding order to Firestore:", e);
      throw e;
    }
  }
  dbState.orders.unshift(order);
  saveLocalDB(dbState);
}

async function updateOrder(id: string, order: any) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "orders", id);
      await setDoc(docRef, order, { merge: true });
      return;
    } catch (e) {
      console.error("Error updating order in Firestore:", e);
      throw e;
    }
  }
  const index = dbState.orders.findIndex(o => o.id === id);
  if (index !== -1) {
    dbState.orders[index] = { ...dbState.orders[index], ...order };
    saveLocalDB(dbState);
  }
}

async function deleteOrder(id: string) {
  if (useFirebase && db) {
    try {
      const docRef = doc(db, "orders", id);
      await deleteDoc(docRef);
      return;
    } catch (e) {
      console.error("Error deleting order from Firestore:", e);
      throw e;
    }
  }
  dbState.orders = dbState.orders.filter(o => o.id !== id);
  saveLocalDB(dbState);
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Full DB State
app.get("/api/db", async (req, res) => {
  try {
    const storeInfo = await getStoreInfo();
    const products = await getProducts();
    const reviews = await getReviews();
    const orders = await getOrders();
    res.json({ storeInfo, products, reviews, orders });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Admin Login
app.post("/api/admin/login", async (req, res) => {
  const { password } = req.body;
  const storeInfo = await getStoreInfo();
  const currentPassword = storeInfo.adminPassword || "admin";
  if (password === currentPassword) {
    res.json({ success: true, token: "admin-session-token-valid-chic-zaz" });
  } else {
    res.status(401).json({ success: false, message: "Incorrect password" });
  }
});

// Store Settings
app.get("/api/store", async (req, res) => {
  const storeInfo = await getStoreInfo();
  res.json(storeInfo);
});

app.put("/api/store", async (req, res) => {
  const storeInfo = await getStoreInfo();
  const updated = { ...storeInfo, ...req.body };
  await updateStoreInfo(updated);
  res.json({ success: true, storeInfo: updated });
});

// Products Management
app.get("/api/products", async (req, res) => {
  const products = await getProducts();
  res.json(products);
});

app.post("/api/products", async (req, res) => {
  try {
    const newProduct = req.body;
    if (!newProduct.id) {
      newProduct.id = newProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") + "-" + Date.now().toString().slice(-4);
    }
    
    if (!newProduct.images) newProduct.images = [newProduct.image || ""];
    if (!newProduct.colors) newProduct.colors = [];
    if (!newProduct.sizes) newProduct.sizes = [];
    if (!newProduct.details) newProduct.details = [];
    if (!newProduct.arabicDetails) newProduct.arabicDetails = [];

    await addProduct(newProduct);
    res.status(201).json({ success: true, product: newProduct });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedProduct = req.body;
    const products = await getProducts();
    const exists = products.some(p => p.id === id);
    if (exists) {
      await updateProduct(id, updatedProduct);
      res.json({ success: true, product: updatedProduct });
    } else {
      res.status(404).json({ success: false, message: "Product not found" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const products = await getProducts();
    const exists = products.some(p => p.id === id);
    if (exists) {
      await deleteProduct(id);
      res.json({ success: true });
    } else {
      res.status(404).json({ success: false, message: "Product not found" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// Reviews Management
app.get("/api/reviews", async (req, res) => {
  const reviews = await getReviews();
  res.json(reviews);
});

app.post("/api/reviews", async (req, res) => {
  const newReview = req.body;
  if (!newReview.id) {
    newReview.id = "rev-" + Date.now();
  }
  if (!newReview.date) {
    newReview.date = new Date().toISOString().split("T")[0];
  }
  await addReview(newReview);
  res.status(201).json({ success: true, review: newReview });
});

app.put("/api/reviews/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const reviews = await getReviews();
  const exists = reviews.some(r => r.id === id);
  if (exists) {
    await updateReview(id, updatedData);
    res.json({ success: true, review: updatedData });
  } else {
    res.status(404).json({ success: false, message: "Review not found" });
  }
});

app.delete("/api/reviews/:id", async (req, res) => {
  const { id } = req.params;
  const reviews = await getReviews();
  const exists = reviews.some(r => r.id === id);
  if (exists) {
    await deleteReview(id);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Review not found" });
  }
});

// Orders Management
app.get("/api/orders", async (req, res) => {
  const orders = await getOrders();
  res.json(orders);
});

app.post("/api/orders", async (req, res) => {
  const newOrder = req.body;
  if (!newOrder.id) {
    newOrder.id = "ord-" + Math.floor(1000 + Math.random() * 9000);
  }
  if (!newOrder.date) {
    newOrder.date = new Date().toISOString().split("T")[0];
  }
  if (!newOrder.status) {
    newOrder.status = "pending";
  }
  await addOrder(newOrder);
  res.status(201).json({ success: true, order: newOrder });
});

app.put("/api/orders/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const orders = await getOrders();
  const exists = orders.some(o => o.id === id);
  if (exists) {
    await updateOrder(id, updatedData);
    res.json({ success: true, order: updatedData });
  } else {
    res.status(404).json({ success: false, message: "Order not found" });
  }
});

app.delete("/api/orders/:id", async (req, res) => {
  const { id } = req.params;
  const orders = await getOrders();
  const exists = orders.some(o => o.id === id);
  if (exists) {
    await deleteOrder(id);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Order not found" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
