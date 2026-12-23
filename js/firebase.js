import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { SEED_PRODUCTS, SEED_DEVICES } from "./seed-data.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAHrKOdo9fA9PyUeNXDaRrxHv2YCez7CUI",
  authDomain: "website-phukiencongnghe.firebaseapp.com",
  projectId: "website-phukiencongnghe",
  storageBucket: "website-phukiencongnghe.firebasestorage.app",
  messagingSenderId: "942159880357",
  appId: "1:942159880357:web:555d5f52e154369050ad4c"
};

export const isFirebaseConfigured = () =>
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";

let db = null;
if (isFirebaseConfigured()) {
  try {
    const app = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
  } catch (err) {
    console.warn("Không thể khởi tạo Firebase, chuyển sang dữ liệu mẫu cục bộ:", err);
  }
}

export async function fetchProducts() {
  if (!db) return SEED_PRODUCTS;
  try {
    const snap = await getDocs(collection(db, "products"));
    if (snap.empty) return SEED_PRODUCTS;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn("Lỗi đọc collection products, dùng dữ liệu mẫu:", err);
    return SEED_PRODUCTS;
  }
}

export async function fetchDevices() {
  if (!db) return SEED_DEVICES;
  try {
    const snap = await getDocs(collection(db, "devices"));
    if (snap.empty) return SEED_DEVICES;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn("Lỗi đọc collection devices, dùng dữ liệu mẫu:", err);
    return SEED_DEVICES;
  }
}

/**
 * Tạo đơn hàng trên Firestore (chỉ create, không read lại vì Security Rules chặn đọc orders).
 * Tuyệt đối không lưu số thẻ PAN, CVV hay token thanh toán.
 */
export async function createOrder({ items, totalAmount, paymentMethod, status, shippingInfo }) {
  const safeOrder = {
    items: items.map((it) => ({
      productId: it.id,
      name: it.name,
      price: Number(it.price),
      qty: Number(it.qty)
    })),
    totalAmount: Number(totalAmount),
    paymentMethod: String(paymentMethod),
    status: String(status),
    shippingInfo: {
      receiverName: shippingInfo?.name || "Khách Demo",
      phone: shippingInfo?.phone || "0900000000",
      email: shippingInfo?.email || "demo@example.com",
      address: shippingInfo?.address || "Địa chỉ giả lập phục vụ đồ án"
    }
  };

  if (!db) {
    const localId = "DEMO-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    return { orderId: localId, source: "local-demo", ...safeOrder, createdAtIso: new Date().toISOString() };
  }

  const docRef = await addDoc(collection(db, "orders"), {
    ...safeOrder,
    createdAt: serverTimestamp()
  });

  return {
    orderId: docRef.id,
    source: "firestore",
    ...safeOrder,
    createdAtIso: new Date().toISOString()
  };
}

/**
 * Chạy 1 lần trong DevTools Console (seedFirestoreDemo()) khi Firestore còn ở Test Mode
 * để đẩy sản phẩm và thiết bị mẫu lên, trước khi áp dụng Security Rules khóa quyền ghi.
 */
window.seedFirestoreDemo = async function () {
  if (!db) {
    alert("Bạn chưa điền FIREBASE_CONFIG trong js/firebase.js!");
    return;
  }
  try {
    for (const p of SEED_PRODUCTS) {
      const { id, ...data } = p;
      await setDoc(doc(db, "products", id), data);
    }
    for (const d of SEED_DEVICES) {
      const { id, ...data } = d;
      await setDoc(doc(db, "devices", id), data);
    }
    alert("Đã nạp xong products và devices! Bây giờ hãy cập nhật Security Rules khóa quyền ghi.");
  } catch (err) {
    console.error(err);
    alert("Nạp dữ liệu thất bại: " + err.message);
  }
};