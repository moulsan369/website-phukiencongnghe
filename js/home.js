import { fetchAllProducts } from "./firebase-config.js";
import { CATEGORIES } from "./constants.js";
import { addToCart, toggleCompareProduct } from "./storage.js";
import {
  initSharedLayout, renderProductCardHTML, showToast, startCountdownTickers
} from "./components.js";

initSharedLayout();

// Render lưới Mua sắm theo danh mục (5 danh mục cha + danh mục con phổ biến)
const catContainer = document.getElementById("home-categories");
catContainer.innerHTML = CATEGORIES.map(c => `
  <div class="col-6 col-sm-4 col-lg">
    <a href="./catalog.html?cat=${c.slug}" class="category-tile h-100">
      <i class="bi ${c.icon || "bi-grid"}"></i>
      <span>${c.name}</span>
      <small class="text-muted fw-normal" style="font-size:0.72rem">${c.subs.length} nhóm sản phẩm</small>
    </a>
  </div>
`).join("");

let allProducts = [];

async function initHome() {
  allProducts = await fetchAllProducts();
  renderSection("grid-sale", "sale", { limit: 8, showCountdown: true });
  renderSection("grid-new", "new", { limit: 4, showCountdown: false });
  renderSection("grid-bestseller", "bestseller", { limit: 4, showCountdown: false });
  startCountdownTickers();
}

function renderSection(containerId, tagKey, { limit = 4, showCountdown = false } = {}) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const filtered = allProducts.filter(p => p.tags?.includes(tagKey)).slice(0, limit);
  box.innerHTML = filtered.length
    ? filtered.map(p => renderProductCardHTML(p, { showCountdown })).join("")
    : `<div class="col-12"><p class="text-muted small">Đang cập nhật sản phẩm...</p></div>`;
}

document.addEventListener("click", e => {
  const addBtn = e.target.closest(".btn-add-cart");
  const cmpBtn = e.target.closest(".btn-toggle-compare");

  if (addBtn) {
    const prod = allProducts.find(p => p.id === addBtn.dataset.id);
    if (prod && prod.stock > 0) {
      addToCart(prod, 1, prod.colors?.[0] || "");
      showToast(`Đã thêm "${prod.name}" vào giỏ hàng`, "success");
    }
  }

  if (cmpBtn) {
    const prod = allProducts.find(p => p.id === cmpBtn.dataset.id);
    if (prod) {
      const res = toggleCompareProduct(prod);
      showToast(res.message, res.ok ? "info" : "warning");
    }
  }
});

initHome();
