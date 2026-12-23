import { CATEGORIES } from "./seed-data.js";
import { fetchProducts, fetchDevices, createOrder } from "./firebase.js";
import {
  getCart,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
  getCompareList,
  toggleCompareProduct,
  setCompareListDirect,
  clearCompareList,
  saveOrderSession,
  getOrderSession,
  getSimMode,
  setSimMode
} from "./store.js";
import { initLayout, refreshBadges, showToast, formatVND, esc } from "./layout.js";
import { mountOneTapWallets } from "./payment.js";

document.addEventListener("DOMContentLoaded", async () => {
  initLayout();
  const page = document.body.dataset.page;
  const main = document.getElementById("app-main");
  if (!main) return;

  if (page === "policy") return renderPolicyPage(main);
  if (page === "result") return renderResultPage(main);

  main.innerHTML = `<div class="text-center py-5"><div class="spinner-border text-primary"></div><div class="mt-2 small text-muted">Đang tải dữ liệu phụ kiện...</div></div>`;
  const [products, devices] = await Promise.all([fetchProducts(), fetchDevices()]);

  switch (page) {
    case "home":
      renderHomePage(main, products);
      break;
    case "catalog":
      renderCatalogPage(main, products, devices);
      break;
    case "product":
      renderProductPage(main, products);
      break;
    case "compare":
      renderComparePage(main, products);
      break;
    case "compatibility":
      renderCompatibilityPage(main, products, devices);
      break;
    case "cart":
      renderCartPage(main);
      break;
    case "checkout":
      renderCheckoutPage(main);
      break;
  }
});

// Card sản phẩm dùng chung
function productCardHTML(p, compareIds) {
  const inCompare = compareIds.includes(p.id);
  const badges = (p.labels || [])
    .map((lb) => {
      const cls =
        lb === "Khuyến mãi" ? "bg-danger" : lb === "Sản phẩm mới" ? "bg-success" : "bg-primary";
      return `<span class="badge ${cls} me-1">${esc(lb)}</span>`;
    })
    .join("");

  return `
    <div class="col-12 col-sm-6 col-lg-3">
      <div class="product-card h-100 d-flex flex-column">
        <a href="./product.html?id=${encodeURIComponent(p.id)}" class="product-img-wrap text-decoration-none">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
        </a>
        <div class="p-3 d-flex flex-column flex-grow-1">
          <div class="mb-1">${badges} ${p.stock <= 0 ? '<span class="badge bg-secondary">Hết hàng</span>' : ""}</div>
          <div class="small text-muted">${esc(p.brand)} · ${esc(p.subCategory)}</div>
          <a href="./product.html?id=${encodeURIComponent(p.id)}" class="fw-semibold text-dark text-decoration-none my-1">
            ${esc(p.name)}
          </a>
          <div class="fs-6 fw-bold text-primary mt-auto pt-2">${formatVND(p.price)}</div>
          <div class="d-flex gap-1 mt-2">
            <button class="btn btn-primary btn-sm flex-grow-1 btn-add-cart" data-id="${esc(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>
              <i class="bi bi-cart-plus"></i> Thêm giỏ
            </button>
            <button class="btn ${inCompare ? "btn-warning" : "btn-outline-secondary"} btn-sm btn-toggle-compare" data-id="${esc(p.id)}" title="Chọn để so sánh">
              <i class="bi bi-layers-half"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function bindProductCardEvents(root, products, onCompareChange) {
  const map = new Map(products.map((p) => [p.id, p]));
  root.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = map.get(btn.dataset.id);
      if (!p) return;
      const res = addToCart(p, 1);
      showToast(res.message, res.ok ? "success" : "danger");
      refreshBadges();
    });
  });

  root.querySelectorAll(".btn-toggle-compare").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = map.get(btn.dataset.id);
      if (!p) return;
      const res = toggleCompareProduct(p);
      showToast(res.message, res.ok ? "dark" : "warning");
      refreshBadges();
      onCompareChange?.();
    });
  });
}

// ================= 1. TRANG CHỦ =================
function renderHomePage(main, products) {
  const renderSection = (title, label, icon) => {
    const compareIds = getCompareList().map((c) => c.id);
    const list = products.filter((p) => (p.labels || []).includes(label)).slice(0, 4);
    return `
      <section class="mb-5">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="fw-bold mb-0"><i class="bi ${icon} text-primary me-2"></i>${title}</h4>
          <a href="./catalog.html" class="btn btn-sm btn-outline-primary">Xem tất cả</a>
        </div>
        <div class="row g-3">
          ${list.map((p) => productCardHTML(p, compareIds)).join("")}
        </div>
      </section>
    `;
  };

  const catCards = Object.entries(CATEGORIES)
    .map(
      ([cat, subs]) => `
      <div class="col-6 col-md-4 col-lg">
        <a href="./catalog.html?cat=${encodeURIComponent(cat)}" class="card h-100 text-decoration-none border-0 shadow-sm p-3 text-center">
          <div class="fw-bold text-dark mb-1">${esc(cat)}</div>
          <div class="small text-muted">${esc(subs.join(", "))}</div>
        </a>
      </div>`
    )
    .join("");

  const draw = () => {
    main.innerHTML = `
      <div class="hero-banner p-4 p-md-5 mb-4 shadow-sm">
        <div class="row align-items-center g-4">
          <div class="col-lg-8">
            <span class="badge bg-info text-dark mb-2">Thanh toán một chạm Google Pay & Apple Pay</span>
            <h1 class="display-6 fw-bold">Phụ kiện công nghệ chuẩn thông số — Đúng thiết bị</h1>
            <p class="lead text-light opacity-75 mb-4">
              Tra cứu thông số đồng nhất đơn vị, so sánh trực diện 2–4 sản phẩm cùng loại, tư vấn tương thích theo công suất sạc/MagSafe và thanh toán 1 chạm không cần nhập lại địa chỉ.
            </p>
            <div class="d-flex flex-wrap gap-2">
              <a href="./catalog.html" class="btn btn-info fw-semibold px-4">Khám phá danh mục</a>
              <a href="./compatibility.html" class="btn btn-outline-light px-4"><i class="bi bi-magic"></i> Tư vấn tương thích thiết bị</a>
            </div>
          </div>
          <div class="col-lg-4 text-lg-end d-none d-lg-block">
            <div class="bg-dark bg-opacity-50 rounded-4 p-3 text-start small">
              <div class="fw-bold text-info mb-2"><i class="bi bi-shield-lock"></i> Chuẩn bảo mật ví số</div>
              <div>• Tokenization thay thế số thẻ thật</div>
              <div>• Xác thực sinh trắc học trên thiết bị</div>
              <div>• Tự động điền thông tin giao nhận từ ví</div>
            </div>
          </div>
        </div>
      </div>

      <section class="mb-5">
        <h5 class="fw-bold mb-3">Danh mục sản phẩm</h5>
        <div class="row g-3">${catCards}</div>
      </section>

      ${renderSection("Sản phẩm mới", "Sản phẩm mới", "bi-stars")}
      ${renderSection("Bán chạy nhất", "Bán chạy", "bi-fire")}
      ${renderSection("Đang khuyến mãi", "Khuyến mãi", "bi-tag-fill")}
    `;
    bindProductCardEvents(main, products, draw);
  };

  draw();
  window.addEventListener("compare-updated", draw);
}

// ================= 2. TRANG DANH MỤC & BỘ LỌC =================
function renderCatalogPage(main, products, devices) {
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get("cat") || "";

  const brands = [...new Set(products.map((p) => p.brand))].sort();
  const ports = [...new Set(products.map((p) => p.port).filter(Boolean))].sort();

  main.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-3">
        <div class="card border-0 shadow-sm p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0"><i class="bi bi-funnel"></i> Bộ lọc</h5>
            <button class="btn btn-link btn-sm p-0 text-decoration-none" id="f-reset">Đặt lại</button>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Tìm kiếm tên sản phẩm</label>
            <input type="search" id="f-q" class="form-control form-control-sm" placeholder="VD: GaN 65W, MagSafe, Hub...">
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Danh mục</label>
            <select id="f-cat" class="form-select form-select-sm">
              <option value="">Tất cả danh mục</option>
              ${Object.keys(CATEGORIES)
                .map((c) => `<option value="${esc(c)}" ${c === initialCat ? "selected" : ""}>${esc(c)}</option>`)
                .join("")}
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Danh mục con</label>
            <select id="f-sub" class="form-select form-select-sm">
              <option value="">Tất cả danh mục con</option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Khoảng giá</label>
            <select id="f-price" class="form-select form-select-sm">
              <option value="">Tất cả mức giá</option>
              <option value="0-500000">Dưới 500.000 ₫</option>
              <option value="500000-1000000">500.000 ₫ – 1.000.000 ₫</option>
              <option value="1000000-2000000">1.000.000 ₫ – 2.000.000 ₫</option>
              <option value="2000000-99999999">Trên 2.000.000 ₫</option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Thương hiệu</label>
            <select id="f-brand" class="form-select form-select-sm">
              <option value="">Tất cả thương hiệu</option>
              ${brands.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("")}
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Thiết bị tương thích</label>
            <select id="f-dev" class="form-select form-select-sm">
              <option value="">Mọi thiết bị</option>
              ${devices.map((d) => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join("")}
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Cổng / Chuẩn kết nối</label>
            <select id="f-port" class="form-select form-select-sm">
              <option value="">Tất cả cổng</option>
              ${ports.map((pt) => `<option value="${esc(pt)}">${esc(pt)}</option>`).join("")}
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Công suất sạc tối thiểu</label>
            <select id="f-watt" class="form-select form-select-sm">
              <option value="0">Không giới hạn</option>
              <option value="15">Từ 15W trở lên</option>
              <option value="30">Từ 30W trở lên</option>
              <option value="65">Từ 65W trở lên</option>
              <option value="100">Từ 100W trở lên</option>
            </select>
          </div>

          <div class="form-check form-switch">
            <input class="form-check-input" type="checkbox" id="f-stock">
            <label class="form-check-label small fw-semibold" for="f-stock">Chỉ hiện sản phẩm còn hàng</label>
          </div>
        </div>
      </div>

      <div class="col-lg-9">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <h4 class="fw-bold mb-0">Danh sách phụ kiện</h4>
          <span class="small text-muted" id="catalog-count"></span>
        </div>
        <div class="row g-3" id="catalog-grid"></div>
      </div>
    </div>
  `;

  const catSel = document.getElementById("f-cat");
  const subSel = document.getElementById("f-sub");

  const populateSubCategories = () => {
    const chosenCat = catSel.value;
    const subs = chosenCat ? CATEGORIES[chosenCat] || [] : Object.values(CATEGORIES).flat();
    subSel.innerHTML =
      `<option value="">Tất cả danh mục con</option>` +
      subs.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  };

  const applyFilters = () => {
    const q = document.getElementById("f-q").value.trim().toLowerCase();
    const cat = catSel.value;
    const sub = subSel.value;
    const priceRange = document.getElementById("f-price").value;
    const brand = document.getElementById("f-brand").value;
    const dev = document.getElementById("f-dev").value;
    const port = document.getElementById("f-port").value;
    const minWatt = Number(document.getElementById("f-watt").value || 0);
    const stockOnly = document.getElementById("f-stock").checked;

    let [minP, maxP] = [0, Infinity];
    if (priceRange) [minP, maxP] = priceRange.split("-").map(Number);

    const filtered = products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      if (cat && p.category !== cat) return false;
      if (sub && p.subCategory !== sub) return false;
      if (p.price < minP || p.price > maxP) return false;
      if (brand && p.brand !== brand) return false;
      if (dev && !(p.compatibleDevices || []).includes(dev)) return false;
      if (port && p.port !== port) return false;
      if (minWatt > 0 && Number(p.powerW || 0) < minWatt) return false;
      if (stockOnly && Number(p.stock || 0) <= 0) return false;
      return true;
    });

    const compareIds = getCompareList().map((c) => c.id);
    document.getElementById("catalog-count").textContent = `Tìm thấy ${filtered.length} sản phẩm`;
    const grid = document.getElementById("catalog-grid");

    if (!filtered.length) {
      grid.innerHTML = `<div class="col-12"><div class="alert alert-light border text-center py-4">Không có sản phẩm khớp bộ lọc. Hãy thử nới lỏng điều kiện lọc.</div></div>`;
      return;
    }

    grid.innerHTML = filtered.map((p) => productCardHTML(p, compareIds)).join("");
    bindProductCardEvents(grid, products, applyFilters);
  };

  populateSubCategories();
  applyFilters();

  catSel.addEventListener("change", () => {
    populateSubCategories();
    applyFilters();
  });

  ["f-q", "f-sub", "f-price", "f-brand", "f-dev", "f-port", "f-watt", "f-stock"].forEach((id) => {
    document.getElementById(id).addEventListener("input", applyFilters);
    document.getElementById(id).addEventListener("change", applyFilters);
  });

  document.getElementById("f-reset").addEventListener("click", () => {
    ["f-q", "f-cat", "f-price", "f-brand", "f-dev", "f-port"].forEach(
      (id) => (document.getElementById(id).value = "")
    );
    document.getElementById("f-watt").value = "0";
    document.getElementById("f-stock").checked = false;
    populateSubCategories();
    applyFilters();
  });

  window.addEventListener("compare-updated", applyFilters);
}

// ================= 3. TRANG CHI TIẾT SẢN PHẨM =================
function renderProductPage(main, products) {
  const id = new URLSearchParams(window.location.search).get("id");
  const p = products.find((item) => item.id === id) || products[0];

  if (!p) {
    main.innerHTML = `<div class="alert alert-warning">Không tìm thấy sản phẩm.</div>`;
    return;
  }

  const specsRows = Object.entries(p.specs || {})
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join("");

  const compatBadges = (p.compatibleDevices || [])
    .map((d) => `<span class="badge bg-light text-dark border me-1 mb-1"><i class="bi bi-check2-circle text-success"></i> ${esc(d)}</span>`)
    .join("");

  main.innerHTML = `
    <nav aria-label="breadcrumb" class="mb-3 small">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="./index.html">Trang chủ</a></li>
        <li class="breadcrumb-item"><a href="./catalog.html?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a></li>
        <li class="breadcrumb-item active">${esc(p.name)}</li>
      </ol>
    </nav>

    <div class="row g-4">
      <div class="col-md-5">
        <div class="card border-0 shadow-sm overflow-hidden">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" class="img-fluid">
        </div>
      </div>

      <div class="col-md-7">
        <div class="card border-0 shadow-sm p-4">
          <div class="small text-muted mb-1">${esc(p.brand)} · Danh mục con: <strong>${esc(p.subCategory)}</strong></div>
          <h3 class="fw-bold">${esc(p.name)}</h3>
          <div class="fs-3 fw-bold text-primary my-2">${formatVND(p.price)}</div>
          <div class="mb-3">
            Tình trạng:
            ${
              p.stock > 0
                ? `<span class="badge bg-success">Còn hàng (${p.stock} sản phẩm)</span>`
                : `<span class="badge bg-secondary">Hết hàng</span>`
            }
          </div>

          <div class="mb-3">
            <div class="small fw-semibold mb-1">Thiết bị tương thích tiêu biểu:</div>
            <div>${compatBadges || "Đa thiết bị"}</div>
          </div>

          <div class="d-flex align-items-center gap-2 mb-3 flex-wrap">
            <input type="number" id="pd-qty" class="form-control" value="1" min="1" max="${Math.max(1, p.stock)}" style="width: 90px" ${p.stock <= 0 ? "disabled" : ""}>
            <button class="btn btn-primary px-4" id="pd-add-cart" ${p.stock <= 0 ? "disabled" : ""}>
              <i class="bi bi-cart-plus"></i> Thêm vào giỏ hàng
            </button>
            <button class="btn btn-outline-dark" id="pd-compare">
              <i class="bi bi-layers-half"></i> So sánh cùng loại
            </button>
          </div>

          ${
            p.stock > 0
              ? `
            <div class="border-top pt-3 mt-2">
              <div class="small fw-bold text-uppercase text-muted mb-2">Mua nhanh một chạm (Không cần qua giỏ hàng)</div>
              <div id="pd-onetap-box"></div>
            </div>`
              : ""
          }
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm p-4 mt-4">
      <h5 class="fw-bold mb-3"><i class="bi bi-table text-primary me-2"></i>Bảng thông số kỹ thuật chuẩn hóa</h5>
      <div class="table-responsive">
        <table class="table table-bordered spec-table mb-0">
          <tbody>${specsRows}</tbody>
        </table>
      </div>
    </div>
  `;

  const getSelectedQty = () =>
    Math.max(1, Math.min(p.stock, Number(document.getElementById("pd-qty")?.value || 1)));

  document.getElementById("pd-add-cart")?.addEventListener("click", () => {
    const res = addToCart(p, getSelectedQty());
    showToast(res.message, res.ok ? "success" : "danger");
    refreshBadges();
  });

  document.getElementById("pd-compare")?.addEventListener("click", () => {
    const res = toggleCompareProduct(p);
    showToast(res.message, res.ok ? "dark" : "warning");
    refreshBadges();
  });

  if (p.stock > 0) {
    mountOneTapWallets(document.getElementById("pd-onetap-box"), {
      getItems: () => [{ ...p, qty: getSelectedQty() }],
      clearCartAfter: false
    });
  }
}

// ================= 4. TRANG SO SÁNH (2-4 SẢN PHẨM CÙNG LOẠI) =================
function renderComparePage(main, products) {
  const draw = () => {
    const saved = getCompareList();
    const selected = saved.map((s) => products.find((p) => p.id === s.id)).filter(Boolean);

    if (selected.length < 2) {
      main.innerHTML = `
        <div class="card border-0 shadow-sm p-4 text-center">
          <h4 class="fw-bold">So sánh thông số kỹ thuật (2–4 sản phẩm cùng danh mục con)</h4>
          <p class="text-muted">Bạn hiện mới chọn <strong>${selected.length}</strong> sản phẩm. Hãy chọn ít nhất 2 sản phẩm cùng danh mục con để đối chiếu.</p>
          <div class="d-flex justify-content-center gap-2 flex-wrap">
            <a href="./catalog.html" class="btn btn-primary">Tới trang Danh mục để chọn</a>
            <button class="btn btn-outline-dark" id="demo-compare-chargers">Nạp nhanh mẫu 3 Củ sạc GaN để xem thử</button>
          </div>
        </div>
      `;
      document.getElementById("demo-compare-chargers")?.addEventListener("click", () => {
        const chargers = products.filter((p) => p.subCategory === "Củ sạc").slice(0, 3);
        setCompareListDirect(chargers);
        refreshBadges();
        draw();
      });
      return;
    }

    // Tập hợp tất cả các trường thông số
    const allSpecKeys = [...new Set(selected.flatMap((p) => Object.keys(p.specs || {})))];

    const specRowsHTML = allSpecKeys
      .map((key) => {
        const vals = selected.map((p) => String(p.specs?.[key] ?? "—"));
        const isDiff = new Set(vals).size > 1;
        return `
          <tr class="${isDiff ? "diff-row" : "same-row"}">
            <th class="bg-light">${esc(key)} ${isDiff ? '<span class="badge bg-warning text-dark ms-1">Khác</span>' : ""}</th>
            ${vals.map((v) => `<td>${esc(v)}</td>`).join("")}
          </tr>
        `;
      })
      .join("");

    const priceDiff = new Set(selected.map((p) => p.price)).size > 1;

    main.innerHTML = `
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h4 class="fw-bold mb-0">So sánh: ${esc(selected[0].subCategory)} (${selected.length}/4 sản phẩm)</h4>
          <div class="small text-muted">Các dòng màu vàng làm nổi bật thông số khác biệt giữa các sản phẩm.</div>
        </div>
        <div class="d-flex align-items-center gap-3">
          <div class="form-check form-switch mb-0">
            <input class="form-check-input" type="checkbox" id="only-diff-toggle">
            <label class="form-check-label small fw-semibold" for="only-diff-toggle">Chỉ hiện điểm khác nhau</label>
          </div>
          <button class="btn btn-outline-danger btn-sm" id="btn-clear-all-compare">Xóa tất cả</button>
        </div>
      </div>

      <div class="card border-0 shadow-sm overflow-hidden">
        <div class="table-responsive">
          <table class="table table-bordered compare-table mb-0">
            <thead class="table-light">
              <tr>
                <th>Sản phẩm</th>
                ${selected
                  .map(
                    (p) => `
                  <th>
                    <div class="d-flex justify-content-between align-items-start mb-2">
                      <span class="badge bg-secondary">${esc(p.brand)}</span>
                      <button class="btn-close small btn-rm-comp" data-id="${esc(p.id)}" title="Bỏ sản phẩm"></button>
                    </div>
                    <a href="./product.html?id=${encodeURIComponent(p.id)}" class="fw-bold text-dark text-decoration-none d-block mb-2">${esc(p.name)}</a>
                    <button class="btn btn-primary btn-sm w-100 btn-add-comp-cart" data-id="${esc(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>
                      + Thêm vào giỏ
                    </button>
                  </th>`
                  )
                  .join("")}
              </tr>
            </thead>
            <tbody>
              <tr class="${priceDiff ? "diff-row" : "same-row"}">
                <th>Giá bán ${priceDiff ? '<span class="badge bg-warning text-dark ms-1">Khác</span>' : ""}</th>
                ${selected.map((p) => `<td class="fw-bold text-primary">${formatVND(p.price)}</td>`).join("")}
              </tr>
              ${specRowsHTML}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("only-diff-toggle")?.addEventListener("change", (e) => {
      main.querySelectorAll(".same-row").forEach((row) => {
        row.classList.toggle("d-none", e.target.checked);
      });
    });

    document.getElementById("btn-clear-all-compare")?.addEventListener("click", () => {
      clearCompareList();
      refreshBadges();
      draw();
    });

    main.querySelectorAll(".btn-rm-comp").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = products.find((x) => x.id === btn.dataset.id);
        if (p) toggleCompareProduct(p);
        refreshBadges();
        draw();
      });
    });

    main.querySelectorAll(".btn-add-comp-cart").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = products.find((x) => x.id === btn.dataset.id);
        if (!p) return;
        const res = addToCart(p, 1);
        showToast(res.message, res.ok ? "success" : "danger");
        refreshBadges();
      });
    });
  };

  draw();
}

// ================= 5. TRANG TƯ VẤN TƯƠNG THÍCH THIẾT BỊ =================
function evaluateCompatibility(device, product) {
  const reasons = [];

  // 1. Kiểm tra danh sách thiết bị tương thích hoặc quy tắc kích thước ốp lưng
  if (product.subCategory === "Ốp lưng" || product.subCategory === "Kính cường lực") {
    if (!(product.compatibleDevices || []).includes(device.name)) return null;
    reasons.push(
      `Kích thước khuôn ${product.targetScreenInch || device.screenInch} inch vừa khít thân máy ${device.name}.`
    );
    if (product.magSafe && device.magSafe) {
      reasons.push("Tích hợp vòng từ tính đồng bộ chuẩn MagSafe mặt lưng máy.");
    }
    return reasons;
  }

  // 2. Quy tắc MagSafe
  if (product.magSafe) {
    if (!device.magSafe) return null;
    reasons.push(`Thiết bị ${device.name} hỗ trợ chuẩn hít từ tính MagSafe không dây.`);
  }

  // 3. Quy tắc Cổng kết nối & Loại máy
  if (product.subCategory === "Cáp sạc") {
    if (product.port !== device.port) return null;
    reasons.push(`Đầu cáp chuẩn ${product.port} cắm trực tiếp vào cổng sạc của ${device.name}.`);
  } else if (product.subCategory === "Hub chuyển đổi") {
    if (device.deviceType === "Điện thoại" || device.port !== "USB-C") return null;
    reasons.push(`Mở rộng cổng xuất hình và dữ liệu qua cổng ${device.port} của ${device.deviceType}.`);
  } else if (product.category === "Phụ kiện máy tính" && device.deviceType === "Điện thoại") {
    return null;
  } else if (product.port === "Bluetooth") {
    reasons.push(`Kết nối không dây Bluetooth tương thích ổn định với ${device.name}.`);
  } else if (product.port === "USB-C" && device.port === "USB-C") {
    reasons.push(`Cùng chuẩn giao tiếp USB-C phổ biến với ${device.name}.`);
  } else if (product.subCategory === "Củ sạc" && device.port === "Lightning") {
    reasons.push(`Cổng ra USB-C PD dùng kết hợp cáp USB-C to Lightning để sạc nhanh cho ${device.name}.`);
  } else if (!(product.compatibleDevices || []).includes(device.name)) {
    return null;
  }

  // 4. Quy tắc Công suất sạc (W)
  if (product.powerW > 0 && product.category === "Sạc và cáp") {
    if (product.subCategory === "Củ sạc") {
      if (product.powerW < device.maxWatt * 0.65) return null; // Loại củ sạc quá yếu so với laptop
      if (product.powerW >= device.maxWatt) {
        reasons.push(
          `Công suất ${product.powerW}W đáp ứng tối đa tốc độ sạc nhanh ${device.maxWatt}W của máy (tự điều chỉnh dòng qua USB-PD).`
        );
      } else {
        reasons.push(`Cung cấp ${product.powerW}W gọn nhẹ (máy hỗ trợ tối đa ${device.maxWatt}W).`);
      }
    } else {
      reasons.push(`Hỗ trợ truyền tải công suất tới ${product.powerW}W an toàn cho thiết bị.`);
    }
  }

  return reasons.length ? reasons : null;
}

function renderCompatibilityPage(main, products, devices) {
  main.innerHTML = `
    <div class="card border-0 shadow-sm p-4 mb-4">
      <h4 class="fw-bold mb-2"><i class="bi bi-magic text-primary me-2"></i>Công cụ tư vấn độ tương thích thiết bị</h4>
      <p class="text-muted small mb-3">
        Chọn thiết bị bạn đang sử dụng. Hệ thống đối chiếu tự động 4 quy tắc: <strong>Cổng kết nối</strong>, <strong>Công suất sạc tối đa (W)</strong>, <strong>Kích thước / Loại máy</strong> và <strong>Hỗ trợ MagSafe</strong>.
      </p>
      <div class="row g-3 align-items-end">
        <div class="col-md-6">
          <label class="form-label fw-semibold">Thiết bị của bạn</label>
          <select id="compat-device-select" class="form-select">
            ${devices.map((d) => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.deviceType)})</option>`).join("")}
          </select>
        </div>
        <div class="col-md-6" id="device-spec-summary"></div>
      </div>
    </div>

    <div id="compat-results"></div>
  `;

  const sel = document.getElementById("compat-device-select");
  const summaryEl = document.getElementById("device-spec-summary");
  const resEl = document.getElementById("compat-results");

  const updateAdvisor = () => {
    const dev = devices.find((d) => d.id === sel.value) || devices[0];
    if (!dev) return;

    summaryEl.innerHTML = `
      <div class="bg-light border rounded-3 p-2 small d-flex flex-wrap gap-3">
        <span><strong>Loại:</strong> ${esc(dev.deviceType)}</span>
        <span><strong>Cổng:</strong> ${esc(dev.port)}</span>
        <span><strong>Sạc tối đa:</strong> ${esc(dev.maxWatt)} W</span>
        <span><strong>MagSafe:</strong> ${dev.magSafe ? '<span class="text-success fw-bold">Có</span>' : "Không"}</span>
      </div>
    `;

    const matched = products
      .map((p) => ({ product: p, reasons: evaluateCompatibility(dev, p) }))
      .filter((x) => x.reasons !== null);

    resEl.innerHTML = `
      <h5 class="fw-bold mb-3">Gợi ý ${matched.length} phụ kiện tương thích cho ${esc(dev.name)}</h5>
      <div class="row g-3">
        ${matched
          .map(
            ({ product: p, reasons }) => `
          <div class="col-md-6">
            <div class="card border-0 shadow-sm h-100 p-3">
              <div class="d-flex gap-3">
                <img src="${esc(p.image)}" alt="${esc(p.name)}" style="width: 110px; height: 85px; object-fit: cover" class="rounded">
                <div class="flex-grow-1">
                  <div class="small text-muted">${esc(p.subCategory)} · ${esc(p.brand)}</div>
                  <a href="./product.html?id=${encodeURIComponent(p.id)}" class="fw-bold text-dark text-decoration-none">${esc(p.name)}</a>
                  <div class="fw-bold text-primary mt-1">${formatVND(p.price)}</div>
                </div>
              </div>
              <div class="bg-success bg-opacity-10 border border-success border-opacity-25 rounded-3 p-2 mt-3 small">
                <div class="fw-semibold text-success mb-1"><i class="bi bi-check-circle-fill"></i> Lý do tương thích:</div>
                <ul class="mb-0 ps-3">
                  ${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}
                </ul>
              </div>
              <div class="mt-3 text-end">
                <button class="btn btn-sm btn-primary btn-compat-add" data-id="${esc(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>
                  ${p.stock <= 0 ? "Hết hàng" : "+ Thêm vào giỏ"}
                </button>
              </div>
            </div>
          </div>`
          )
          .join("")}
      </div>
    `;

    resEl.querySelectorAll(".btn-compat-add").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = products.find((x) => x.id === btn.dataset.id);
        if (!prod) return;
        const r = addToCart(prod, 1);
        showToast(r.message, r.ok ? "success" : "danger");
        refreshBadges();
      });
    });
  };

  sel.addEventListener("change", updateAdvisor);
  updateAdvisor();
}

// ================= 6. TRANG GIỎ HÀNG =================
function renderCartPage(main) {
  const draw = () => {
    const cart = getCart();
    if (!cart.length) {
      main.innerHTML = `
        <div class="card border-0 shadow-sm p-5 text-center">
          <i class="bi bi-cart-x display-4 text-muted"></i>
          <h4 class="fw-bold mt-3">Giỏ hàng của bạn đang trống</h4>
          <p class="text-muted">Hãy chọn thêm phụ kiện công nghệ hoặc dùng công cụ Tư vấn tương thích.</p>
          <div><a href="./catalog.html" class="btn btn-primary px-4">Xem danh mục sản phẩm</a></div>
        </div>
      `;
      return;
    }

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

    main.innerHTML = `
      <h4 class="fw-bold mb-3">Giỏ hàng của bạn</h4>
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm p-3">
            ${cart
              .map(
                (item) => `
              <div class="d-flex align-items-center gap-3 py-3 border-bottom flex-wrap">
                <img src="${esc(item.image)}" alt="${esc(item.name)}" style="width: 80px; height: 60px; object-fit: cover" class="rounded">
                <div class="flex-grow-1">
                  <a href="./product.html?id=${encodeURIComponent(item.id)}" class="fw-semibold text-dark text-decoration-none">${esc(item.name)}</a>
                  <div class="small text-muted">${formatVND(item.price)} / sản phẩm</div>
                </div>
                <div class="d-flex align-items-center gap-1">
                  <button class="btn btn-outline-secondary btn-sm btn-qty" data-id="${esc(item.id)}" data-delta="-1">−</button>
                  <span class="px-2 fw-semibold">${item.qty}</span>
                  <button class="btn btn-outline-secondary btn-sm btn-qty" data-id="${esc(item.id)}" data-delta="1">+</button>
                </div>
                <div class="fw-bold text-primary" style="min-width: 110px; text-align: right">
                  ${formatVND(item.price * item.qty)}
                </div>
                <button class="btn btn-outline-danger btn-sm btn-del" data-id="${esc(item.id)}">
                  <i class="bi bi-trash"></i>
                </button>
              </div>`
              )
              .join("")}
            <div class="pt-3 text-end">
              <button class="btn btn-link btn-sm text-danger text-decoration-none" id="btn-empty-cart">Xóa toàn bộ giỏ hàng</button>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card border-0 shadow-sm p-4">
            <h5 class="fw-bold mb-3">Tóm tắt đơn hàng</h5>
            <div class="d-flex justify-content-between mb-2">
              <span class="text-muted">Tạm tính</span>
              <span>${formatVND(total)}</span>
            </div>
            <div class="d-flex justify-content-between mb-3">
              <span class="text-muted">Phí vận chuyển</span>
              <span class="text-success fw-semibold">Miễn phí</span>
            </div>
            <div class="d-flex justify-content-between border-top pt-3 mb-3">
              <span class="fw-bold">Tổng cộng</span>
              <span class="fs-5 fw-bold text-primary">${formatVND(total)}</span>
            </div>

            <div class="mb-3">
              <div class="small fw-bold text-uppercase text-muted mb-2">Thanh toán một chạm ngay từ giỏ</div>
              <div id="cart-onetap-box"></div>
            </div>

            <a href="./checkout.html" class="btn btn-primary w-100 fw-semibold">
              Tiến hành thanh toán (Ví / COD) <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    `;

    main.querySelectorAll(".btn-qty").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = cart.find((i) => i.id === btn.dataset.id);
        if (!item) return;
        updateCartQty(item.id, item.qty + Number(btn.dataset.delta));
        refreshBadges();
        draw();
      });
    });

    main.querySelectorAll(".btn-del").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeFromCart(btn.dataset.id);
        refreshBadges();
        draw();
      });
    });

    document.getElementById("btn-empty-cart")?.addEventListener("click", () => {
      clearCart();
      refreshBadges();
      draw();
    });

    mountOneTapWallets(document.getElementById("cart-onetap-box"), {
      getItems: () => getCart(),
      clearCartAfter: true
    });
  };

  draw();
}

// ================= 7. TRANG THANH TOÁN & PHÂN TÍCH BẢO MẬT =================
function renderCheckoutPage(main) {
  const cart = getCart();
  if (!cart.length) {
    main.innerHTML = `
      <div class="alert alert-info">
        Giỏ hàng đang trống. <a href="./catalog.html" class="alert-link">Quay lại chọn sản phẩm</a>.
      </div>`;
    return;
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const currentSim = getSimMode();

  main.innerHTML = `
    <div class="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2 small">
      <div>
        <i class="bi bi-sliders me-1"></i>
        <strong>Thanh công cụ kiểm thử Đồ án (Demo):</strong> Chọn kịch bản phản hồi của Ví một chạm
      </div>
      <select id="sim-mode-select" class="form-select form-select-sm" style="width: auto">
        <option value="normal" ${currentSim === "normal" ? "selected" : ""}>Hoạt động bình thường (TEST / Mô phỏng)</option>
        <option value="error" ${currentSim === "error" ? "selected" : ""}>Giả lập lỗi cổng thanh toán</option>
        <option value="unsupported" ${currentSim === "unsupported" ? "selected" : ""}>Giả lập thiết bị không hỗ trợ ví</option>
      </select>
    </div>

    <div class="row g-4">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm p-4 mb-4">
          <span class="badge bg-primary align-self-start mb-2">Khuyên dùng · Không cần nhập biểu mẫu</span>
          <h5 class="fw-bold">1. Thanh toán một chạm (Google Pay / Apple Pay)</h5>
          <p class="small text-muted">
            Hệ thống tự động trích xuất Họ tên, Số điện thoại, Email và Địa chỉ nhận hàng từ Ví điện tử của bạn để rút gọn toàn bộ bước nhập liệu thủ công.
          </p>
          <div id="checkout-onetap-box"></div>
        </div>

        <div class="card border-0 shadow-sm p-4">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="fw-bold mb-0">2. Thanh toán khi nhận hàng (COD dự phòng)</h5>
            <button type="button" class="btn btn-outline-secondary btn-sm" id="fill-fake-cod">
              Điền nhanh thông tin giả Demo
            </button>
          </div>
          <p class="small text-muted">Dùng khi thiết bị không hỗ trợ ví điện tử. Vui lòng chỉ nhập thông tin giả lập khi demo.</p>
          <form id="cod-form" class="row g-3">
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Họ và tên người nhận</label>
              <input type="text" id="cod-name" class="form-control" required placeholder="VD: Trần Thị Demo">
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Số điện thoại</label>
              <input type="tel" id="cod-phone" class="form-control" required placeholder="VD: 0912345678">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold">Địa chỉ nhận hàng</label>
              <input type="text" id="cod-addr" class="form-control" required placeholder="VD: 456 Lê Lợi, Quận 1, TP.HCM">
            </div>
            <div class="col-12">
              <button type="submit" class="btn btn-dark w-100 fw-semibold">Đặt hàng COD (${formatVND(total)})</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="card border-0 shadow-sm p-4 mb-4">
          <h5 class="fw-bold mb-3">Đơn hàng (${cart.length} mặt hàng)</h5>
          ${cart
            .map(
              (i) => `
            <div class="d-flex justify-content-between small mb-2">
              <span>${esc(i.name)} × ${i.qty}</span>
              <span class="fw-semibold">${formatVND(i.price * i.qty)}</span>
            </div>`
            )
            .join("")}
          <div class="d-flex justify-content-between border-top pt-3 mt-2">
            <span class="fw-bold">Tổng thanh toán</span>
            <span class="fs-5 fw-bold text-primary">${formatVND(total)}</span>
          </div>
        </div>

        <div class="card border-0 shadow-sm p-4">
          <h6 class="fw-bold mb-2"><i class="bi bi-shield-check text-success me-1"></i>Phân tích cơ chế Tokenization & Sinh trắc học</h6>
          <div class="table-responsive">
            <table class="table table-sm table-bordered small mb-2">
              <thead class="table-light">
                <tr>
                  <th>Tiêu chí</th>
                  <th>Apple Pay</th>
                  <th>Google Pay</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Token</th>
                  <td>Mã thiết bị (DPAN) thay số thẻ thật, kèm mã bảo mật (cryptogram) từng giao dịch.</td>
                  <td>Token thiết bị với thẻ trong ví Android (CRYPTOGRAM_3DS); thẻ chỉ lưu tài khoản Google (PAN_ONLY) không có token thiết bị.</td>
                </tr>
                <tr>
                  <th>Xác thực</th>
                  <td>Face ID, Touch ID hoặc mật mã máy.</td>
                  <td>Vân tay, khuôn mặt, khóa màn hình; PAN_ONLY có thể yêu cầu thêm 3-D Secure.</td>
                </tr>
                <tr>
                  <th>Dữ liệu sinh trắc</th>
                  <td>Xử lý nội bộ trên thiết bị, website không nhận được.</td>
                  <td>Xử lý nội bộ trên thiết bị, website không nhận được.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="small text-muted">
            <strong>Lưu ý kiến trúc:</strong> Bản demo chạy tĩnh trên GitHub Pages (không có máy chủ riêng), nên không lưu token thanh toán. Trong hệ thống thương mại thật, máy chủ Backend phải tính lại tổng tiền từ CSDL và chuyển tiếp token mã hóa sang Payment Gateway.
          </div>
        </div>
      </div>
    </div>
  `;

  const walletBox = document.getElementById("checkout-onetap-box");
  mountOneTapWallets(walletBox, {
    getItems: () => getCart(),
    clearCartAfter: true
  });

  document.getElementById("sim-mode-select").addEventListener("change", (e) => {
    setSimMode(e.target.value);
    mountOneTapWallets(walletBox, {
      getItems: () => getCart(),
      clearCartAfter: true
    });
  });

  document.getElementById("fill-fake-cod").addEventListener("click", () => {
    document.getElementById("cod-name").value = "Trần Thị Demo (Thông tin giả)";
    document.getElementById("cod-phone").value = "0987654321";
    document.getElementById("cod-addr").value = "99 Võ Văn Ngân, TP. Thủ Đức, TP.HCM";
  });

  document.getElementById("cod-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const created = await createOrder({
        items: cart,
        totalAmount: total,
        paymentMethod: "COD (Thanh toán khi nhận hàng)",
        status: "Chờ giao hàng (COD)",
        shippingInfo: {
          name: document.getElementById("cod-name").value.trim(),
          phone: document.getElementById("cod-phone").value.trim(),
          email: "cod.demo@example.com",
          address: document.getElementById("cod-addr").value.trim()
        }
      });
      clearCart();
      saveOrderSession({ ok: true, ...created });
      window.location.href = "./result.html";
    } catch (err) {
      showToast("Lỗi tạo đơn hàng: " + err.message, "danger");
    }
  });
}

// ================= 8. TRANG KẾT QUẢ ĐƠN HÀNG =================
function renderResultPage(main) {
  const res = getOrderSession();
  if (!res) {
    main.innerHTML = `
      <div class="card border-0 shadow-sm p-5 text-center">
        <h5 class="fw-bold">Chưa có thông tin đơn hàng trong phiên hiện tại</h5>
        <div><a href="./index.html" class="btn btn-primary mt-2">Về trang chủ</a></div>
      </div>`;
    return;
  }

  if (!res.ok) {
    main.innerHTML = `
      <div class="card border-0 shadow-sm p-4 p-md-5 text-center mx-auto" style="max-width: 640px">
        <div class="text-danger display-4 mb-2"><i class="bi bi-x-circle-fill"></i></div>
        <h3 class="fw-bold text-danger">Thanh toán không thành công</h3>
        <p class="text-muted mb-3">Mã tham chiếu lỗi: <strong>${esc(res.orderId)}</strong> · Phương thức: <strong>${esc(res.paymentMethod)}</strong></p>
        <div class="alert alert-danger text-start small">
          <strong>Nguyên nhân:</strong> ${esc(res.errorReason || "Giao dịch bị từ chối.")}
        </div>
        <div class="d-flex justify-content-center gap-2 mt-2">
          <a href="./checkout.html" class="btn btn-primary">Thử lại hoặc đổi sang COD</a>
          <a href="./cart.html" class="btn btn-outline-secondary">Kiểm tra giỏ hàng</a>
        </div>
      </div>
    `;
    return;
  }

  main.innerHTML = `
    <div class="card border-0 shadow-sm p-4 p-md-5 mx-auto" style="max-width: 700px">
      <div class="text-center mb-4">
        <div class="text-success display-4 mb-2"><i class="bi bi-check-circle-fill"></i></div>
        <h3 class="fw-bold text-success">Đặt hàng thành công!</h3>
        <div class="text-muted">Mã đơn hàng: <span class="badge bg-dark fs-6">${esc(res.orderId)}</span></div>
      </div>

      <div class="bg-light rounded-3 p-3 mb-3 small">
        <div class="row g-2">
          <div class="col-sm-6"><strong>Phương thức:</strong> ${esc(res.paymentMethod)}</div>
          <div class="col-sm-6"><strong>Trạng thái:</strong> ${esc(res.status)}</div>
          <div class="col-sm-6"><strong>Người nhận:</strong> ${esc(res.shippingInfo?.receiverName)}</div>
          <div class="col-sm-6"><strong>Điện thoại:</strong> ${esc(res.shippingInfo?.phone)}</div>
          <div class="col-12"><strong>Giao tới:</strong> ${esc(res.shippingInfo?.address)}</div>
        </div>
      </div>

      <h6 class="fw-bold">Chi tiết sản phẩm</h6>
      <ul class="list-group list-group-flush mb-3 small">
        ${(res.items || [])
          .map(
            (i) => `
          <li class="list-group-item d-flex justify-content-between px-0">
            <span>${esc(i.name)} × ${i.qty}</span>
            <span class="fw-semibold">${formatVND(i.price * i.qty)}</span>
          </li>`
          )
          .join("")}
      </ul>

      <div class="d-flex justify-content-between align-items-center border-top pt-3 mb-4">
        <span class="fw-bold">Tổng tiền</span>
        <span class="fs-4 fw-bold text-primary">${formatVND(res.totalAmount)}</span>
      </div>

      <div class="alert alert-success small mb-3">
        <i class="bi bi-shield-lock-fill"></i> Đã ghi nhận đơn hàng tuân thủ bảo mật: Không lưu số thẻ PAN hay token thanh toán lên cơ sở dữ liệu.
      </div>

      <div class="text-center">
        <a href="./catalog.html" class="btn btn-primary px-4">Tiếp tục mua sắm</a>
      </div>
    </div>
  `;
}

// ================= 9. TRANG CHÍNH SÁCH =================
function renderPolicyPage(main) {
  main.innerHTML = `
    <h3 class="fw-bold mb-4">Chính sách bán hàng & Bảo vệ dữ liệu cá nhân</h3>
    <div class="row g-4">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4 h-100">
          <h5 class="fw-bold text-primary"><i class="bi bi-arrow-repeat me-2"></i>1. Chính sách đổi trả</h5>
          <p class="small text-muted mb-0">
            Đổi mới 1-đổi-1 trong 15 ngày đầu nếu phụ kiện phát sinh lỗi phần cứng từ nhà sản xuất (sạc không vào điện, lệch chuẩn công suất công bố, lỗi chip cáp MFi/E-Marker). Sản phẩm đổi trả cần giữ nguyên tem nhận diện và hộp phụ kiện đi kèm.
          </p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4 h-100">
          <h5 class="fw-bold text-primary"><i class="bi bi-patch-check me-2"></i>2. Chính sách bảo hành</h5>
          <p class="small text-muted mb-0">
            Bảo hành chính hãng từ 12 đến 24 tháng tùy thương hiệu (Anker, Ugreen, Baseus, Logitech, SanDisk, Sony) thông qua mã đơn hàng điện tử mà không cần giữ phiếu giấy.
          </p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4 h-100">
          <h5 class="fw-bold text-primary"><i class="bi bi-truck me-2"></i>3. Chính sách giao hàng</h5>
          <p class="small text-muted mb-0">
            Giao nhanh nội thành từ 2–4 giờ và toàn quốc từ 1–3 ngày làm việc. Địa chỉ giao nhận có thể được điền tự động từ Ví Google Pay / Apple Pay để hạn chế sai sót khi nhập tay.
          </p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm p-4 h-100">
          <h5 class="fw-bold text-primary"><i class="bi bi-fingerprint me-2"></i>4. Bảo mật thanh toán & Dữ liệu cá nhân</h5>
          <p class="small text-muted mb-0">
            Website áp dụng thanh toán một chạm dựa trên cơ chế <strong>Tokenization</strong>. Dữ liệu sinh trắc học (Face ID, Touch ID, vân tay) chỉ được đối chiếu cục bộ trên phần cứng bảo mật của thiết bị người dùng; website không tiếp nhận sinh trắc học và không lưu số thẻ thật hay token giao dịch trên Firestore.
          </p>
        </div>
      </div>
    </div>
  `;
}