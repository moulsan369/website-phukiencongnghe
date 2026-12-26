import { fetchAllProducts, fetchAllDevices } from "./firebase-config.js";
import { CATEGORIES } from "./constants.js";
import { addToCart, toggleCompareProduct } from "./storage.js";
import { initSharedLayout, renderProductCardHTML, showToast } from "./components.js";

initSharedLayout();

let products = [];
let devices = [];

const els = {
  q: document.getElementById("filter-q"),
  cat: document.getElementById("filter-cat"),
  sub: document.getElementById("filter-sub"),
  tag: document.getElementById("filter-tag"),
  price: document.getElementById("filter-price"),
  brand: document.getElementById("filter-brand"),
  device: document.getElementById("filter-device"),
  port: document.getElementById("filter-port"),
  power: document.getElementById("filter-power"),
  stock: document.getElementById("filter-stock"),
  grid: document.getElementById("catalog-grid"),
  count: document.getElementById("result-count")
};

async function initCatalog() {
  [products, devices] = await Promise.all([fetchAllProducts(), fetchAllDevices()]);

  CATEGORIES.forEach(c => els.cat.insertAdjacentHTML("beforeend", `<option value="${c.slug}">${c.name}</option>`));
  [...new Set(products.map(p => p.brand).filter(Boolean))].forEach(b =>
    els.brand.insertAdjacentHTML("beforeend", `<option value="${b}">${b}</option>`)
  );
  devices.forEach(d => els.device.insertAdjacentHTML("beforeend", `<option value="${d.id}">${d.name}</option>`));

  // Đọc tham số URL từ Trang chủ, Header Search hoặc Bộ sưu tập
  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) els.q.value = params.get("q");
  if (params.get("cat")) els.cat.value = params.get("cat");
  populateSubCategories();
  if (params.get("sub")) els.sub.value = params.get("sub");
  if (params.get("tag")) els.tag.value = params.get("tag");
  if (params.get("device")) els.device.value = params.get("device");
  if (params.get("power")) els.power.value = params.get("power");

  applyProductFilters();
}

function populateSubCategories() {
  const selectedCat = CATEGORIES.find(c => c.slug === els.cat.value);
  els.sub.innerHTML = `<option value="">Tất cả danh mục con</option>`;
  const subs = selectedCat ? selectedCat.subs : CATEGORIES.flatMap(c => c.subs);
  subs.forEach(s => els.sub.insertAdjacentHTML("beforeend", `<option value="${s.slug}">${s.name}</option>`));
}

function applyProductFilters() {
  const keyword = els.q.value.trim().toLowerCase();
  const maxPrice = Number(els.price.value) || Infinity;
  const minPower = Number(els.power.value) || 0;

  const result = products.filter(p => {
    if (keyword && !p.name.toLowerCase().includes(keyword) && !p.brand.toLowerCase().includes(keyword)) return false;
    if (els.cat.value && p.category !== els.cat.value) return false;
    if (els.sub.value && p.subCategory !== els.sub.value) return false;
    if (els.tag.value && !(p.tags || []).includes(els.tag.value)) return false;
    if (p.price > maxPrice) return false;
    if (els.brand.value && p.brand !== els.brand.value) return false;
    if (els.device.value && !(p.compatibleDevices || []).includes(els.device.value)) return false;
    if (els.port.value && p.ruleAttrs?.port !== els.port.value) return false;
    if (minPower > 0 && (Number(p.ruleAttrs?.powerW) || 0) < minPower) return false;
    if (els.stock.checked && (Number(p.stock) || 0) <= 0) return false;
    return true;
  });

  els.count.textContent = `Tìm thấy ${result.length} sản phẩm phù hợp`;
  els.grid.innerHTML = result.length
    ? result.map(p => renderProductCardHTML(p)).join("")
    : `<div class="col-12"><div class="detail-panel p-4 text-center text-muted">Không có sản phẩm khớp với bộ lọc hiện tại.</div></div>`;
}

els.cat.addEventListener("change", () => { populateSubCategories(); applyProductFilters(); });
["q", "sub", "tag", "price", "brand", "device", "port", "power", "stock"].forEach(k =>
  els[k].addEventListener("input", applyProductFilters)
);

document.getElementById("btn-reset-filter").onclick = () => {
  Object.values(els).forEach(el => { if (el.tagName === "SELECT" || el.tagName === "INPUT") el.value = ""; });
  els.power.value = "0";
  els.stock.checked = true;
  populateSubCategories();
  applyProductFilters();
};

document.addEventListener("click", e => {
  const addBtn = e.target.closest(".btn-add-cart");
  const cmpBtn = e.target.closest(".btn-toggle-compare");
  if (addBtn) {
    const prod = products.find(p => p.id === addBtn.dataset.id);
    if (prod && prod.stock > 0) {
      addToCart(prod, 1, prod.colors?.[0] || "");
      showToast(`Đã thêm "${prod.name}" vào giỏ`, "success");
    }
  }
  if (cmpBtn) {
    const prod = products.find(p => p.id === cmpBtn.dataset.id);
    if (prod) {
      const res = toggleCompareProduct(prod);
      showToast(res.message, res.ok ? "info" : "warning");
    }
  }
});

initCatalog();
