const CART_KEY = "tg_cart_v1";
const COMPARE_KEY = "tg_compare_v1";
const LAST_ORDER_KEY = "tg_last_order_v1";
const SIM_MODE_KEY = "tg_sim_mode_v1";

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(product, qty = 1) {
  if (product.stock <= 0) {
    return { ok: false, message: "Sản phẩm hiện đã hết hàng." };
  }
  const cart = getCart();
  const idx = cart.findIndex((i) => i.id === product.id);
  const currentQty = idx >= 0 ? cart[idx].qty : 0;
  const nextQty = Math.min(product.stock, currentQty + qty);

  if (idx >= 0) {
    cart[idx].qty = nextQty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      subCategory: product.subCategory,
      stock: product.stock,
      qty: nextQty
    });
  }
  saveCart(cart);
  return { ok: true, message: `Đã thêm "${product.name}" vào giỏ hàng.` };
}

export function updateCartQty(productId, qty) {
  let cart = getCart();
  if (qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  } else {
    cart = cart.map((i) =>
      i.id === productId ? { ...i, qty: Math.min(i.stock || 99, qty) } : i
    );
  }
  saveCart(cart);
}

export function removeFromCart(productId) {
  saveCart(getCart().filter((i) => i.id !== productId));
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

// --- Danh sách So sánh (2-4 sản phẩm cùng danh mục con) ---
export function getCompareList() {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY)) || [];
  } catch {
    return [];
  }
}

export function toggleCompareProduct(product) {
  const list = getCompareList();
  const exists = list.some((p) => p.id === product.id);

  if (exists) {
    const updated = list.filter((p) => p.id !== product.id);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
    return { ok: true, active: false, message: "Đã bỏ khỏi danh sách so sánh." };
  }

  if (list.length >= 4) {
    return { ok: false, active: false, message: "Chỉ được so sánh tối đa 4 sản phẩm cùng lúc." };
  }

  if (list.length > 0 && list[0].subCategory !== product.subCategory) {
    return {
      ok: false,
      active: false,
      message: `Chỉ cho phép so sánh sản phẩm cùng danh mục con ("${list[0].subCategory}"). Hãy xóa danh sách so sánh cũ trước.`
    };
  }

  list.push({ id: product.id, name: product.name, subCategory: product.subCategory });
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
  return { ok: true, active: true, message: `Đã chọn "${product.name}" để so sánh.` };
}

export function setCompareListDirect(products) {
  const slim = products.slice(0, 4).map((p) => ({
    id: p.id,
    name: p.name,
    subCategory: p.subCategory
  }));
  localStorage.setItem(COMPARE_KEY, JSON.stringify(slim));
}

export function clearCompareList() {
  localStorage.removeItem(COMPARE_KEY);
}

// --- Kết quả đơn hàng gần nhất (hiển thị ở result.html) ---
export function saveOrderSession(orderResult) {
  sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(orderResult));
}

export function getOrderSession() {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY));
  } catch {
    return null;
  }
}

// --- Chế độ giả lập kịch bản lỗi/không hỗ trợ khi demo thanh toán ---
export function getSimMode() {
  return sessionStorage.getItem(SIM_MODE_KEY) || "normal"; // normal | error | unsupported
}

export function setSimMode(mode) {
  sessionStorage.setItem(SIM_MODE_KEY, mode);
}