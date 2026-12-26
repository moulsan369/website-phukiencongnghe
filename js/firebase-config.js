import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, getDocs, getDoc, doc, addDoc,
  writeBatch, query, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { DEVICES_SEED, PRODUCTS_SEED } from "./seed-data.js";

// Thay bằng cấu hình thật lấy từ Firebase Project Settings
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== "YOUR_API_KEY" &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID"
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = app ? getFirestore(app) : null;

// Khóa chống chạy trùng khi trang gọi song song nhiều hàm fetch
let seedPromise = null;

async function runAutoSeed() {
  if (!db) return false;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [prodCheck, devCheck] = await Promise.all([
          getDocs(query(collection(db, "products"), limit(1))),
          getDocs(query(collection(db, "devices"), limit(1)))
        ]);

        if (!prodCheck.empty && !devCheck.empty) return false;

        const batch = writeBatch(db);
        if (devCheck.empty) {
          DEVICES_SEED.forEach(({ id, ...deviceData }) => {
            batch.set(doc(db, "devices", id), deviceData);
          });
        }
        if (prodCheck.empty) {
          PRODUCTS_SEED.forEach(({ id, ...productData }) => {
            batch.set(doc(db, "products", id), productData);
          });
        }

        await batch.commit();
        console.log("✅ Web đã tự động thiết lập xong dữ liệu mẫu lên Firestore!");
        return true;
      } catch (err) {
        console.warn("⚠️ Bỏ qua auto-seed (có thể đã khóa quyền ghi trên Rules):", err.message);
        return false;
      } finally {
        seedPromise = null;
      }
    })();
  }
  return seedPromise;
}

export async function fetchAllProducts() {
  if (!db) {
    console.info("ℹ️ Chế độ xem trước cục bộ (chưa dán firebaseConfig): Đang dùng dữ liệu từ js/seed-data.js");
    return structuredClone(PRODUCTS_SEED);
  }
  try {
    let snap = await getDocs(collection(db, "products"));
    if (snap.empty && (await runAutoSeed())) {
      snap = await getDocs(collection(db, "products"));
    }
    return snap.empty ? structuredClone(PRODUCTS_SEED) : snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn("⚠️ Không đọc được Firestore, tạm hiển thị dữ liệu mẫu:", err.message);
    return structuredClone(PRODUCTS_SEED);
  }
}

export async function fetchProductById(productId) {
  if (!db) {
    return structuredClone(PRODUCTS_SEED.find(p => p.id === productId) || null);
  }
  try {
    let snap = await getDoc(doc(db, "products", productId));
    if (!snap.exists() && (await runAutoSeed())) {
      snap = await getDoc(doc(db, "products", productId));
    }
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    console.warn("⚠️ Không đọc được Firestore, tạm hiển thị dữ liệu mẫu:", err.message);
    return structuredClone(PRODUCTS_SEED.find(p => p.id === productId) || null);
  }
}

export async function fetchAllDevices() {
  if (!db) {
    return structuredClone(DEVICES_SEED);
  }
  try {
    let snap = await getDocs(collection(db, "devices"));
    if (snap.empty && (await runAutoSeed())) {
      snap = await getDocs(collection(db, "devices"));
    }
    return snap.empty ? structuredClone(DEVICES_SEED) : snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn("⚠️ Không đọc được Firestore, tạm hiển thị dữ liệu mẫu:", err.message);
    return structuredClone(DEVICES_SEED);
  }
}

export async function createOrderRecord(orderPayload) {
  const safeOrder = {
    items: orderPayload.items.map(i => ({
      id: i.id,
      name: i.name,
      variant: i.variant || "",
      price: Number(i.price),
      qty: Number(i.qty)
    })),
    totalAmount: Number(orderPayload.totalAmount),
    paymentMethod: orderPayload.paymentMethod, // GOOGLE_PAY_TEST | APPLE_PAY_SIMULATED | COD
    shippingInfo: orderPayload.shippingInfo || {},
    status: orderPayload.status || "CONFIRMED",
    createdAt: db ? serverTimestamp() : new Date().toISOString()
  };

  if (!db) {
    const demoId = "DEMO-" + Date.now().toString(36).toUpperCase();
    console.info("ℹ️ Chế độ Demo cục bộ — Đơn hàng giả lập:", demoId, safeOrder);
    return demoId;
  }

  const docRef = await addDoc(collection(db, "orders"), safeOrder);
  return docRef.id;
}
