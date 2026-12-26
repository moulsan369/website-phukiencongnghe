const CART_KEY = "PK_CART_ITEMS";
const COMPARE_KEY = "PK_COMPARE_ITEMS";
const THEME_KEY = "PK_THEME_MODE";

// --- QUẢN LÝ GIAO DIỆN SÁNG / TỐI ---
export function getSavedTheme() {
  return localStorage.getItem(THEME_KEY) || "light";
}

export function setSavedTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.setAttribute("data-bs-theme", theme);
}

// --- QUẢN LÝ GIỎ HÀNG ---
export function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
}

export function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("storageUpdated"));
}

export function addToCart(product, qty = 1, variant = "") {
  const cart = getCart();
  const safeQty = Math.max(1, Number(qty) || 1);
  const existing = cart.find(item => item.id === product.id && (item.variant || "") === variant);
  if (existing) {
    existing.qty = Math.min(existing.qty + safeQty, product.stock || 99);
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      variant,
      price: product.price,
      image: product.images?.[0] || "",
      stock: product.stock || 10,
      qty: Math.min(safeQty, product.stock || 99)
    });
  }
  saveCart(cart);
}

export function updateCartQty(productId, newQty, variant = "") {
  let cart = getCart();
  const match = i => i.id === productId && (variant === "" || (i.variant || "") === variant);
  if (newQty <= 0) {
    cart = cart.filter(i => !match(i));
  } else {
    cart = cart.map(i => (match(i) ? { ...i, qty: Math.min(Number(newQty), i.stock || 99) } : i));
  }
  saveCart(cart);
}

export function removeFromCart(productId, variant = "") {
  const match = i => i.id === productId && (variant === "" || (i.variant || "") === variant);
  saveCart(getCart().filter(i => !match(i)));
}

export function clearCart() {
  saveCart([]);
}

export function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

// --- QUẢN LÝ SO SÁNH (RÀNG BUỘC 2-4 SP CÙNG DANH MỤC CON) ---
export function getCompareList() {
  return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
}

export function toggleCompareProduct(product) {
  const list = getCompareList();
  const exists = list.some(p => p.id === product.id);
  if (exists) {
    const updated = list.filter(p => p.id !== product.id);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("storageUpdated"));
    return { ok: true, action: "removed", message: "Đã bỏ khỏi danh sách so sánh." };
  }
  if (list.length >= 4) {
    return { ok: false, message: "Chỉ được so sánh tối đa 4 sản phẩm cùng lúc." };
  }
  if (list.length > 0 && list[0].subCategory !== product.subCategory) {
    return {
      ok: false,
      message: "Chỉ có thể so sánh các sản phẩm thuộc cùng một danh mục con!"
    };
  }
  list.push(product);
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("storageUpdated"));
  return { ok: true, action: "added", message: "Đã thêm vào danh sách so sánh." };
}

export function clearCompareList() {
  localStorage.removeItem(COMPARE_KEY);
  window.dispatchEvent(new CustomEvent("storageUpdated"));
}
