import {
  getCart, getCartTotal, updateCartQty, removeFromCart,
  getCompareList, getSavedTheme, setSavedTheme
} from "./storage.js";
import { CATEGORIES, PRODUCT_TAGS } from "./constants.js";

export function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount) || 0) + "₫";
}

export function calcDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/**
 * Bộ đếm ngược Flash Sale tự động (tính đến cuối ngày hôm sau)
 */
export function startCountdownTickers() {
  const getRemaining = () => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(23, 59, 59, 999);
    let diff = Math.max(0, Math.floor((target - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, "0");
    diff %= 3600;
    const m = String(Math.floor(diff / 60)).padStart(2, "0");
    const s = String(diff % 60).padStart(2, "0");
    return { d: "02", h, m, s };
  };

  const updateAll = () => {
    const { d, h, m, s } = getRemaining();
    document.querySelectorAll("[data-countdown='full']").forEach(el => {
      el.innerHTML = `
        <span class="me-1">Còn</span>
        <span class="countdown-box">${d} ngày</span>
        <span class="countdown-box">${h}</span>:
        <span class="countdown-box">${m}</span>:
        <span class="countdown-box">${s}</span>
      `;
    });
    document.querySelectorAll("[data-countdown='mini']").forEach(el => {
      el.textContent = `Còn ${d} ngày ${h}:${m}:${s}`;
    });
  };

  updateAll();
  if (!window.__pkCountdownStarted) {
    window.__pkCountdownStarted = true;
    setInterval(updateAll, 1000);
  }
}

export function initSharedLayout() {
  // Áp dụng giao diện sáng/tối đã lưu
  setSavedTheme(getSavedTheme());

  const headerEl = document.getElementById("app-header");
  const footerEl = document.getElementById("app-footer");

  const categoryMenusHTML = CATEGORIES.map(cat => `
    <li class="nav-item dropdown">
      <a class="nav-link dropdown-toggle" href="./catalog.html?cat=${cat.slug}" role="button" data-bs-toggle="dropdown">
        ${cat.name}
      </a>
      <ul class="dropdown-menu shadow-sm border-0 rounded-3">
        <li><a class="dropdown-item fw-semibold" href="./catalog.html?cat=${cat.slug}">Tất cả ${cat.name}</a></li>
        <li><hr class="dropdown-divider"></li>
        ${cat.subs.map(s => `
          <li><a class="dropdown-item small" href="./catalog.html?cat=${cat.slug}&sub=${s.slug}">${s.name}</a></li>
        `).join("")}
      </ul>
    </li>
  `).join("");

  if (headerEl) {
    headerEl.innerHTML = `
      <!-- Tầng 1: Top Utility Bar kiểu Anker.vn -->
      <div class="top-utility-bar py-1 d-none d-md-block">
        <div class="container d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-3">
            <span><i class="bi bi-telephone-fill text-info me-1"></i>HOTLINE: <strong>1900 6868</strong> (8:00 – 21:00)</span>
            <span class="opacity-50">|</span>
            <a href="./advisor.html"><i class="bi bi-cpu me-1"></i>Kiểm tra tương thích máy</a>
            <a href="./policy.html#security"><i class="bi bi-shield-check me-1"></i>Bảo mật Tokenization</a>
          </div>
          <div class="d-flex align-items-center gap-3">
            <span class="text-info fw-semibold">⚡ Miễn phí ship đơn từ 500k</span>
          </div>
        </div>
      </div>

      <!-- Tầng 2: Main Header (Logo, Search, Dark Mode, Compare, Mini Cart) -->
      <div class="main-navbar sticky-top">
        <div class="container py-2">
          <div class="d-flex align-items-center justify-content-between gap-2 gap-lg-3">
            <a class="brand-logo text-decoration-none" href="./index.html">
              <i class="bi bi-lightning-charge-fill brand-dot"></i>
              <span>TechGear<span class="brand-dot">Pay</span></span>
            </a>

            <form id="global-search-form" class="header-search-box d-none d-md-flex input-group input-group-sm">
              <input type="search" id="global-search-input" class="form-control" placeholder="Tìm củ sạc 65W, cáp USB-C, MagSafe...">
              <button class="btn px-3" type="submit" aria-label="Tìm kiếm"><i class="bi bi-search"></i></button>
            </form>

            <div class="d-flex align-items-center gap-2">
              <button id="btn-theme-toggle" class="btn btn-sm btn-outline-secondary rounded-pill px-2" title="Chuyển giao diện Sáng / Tối">
                <i class="bi ${getSavedTheme() === "dark" ? "bi-sun-fill text-warning" : "bi-moon-stars-fill"}"></i>
              </button>

              <a href="./compare.html" class="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1">
                <i class="bi bi-columns-gap"></i>
                <span class="d-none d-sm-inline">So sánh</span>
                <span id="badge-compare" class="badge rounded-pill bg-info text-dark">0</span>
              </a>

              <button type="button" class="btn btn-sm btn-dark-solid rounded-pill d-inline-flex align-items-center gap-2 px-3"
                      data-bs-toggle="offcanvas" data-bs-target="#miniCartOffcanvas">
                <i class="bi bi-bag-check-fill"></i>
                <span>
                  <span id="badge-cart">0</span> SP
                  <span class="d-none d-lg-inline">· <span id="badge-cart-total">0₫</span></span>
                </span>
              </button>

              <button class="navbar-toggler d-lg-none btn btn-sm btn-outline-secondary" type="button"
                      data-bs-toggle="collapse" data-bs-target="#categoryNavbar">
                <i class="bi bi-list fs-5"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Thanh danh mục ngang + Dropdown con -->
        <nav class="navbar navbar-expand-lg nav-category-bar py-0">
          <div class="container">
            <div class="collapse navbar-collapse" id="categoryNavbar">
              <ul class="navbar-nav me-auto">
                <li class="nav-item"><a class="nav-link" href="./index.html">Trang chủ</a></li>
                ${categoryMenusHTML}
                <li class="nav-item"><a class="nav-link text-info" href="./advisor.html"><i class="bi bi-stars me-1"></i>Tư vấn tương thích</a></li>
                <li class="nav-item"><a class="nav-link" href="./policy.html">Chính sách</a></li>
              </ul>
            </div>
          </div>
        </nav>
      </div>

      <!-- Mini Cart Offcanvas (Ngăn kéo giỏ hàng trượt ngang kiểu Anker.vn) -->
      <div class="offcanvas offcanvas-end" tabindex="-1" id="miniCartOffcanvas">
        <div class="offcanvas-header border-bottom">
          <h5 class="offcanvas-title fw-bold"><i class="bi bi-bag-check me-2 text-info"></i>Giỏ hàng của bạn</h5>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
        </div>
        <div class="offcanvas-body d-flex flex-column p-0">
          <div id="mini-cart-list" class="flex-grow-1 overflow-auto p-3"></div>
          <div class="border-top p-3 bg-body-tertiary">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <span class="text-muted fw-semibold">Tạm tính:</span>
              <strong id="mini-cart-subtotal" class="fs-5 text-danger">0₫</strong>
            </div>
            <div class="d-grid gap-2">
              <a href="./checkout.html" class="btn btn-accent">⚡ Thanh toán 1 chạm / COD</a>
              <a href="./cart.html" class="btn btn-outline-secondary btn-sm">Xem chi tiết giỏ hàng</a>
            </div>
          </div>
        </div>
      </div>

      <div id="toast-area" class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index:1080"></div>
    `;

    // Gắn sự kiện tìm kiếm trên Header
    const searchForm = document.getElementById("global-search-form");
    if (searchForm) {
      searchForm.onsubmit = e => {
        e.preventDefault();
        const q = document.getElementById("global-search-input").value.trim();
        window.location.href = `./catalog.html${q ? `?q=${encodeURIComponent(q)}` : ""}`;
      };
    }

    // Chuyển chế độ Sáng / Tối
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.onclick = () => {
        const next = getSavedTheme() === "dark" ? "light" : "dark";
        setSavedTheme(next);
        themeBtn.innerHTML = `<i class="bi ${next === "dark" ? "bi-sun-fill text-warning" : "bi-moon-stars-fill"}"></i>`;
      };
    }

    // Xử lý nút tăng/giảm/xóa trong Mini Cart Drawer
    document.getElementById("mini-cart-list").addEventListener("click", e => {
      const inc = e.target.closest(".mc-inc");
      const dec = e.target.closest(".mc-dec");
      const rm = e.target.closest(".mc-rm");
      if (inc) updateCartQty(inc.dataset.id, Number(inc.dataset.qty) + 1, inc.dataset.variant || "");
      if (dec) updateCartQty(dec.dataset.id, Number(dec.dataset.qty) - 1, dec.dataset.variant || "");
      if (rm) removeFromCart(rm.dataset.id, rm.dataset.variant || "");
    });
  }

  if (footerEl) {
    footerEl.innerHTML = `
      <footer class="site-footer pt-5 pb-4">
        <div class="container">
          <div class="row g-4 pb-4 border-bottom border-secondary-subtle border-opacity-25">
            <div class="col-lg-4">
              <div class="fs-4 fw-bold text-white mb-2">
                <i class="bi bi-lightning-charge-fill text-info me-1"></i>TechGear<span class="text-info">Pay</span>
              </div>
              <p class="small text-secondary mb-3">
                Hệ thống bán lẻ phụ kiện công nghệ chính hãng tích hợp công cụ tư vấn tương thích tự động và thanh toán ví điện tử một chạm (Google Pay / Apple Pay).
              </p>
              <div class="small">
                <div class="mb-1"><i class="bi bi-geo-alt text-info me-2"></i>Showroom Demo: 123 Lê Lợi, Q.1, TP.HCM (9:00 – 21:00)</div>
                <div class="mb-1"><i class="bi bi-telephone text-info me-2"></i>Hotline mua hàng: <strong class="text-white">1900 6868</strong></div>
                <div><i class="bi bi-wrench text-info me-2"></i>Bảo hành & kỹ thuật: <strong class="text-white">0901 234 567</strong></div>
              </div>
            </div>

            <div class="col-6 col-lg-2">
              <h6 class="text-white fw-bold mb-3">Danh mục chính</h6>
              <ul class="list-unstyled small d-grid gap-2">
                ${CATEGORIES.map(c => `<li><a href="./catalog.html?cat=${c.slug}">${c.name}</a></li>`).join("")}
              </ul>
            </div>

            <div class="col-6 col-lg-3">
              <h6 class="text-white fw-bold mb-3">Tiện ích thông minh</h6>
              <ul class="list-unstyled small d-grid gap-2">
                <li><a href="./advisor.html">Tư vấn tương thích thiết bị</a></li>
                <li><a href="./compare.html">So sánh thông số kỹ thuật</a></li>
                <li><a href="./catalog.html?tag=sale">Săn deal Flash Sale</a></li>
                <li><a href="./cart.html">Giỏ hàng & Thanh toán 1 chạm</a></li>
              </ul>
            </div>

            <div class="col-lg-3">
              <h6 class="text-white fw-bold mb-3">Chính sách & Bảo mật</h6>
              <ul class="list-unstyled small d-grid gap-2">
                <li><a href="./policy.html">Đổi mới 15 ngày & Bảo hành 1-1</a></li>
                <li><a href="./policy.html">Chính sách giao hàng & đồng kiểm</a></li>
                <li><a href="./policy.html#security">Phân tích bảo mật Tokenization</a></li>
                <li><a href="./policy.html#security">Cơ chế xác thực Sinh trắc học</a></li>
              </ul>
            </div>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center pt-3 small text-secondary">
            <span>© 2026 TechGear Pay — Đồ án Thương mại điện tử (Chế độ Demo Học thuật)</span>
            <div class="d-flex gap-3">
              <span><i class="bi bi-shield-lock text-info me-1"></i>Không lưu PAN / CVV</span>
              <span><i class="bi bi-lightning text-info me-1"></i>One-Tap Checkout</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  updateNavBadges();
  window.addEventListener("storageUpdated", updateNavBadges);
}

export function renderMiniCartDrawer() {
  const listEl = document.getElementById("mini-cart-list");
  const subEl = document.getElementById("mini-cart-subtotal");
  if (!listEl || !subEl) return;

  const items = getCart();
  subEl.textContent = formatVND(getCartTotal());

  if (!items.length) {
    listEl.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-bag-x display-5 d-block mb-2 opacity-50"></i>
        <p class="small mb-3">Giỏ hàng của bạn đang trống.</p>
        <a href="./catalog.html" class="btn btn-sm btn-accent">Khám phá sản phẩm</a>
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map(item => `
    <div class="d-flex gap-2 align-items-center border-bottom py-2">
      <img src="${item.image}" class="rounded border bg-white p-1" style="width:56px;height:56px;object-fit:contain" alt="${item.name}">
      <div class="flex-grow-1 min-w-0">
        <a href="./product.html?id=${item.id}" class="d-block small fw-semibold text-truncate text-decoration-none text-body">${item.name}</a>
        ${item.variant ? `<div class="text-muted" style="font-size:0.72rem">${item.variant}</div>` : ""}
        <div class="text-danger fw-bold small">${formatVND(item.price)}</div>
        <div class="d-flex align-items-center gap-1 mt-1">
          <button class="btn btn-xs btn-outline-secondary py-0 px-2 mc-dec" data-id="${item.id}" data-qty="${item.qty}" data-variant="${item.variant || ""}">−</button>
          <span class="small fw-bold px-1">${item.qty}</span>
          <button class="btn btn-xs btn-outline-secondary py-0 px-2 mc-inc" data-id="${item.id}" data-qty="${item.qty}" data-variant="${item.variant || ""}">+</button>
        </div>
      </div>
      <button class="btn btn-sm text-danger mc-rm" data-id="${item.id}" data-variant="${item.variant || ""}" title="Xóa">
        <i class="bi bi-trash"></i>
      </button>
    </div>
  `).join("");
}

export function updateNavBadges() {
  const cart = getCart();
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const compareCount = getCompareList().length;

  const cEl = document.getElementById("badge-cart");
  const totalEl = document.getElementById("badge-cart-total");
  const cmpEl = document.getElementById("badge-compare");

  if (cEl) cEl.textContent = cartCount;
  if (totalEl) totalEl.textContent = formatVND(getCartTotal());
  if (cmpEl) cmpEl.textContent = compareCount;

  renderMiniCartDrawer();
}

export function showToast(message, type = "primary") {
  const area = document.getElementById("toast-area");
  if (!area) return alert(message);
  const el = document.createElement("div");
  el.className = `toast align-items-center text-bg-${type} border-0 show mb-2 shadow`;
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body small fw-medium">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto"></button>
    </div>`;
  el.querySelector("button").onclick = () => el.remove();
  area.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/**
 * Thẻ sản phẩm nâng cấp phong cách Anker.vn:
 * - Badge % giảm giá + Nhãn Mới / Đề cử
 * - Chip công nghệ nổi bật (GaN II, For Laptop, MagSafe...)
 * - Giá bán + Giá gốc gạch ngang + Đếm ngược nếu đang Sale
 * - Nút Thêm vào giỏ / So sánh
 */
export function renderProductCardHTML(product, { showCountdown = false } = {}) {
  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = (Number(product.stock) || 0) <= 0;

  const badgeParts = [];
  if (discount > 0) badgeParts.push(`<span class="badge-discount">-${discount}%</span>`);
  if (product.tags?.includes("bestseller")) badgeParts.push(`<span class="badge-recommend">Đề cử</span>`);
  if (product.tags?.includes("new")) badgeParts.push(`<span class="badge-new-pill">New</span>`);

  const chipsHTML = (product.highlights || []).slice(0, 3)
    .map(h => `<span class="spec-chip">${h}</span>`)
    .join("");

  return `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="card h-100 product-card">
        <a href="./product.html?id=${product.id}" class="product-thumb-wrap text-decoration-none">
          <div class="card-badges-top">${badgeParts.join("")}</div>
          <img src="${product.images?.[0] || ""}" class="product-thumb" alt="${product.name}" loading="lazy">
        </a>

        <div class="card-body d-flex flex-column p-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="text-uppercase fw-bold text-info" style="font-size:0.7rem">${product.brand}</span>
            ${isOutOfStock ? `<span class="badge bg-secondary-subtle text-secondary" style="font-size:0.65rem">Hết hàng</span>` : ""}
          </div>

          <a href="./product.html?id=${product.id}" class="product-title-link mb-2" title="${product.name}">
            ${product.name}
          </a>

          ${chipsHTML ? `<div class="d-flex flex-wrap gap-1 mb-2">${chipsHTML}</div>` : ""}

          <div class="mt-auto">
            <div class="d-flex align-items-baseline flex-wrap gap-2 mb-2">
              <span class="${discount > 0 ? "price-sale" : "price-regular"}">${formatVND(product.price)}</span>
              ${discount > 0 ? `<span class="price-old">${formatVND(product.originalPrice)}</span>` : ""}
            </div>

            ${showCountdown && discount > 0 ? `
              <div class="card-countdown-mini mb-2 d-flex align-items-center gap-1">
                <i class="bi bi-clock-history"></i>
                <span data-countdown="mini">Còn 02 ngày --:--:--</span>
              </div>
            ` : ""}

            <div class="d-flex gap-1">
              <button class="btn btn-sm ${isOutOfStock ? "btn-secondary" : "btn-dark-solid"} flex-grow-1 btn-add-cart"
                      data-id="${product.id}" ${isOutOfStock ? "disabled" : ""}>
                ${isOutOfStock ? "Tạm hết" : `<i class="bi bi-cart-plus me-1"></i>Thêm giỏ`}
              </button>
              <button class="btn btn-sm btn-outline-secondary btn-toggle-compare" data-id="${product.id}" title="So sánh thông số">
                <i class="bi bi-columns-gap"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
