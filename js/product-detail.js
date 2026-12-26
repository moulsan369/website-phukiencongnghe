import { fetchProductById, fetchAllProducts, fetchAllDevices } from "./firebase-config.js";
import { CATEGORIES, STORE_VOUCHERS } from "./constants.js";
import { addToCart, toggleCompareProduct } from "./storage.js";
import {
  initSharedLayout, formatVND, calcDiscountPercent,
  renderProductCardHTML, showToast, startCountdownTickers
} from "./components.js";
import { mountOneTapWallets } from "./payment.js";

initSharedLayout();

let currentProduct = null;
let allProductsCache = [];
let selectedQty = 1;
let selectedColor = "";
let selectedWarranty = "";
let currentImageIdx = 0;

async function initProductDetail() {
  const root = document.getElementById("product-detail-root");
  const productId = new URLSearchParams(window.location.search).get("id");

  if (!productId) {
    root.innerHTML = `<div class="alert alert-warning">Thiếu mã sản phẩm. <a href="./catalog.html">Quay lại danh mục</a></div>`;
    return;
  }

  const [product, allProducts, devices] = await Promise.all([
    fetchProductById(productId),
    fetchAllProducts(),
    fetchAllDevices()
  ]);

  if (!product) {
    root.innerHTML = `<div class="alert alert-danger">Không tìm thấy sản phẩm. <a href="./catalog.html">Quay lại danh mục</a></div>`;
    return;
  }

  currentProduct = product;
  allProductsCache = allProducts;
  selectedColor = product.colors?.[0] || "Tiêu chuẩn";
  selectedWarranty = product.warranty || "12 Tháng";
  document.title = `${product.name} — TechGear Pay`;

  // Cập nhật Breadcrumb
  const catObj = CATEGORIES.find(c => c.slug === product.category);
  const subObj = catObj?.subs.find(s => s.slug === product.subCategory);
  document.getElementById("product-breadcrumb").innerHTML = `
    <li class="breadcrumb-item"><a href="./index.html" class="text-decoration-none">Trang chủ</a></li>
    ${catObj ? `<li class="breadcrumb-item"><a href="./catalog.html?cat=${catObj.slug}" class="text-decoration-none">${catObj.name}</a></li>` : ""}
    ${subObj ? `<li class="breadcrumb-item"><a href="./catalog.html?cat=${catObj.slug}&sub=${subObj.slug}" class="text-decoration-none">${subObj.name}</a></li>` : ""}
    <li class="breadcrumb-item active text-truncate" style="max-width:260px">${product.name}</li>
  `;

  const deviceMap = Object.fromEntries(devices.map(d => [d.id, d.name]));
  const images = product.images?.length ? product.images : [""];
  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const savedAmount = discount > 0 ? product.originalPrice - product.price : 0;
  const isOutOfStock = (Number(product.stock) || 0) <= 0;

  const specsRows = Object.entries(product.specs || {})
    .map(([k, v]) => `<tr><th class="w-50 bg-body-tertiary fw-semibold">${k}</th><td>${v}</td></tr>`)
    .join("");

  const compatBadges = (product.compatibleDevices || [])
    .map(id => `
      <a href="./advisor.html" class="badge bg-success-subtle text-success border border-success-subtle text-decoration-none me-1 mb-1 px-2 py-1">
        <i class="bi bi-check-circle-fill me-1"></i>${deviceMap[id] || id}
      </a>
    `).join("") || `<span class="text-muted small">Phụ kiện đa năng chuẩn kết nối phổ thông</span>`;

  const colorsHTML = (product.colors || ["Tiêu chuẩn"]).map((color, idx) => `
    <button type="button" class="variant-pill color-pill ${idx === 0 ? "active" : ""}" data-color="${color}">
      ${color}
    </button>
  `).join("");

  const vouchersHTML = STORE_VOUCHERS.map(v => `
    <div class="voucher-card">
      <div class="d-flex justify-content-between align-items-center mb-1">
        <strong class="text-info small">${v.title}</strong>
        <button type="button" class="btn btn-xs btn-accent py-0 px-2 btn-copy-voucher" data-code="${v.code}" style="font-size:0.72rem">
          Sao chép
        </button>
      </div>
      <div class="text-muted" style="font-size:0.73rem">${v.cond}</div>
      <code class="small fw-bold">${v.code}</code>
    </div>
  `).join("");

  root.innerHTML = `
    <div class="detail-panel p-3 p-md-4 mb-4">
      <div class="row g-4">
        <!-- Cột trái: Gallery 2-3 ảnh + Lightbox -->
        <div class="col-lg-5">
          <div class="gallery-main-box mb-3" id="btn-open-lightbox" title="Bấm để xem ảnh lớn">
            <img id="main-prod-img" src="${images[0]}" alt="${product.name}">
            <span class="badge bg-dark bg-opacity-75 position-absolute bottom-0 end-0 m-3">
              <i class="bi bi-arrows-fullscreen me-1"></i>Xem ảnh lớn
            </span>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            ${images.map((src, idx) => `
              <img src="${src}" class="gallery-thumb ${idx === 0 ? "active" : ""}" data-idx="${idx}" data-src="${src}" alt="Ảnh ${idx + 1}">
            `).join("")}
          </div>
        </div>

        <!-- Cột phải: Giá, Biến thể, Mua 1 chạm, Voucher, Cam kết -->
        <div class="col-lg-7">
          <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span class="badge bg-info-subtle text-info border border-info-subtle">${product.brand}</span>
            ${product.sku ? `<span class="small text-muted">Mã: <code>${product.sku}</code></span>` : ""}
            <span class="small fw-semibold ms-auto ${isOutOfStock ? "text-danger" : "text-success"}">
              <i class="bi ${isOutOfStock ? "bi-x-circle-fill" : "bi-check-circle-fill"} me-1"></i>
              ${isOutOfStock ? "Tạm hết hàng" : `Còn hàng (${product.stock} sản phẩm)`}
            </span>
          </div>

          <h1 class="h3 fw-bold mb-2">${product.name}</h1>

          ${product.highlights?.length ? `
            <div class="d-flex flex-wrap gap-1 mb-3">
              ${product.highlights.map(h => `<span class="spec-chip">${h}</span>`).join("")}
            </div>
          ` : ""}

          <!-- Khối giá & Countdown kiểu Anker.vn -->
          <div class="p-3 rounded-4 bg-body-tertiary border mb-3">
            <div class="d-flex flex-wrap align-items-baseline gap-2">
              <span class="fs-2 fw-bold text-danger">${formatVND(product.price)}</span>
              ${discount > 0 ? `
                <span class="badge-discount">-${discount}%</span>
                <span class="price-old fs-6">${formatVND(product.originalPrice)}</span>
                <span class="badge bg-success-subtle text-success ms-md-auto">Tiết kiệm ${formatVND(savedAmount)}</span>
              ` : ""}
            </div>
            ${discount > 0 ? `
              <div class="countdown-pill mt-2 pt-2 border-top" data-countdown="full"></div>
            ` : ""}
          </div>

          <!-- Chọn biến thể: Bảo hành & Màu sắc -->
          <div class="row g-3 mb-3">
            <div class="col-sm-5">
              <div class="small fw-bold text-muted mb-1">BẢO HÀNH</div>
              <button type="button" class="variant-pill active">${selectedWarranty} (1 đổi 1)</button>
            </div>
            <div class="col-sm-7">
              <div class="small fw-bold text-muted mb-1">MÀU SẮC: <span id="selected-color-label" class="text-body">${selectedColor}</span></div>
              <div class="d-flex flex-wrap gap-2">${colorsHTML}</div>
            </div>
          </div>

          <!-- Số lượng + Nút Thêm giỏ / Mua ngay / So sánh -->
          <div id="main-cta-anchor" class="d-flex flex-wrap align-items-center gap-2 mb-3">
            <div class="qty-stepper">
              <button type="button" id="qty-dec">−</button>
              <input type="number" id="qty-val" value="1" min="1" max="${product.stock || 1}">
              <button type="button" id="qty-inc">+</button>
            </div>
            <button id="btn-detail-cart" class="btn btn-outline-primary fw-semibold flex-grow-1 py-2" ${isOutOfStock ? "disabled" : ""}>
              <i class="bi bi-cart-plus me-1"></i>Thêm vào giỏ
            </button>
            <button id="btn-detail-buynow" class="btn btn-accent fw-semibold flex-grow-1 py-2" ${isOutOfStock ? "disabled" : ""}>
              Mua ngay
            </button>
            <button id="btn-detail-compare" class="btn btn-outline-secondary py-2" title="Thêm vào bảng so sánh">
              <i class="bi bi-columns-gap me-1"></i>So sánh
            </button>
          </div>

          ${isOutOfStock ? `
            <div class="alert alert-danger py-2 small mb-3">
              <i class="bi bi-exclamation-triangle-fill me-1"></i>
              Sản phẩm tạm hết hàng. Gọi <strong>1900 6868</strong> để đặt trước hoặc xem các sản phẩm tương tự bên dưới.
            </div>
          ` : `
            <!-- Khu vực Thanh toán 1 chạm trực tiếp tại trang sản phẩm -->
            <div class="border rounded-4 p-3 bg-body-tertiary mb-3">
              <div class="small fw-bold mb-2">
                <i class="bi bi-lightning-charge-fill text-info me-1"></i>
                Mua nhanh 1 chạm (Tự động đồng bộ địa chỉ từ ví, bỏ qua form nhập liệu):
              </div>
              <div id="product-onetap-box" class="row g-2"></div>
            </div>
          `}

          <!-- Thiết bị tương thích -->
          <div class="mb-3">
            <div class="small fw-bold mb-1">Thiết bị tương thích đã kiểm chứng:</div>
            <div>${compatBadges}</div>
          </div>

          <!-- Dải Mã khuyến mãi cuộn ngang kiểu Anker.vn -->
          <div class="mb-3">
            <div class="small fw-bold mb-2"><i class="bi bi-ticket-perforated text-info me-1"></i>Mã khuyến mãi</div>
            <div class="voucher-strip">${vouchersHTML}</div>
          </div>

          <!-- TechGear Care 4 ô cam kết -->
          <div class="care-box">
            <div class="small fw-bold mb-2 text-info"><i class="bi bi-patch-check-fill me-1"></i>TechGear Care — Cam kết chính hãng</div>
            <div class="row g-2 small">
              <div class="col-6"><i class="bi bi-truck text-info me-1"></i>Giao toàn quốc 1–3 ngày</div>
              <div class="col-6"><i class="bi bi-box-seam text-info me-1"></i>Kiểm hàng trước khi trả tiền</div>
              <div class="col-6"><i class="bi bi-arrow-repeat text-info me-1"></i>Bảo hành ${selectedWarranty} đổi 1-1</div>
              <div class="col-6"><i class="bi bi-headset text-info me-1"></i>Tư vấn kỹ thuật: 1900 6868</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Khối Mô tả sản phẩm & Bảng thông số kỹ thuật chuẩn -->
    <div class="detail-panel p-3 p-md-4">
      <ul class="nav nav-pills mb-3 gap-2" role="tablist">
        <li class="nav-item">
          <button class="nav-link active fw-semibold" data-bs-toggle="pill" data-bs-target="#tab-specs" type="button">
            <i class="bi bi-sliders me-1"></i>Thông số kỹ thuật chuẩn
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link fw-semibold" data-bs-toggle="pill" data-bs-target="#tab-desc" type="button">
            <i class="bi bi-file-text me-1"></i>Mô tả sản phẩm
          </button>
        </li>
      </ul>
      <div class="tab-content">
        <div class="tab-pane fade show active" id="tab-specs">
          <div class="table-responsive">
            <table class="table table-bordered align-middle small mb-0">
              <tbody>${specsRows}</tbody>
            </table>
          </div>
        </div>
        <div class="tab-pane fade" id="tab-desc">
          <p class="mb-2">${product.description || "Phụ kiện công nghệ chính hãng, thông số đã được chuẩn hóa để đối chiếu tương thích thiết bị."}</p>
          <div class="alert alert-info small mb-0">
            <i class="bi bi-info-circle me-1"></i>
            Bạn có thể nhấn nút <strong>So sánh</strong> ở trên để đặt sản phẩm này cạnh 1–3 sản phẩm cùng danh mục con và xem tự động các thông số khác biệt.
          </div>
        </div>
      </div>
    </div>
  `;

  startCountdownTickers();
  bindGalleryAndLightbox(images, product.name);
  bindVariantAndActions(product, isOutOfStock);
  renderStickyBuyBar(product, isOutOfStock, discount);
  renderRelatedProducts(product, allProducts);

  if (!isOutOfStock) {
    mountOneTapWallets({
      containerId: "product-onetap-box",
      getItemsFn: () => [{
        id: product.id,
        name: product.name,
        variant: `${selectedColor} / ${selectedWarranty}`,
        price: product.price,
        qty: selectedQty
      }],
      clearCartOnSuccess: false
    });
  }
}

function bindGalleryAndLightbox(images, prodName) {
  const mainImg = document.getElementById("main-prod-img");
  const thumbs = document.querySelectorAll(".gallery-thumb");
  const lbModalEl = document.getElementById("imageLightboxModal");
  const lbModal = new bootstrap.Modal(lbModalEl);
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");

  const setActiveImage = idx => {
    currentImageIdx = (idx + images.length) % images.length;
    mainImg.src = images[currentImageIdx];
    lbImg.src = images[currentImageIdx];
    lbCap.textContent = `${prodName} (${currentImageIdx + 1}/${images.length})`;
    thumbs.forEach(t => t.classList.toggle("active", Number(t.dataset.idx) === currentImageIdx));
  };

  thumbs.forEach(t => {
    t.onclick = () => setActiveImage(Number(t.dataset.idx));
  });

  document.getElementById("btn-open-lightbox").onclick = () => {
    setActiveImage(currentImageIdx);
    lbModal.show();
  };
  document.getElementById("lb-prev").onclick = () => setActiveImage(currentImageIdx - 1);
  document.getElementById("lb-next").onclick = () => setActiveImage(currentImageIdx + 1);
}

function bindVariantAndActions(product, isOutOfStock) {
  document.querySelectorAll(".color-pill").forEach(btn => {
    btn.onclick = () => {
      selectedColor = btn.dataset.color;
      document.getElementById("selected-color-label").textContent = selectedColor;
      document.querySelectorAll(".color-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    };
  });

  const qtyInput = document.getElementById("qty-val");
  const syncQty = val => {
    selectedQty = Math.max(1, Math.min(Number(val) || 1, product.stock || 1));
    qtyInput.value = selectedQty;
  };
  document.getElementById("qty-dec").onclick = () => syncQty(selectedQty - 1);
  document.getElementById("qty-inc").onclick = () => syncQty(selectedQty + 1);
  qtyInput.onchange = () => syncQty(qtyInput.value);

  const variantLabel = () => `${selectedColor} / ${selectedWarranty}`;

  document.getElementById("btn-detail-cart").onclick = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedQty, variantLabel());
    showToast(`Đã thêm ${selectedQty} × "${product.name}" vào giỏ!`, "success");
  };

  document.getElementById("btn-detail-buynow").onclick = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedQty, variantLabel());
    window.location.href = "./checkout.html";
  };

  document.getElementById("btn-detail-compare").onclick = () => {
    const res = toggleCompareProduct(product);
    showToast(res.message, res.ok ? "info" : "warning");
  };

  document.querySelectorAll(".btn-copy-voucher").forEach(btn => {
    btn.onclick = () => {
      navigator.clipboard?.writeText(btn.dataset.code);
      showToast(`Đã sao chép mã khuyến mãi: ${btn.dataset.code}`, "info");
    };
  });
}

function renderStickyBuyBar(product, isOutOfStock, discount) {
  const bar = document.getElementById("sticky-buy-bar");
  bar.innerHTML = `
    <div class="container d-flex align-items-center justify-content-between gap-3">
      <div class="d-flex align-items-center gap-2 min-w-0">
        <img src="${product.images?.[0] || ""}" class="rounded border bg-white p-1 d-none d-sm-block" style="width:46px;height:46px;object-fit:contain">
        <div class="min-w-0">
          <div class="fw-bold small text-truncate">${product.name}</div>
          <div class="d-flex align-items-center gap-2">
            <span class="text-danger fw-bold">${formatVND(product.price)}</span>
            ${discount > 0 ? `<span class="badge-discount">-${discount}%</span>` : ""}
          </div>
        </div>
      </div>
      <div class="d-flex gap-2 flex-shrink-0">
        <button id="sticky-add-btn" class="btn btn-sm btn-outline-primary fw-semibold" ${isOutOfStock ? "disabled" : ""}>+ Giỏ hàng</button>
        <button id="sticky-buy-btn" class="btn btn-sm btn-accent fw-semibold px-3" ${isOutOfStock ? "disabled" : ""}>Mua ngay</button>
      </div>
    </div>
  `;

  document.getElementById("sticky-add-btn").onclick = () => {
    addToCart(product, selectedQty, `${selectedColor} / ${selectedWarranty}`);
    showToast(`Đã thêm "${product.name}" vào giỏ!`, "success");
  };
  document.getElementById("sticky-buy-btn").onclick = () => {
    addToCart(product, selectedQty, `${selectedColor} / ${selectedWarranty}`);
    window.location.href = "./checkout.html";
  };

  const anchor = document.getElementById("main-cta-anchor");
  window.addEventListener("scroll", () => {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    bar.classList.toggle("visible", rect.bottom < 0);
  });
}

function renderRelatedProducts(product, allProducts) {
  const sameCat = allProducts.filter(p => p.id !== product.id && p.category === product.category);
  const others = allProducts.filter(p => p.id !== product.id && p.category !== product.category);
  const related = [...sameCat, ...others].slice(0, 4);
  if (!related.length) return;

  document.getElementById("related-section").style.display = "block";
  const grid = document.getElementById("related-products-grid");
  grid.innerHTML = related.map(p => renderProductCardHTML(p)).join("");

  grid.addEventListener("click", e => {
    const addBtn = e.target.closest(".btn-add-cart");
    const cmpBtn = e.target.closest(".btn-toggle-compare");
    if (addBtn) {
      const target = allProductsCache.find(p => p.id === addBtn.dataset.id);
      if (target && target.stock > 0) {
        addToCart(target, 1, target.colors?.[0] || "");
        showToast(`Đã thêm "${target.name}" vào giỏ`, "success");
      }
    }
    if (cmpBtn) {
      const target = allProductsCache.find(p => p.id === cmpBtn.dataset.id);
      if (target) {
        const res = toggleCompareProduct(target);
        showToast(res.message, res.ok ? "info" : "warning");
      }
    }
  });
}

initProductDetail();
