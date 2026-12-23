import { getCart, getCompareList, clearCompareList } from "./store.js";
import { isFirebaseConfigured } from "./firebase.js";

export function formatVND(amount) {
  return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
}

export function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function initLayout() {
  const page = document.body.dataset.page || "";
  const navEl = document.getElementById("app-navbar");
  const footEl = document.getElementById("app-footer");

  if (navEl) {
    navEl.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center gap-2" href="./index.html">
            <i class="bi bi-cpu-fill text-info"></i> TechGear
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              <li class="nav-item"><a class="nav-link ${page === "home" ? "active" : ""}" href="./index.html">Trang chủ</a></li>
              <li class="nav-item"><a class="nav-link ${page === "catalog" ? "active" : ""}" href="./catalog.html">Danh mục</a></li>
              <li class="nav-item"><a class="nav-link ${page === "compatibility" ? "active" : ""}" href="./compatibility.html"><i class="bi bi-magic"></i> Tư vấn tương thích</a></li>
              <li class="nav-item"><a class="nav-link ${page === "compare" ? "active" : ""}" href="./compare.html">So sánh <span id="nav-compare-badge" class="badge bg-warning text-dark ms-1">0</span></a></li>
              <li class="nav-item"><a class="nav-link ${page === "policy" ? "active" : ""}" href="./policy.html">Chính sách</a></li>
            </ul>
            <div class="d-flex align-items-center gap-2">
              <span class="badge ${isFirebaseConfigured() ? "bg-success" : "bg-secondary"} d-none d-md-inline-block">
                ${isFirebaseConfigured() ? "Firestore: Đã kết nối" : "Chế độ Dữ liệu mẫu"}
              </span>
              <a href="./cart.html" class="btn btn-outline-info btn-sm position-relative">
                <i class="bi bi-bag-check"></i> Giỏ hàng
                <span id="nav-cart-badge" class="badge bg-danger ms-1">0</span>
              </a>
            </div>
          </div>
        </div>
      </nav>
    `;
  }

  if (footEl) {
    footEl.innerHTML = `
      <footer class="bg-dark text-light py-4 mt-5">
        <div class="container small">
          <div class="row g-3 align-items-center">
            <div class="col-md-8">
              <div class="fw-bold text-info mb-1">TechGear — Đồ án Thương mại điện tử (Phụ kiện công nghệ)</div>
              <div class="text-secondary">
                Website phục vụ mục đích học tập. Google Pay hoạt động ở chế độ <strong>TEST</strong> (không trừ tiền thật),
                Apple Pay là <strong>màn hình mô phỏng</strong>. Không thu thập dữ liệu sinh trắc học và không lưu số thẻ/token thanh toán.
              </div>
            </div>
            <div class="col-md-4 text-md-end">
              <a href="./policy.html" class="text-decoration-none text-info me-3">Chính sách & Bảo mật</a>
              <a href="./compatibility.html" class="text-decoration-none text-light">Tư vấn thiết bị</a>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  // Khung Toast, Thanh So sánh nổi & Modal Apple Pay Mô phỏng
  const extra = document.createElement("div");
  extra.innerHTML = `
    <div id="compare-bar-wrap"></div>
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1090" id="toast-area"></div>

    <div class="modal fade" id="applePaySimModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content apple-sim-sheet">
          <div class="sim-watermark">
            <i class="bi bi-exclamation-triangle-fill"></i> MÀN HÌNH APPLE PAY MÔ PHỎNG — KHÔNG TRỪ TIỀN THẬT
          </div>
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold"><i class="bi bi-apple"></i> Apple Pay <span class="badge bg-secondary ms-1">Mô phỏng</span></h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
          </div>
          <div class="modal-body">
            <div class="bg-light rounded-3 p-3 mb-3 small">
              <div class="d-flex justify-content-between border-bottom pb-2 mb-2">
                <span class="text-muted">Thẻ trong Ví (DPAN)</span>
                <span class="fw-semibold">Apple Pay Token •••• 8899</span>
              </div>
              <div class="d-flex justify-content-between border-bottom pb-2 mb-2">
                <span class="text-muted">Liên hệ (tự lấy từ Ví)</span>
                <span class="fw-semibold text-end">Nguyễn Văn Demo · 0901234567<br>demo.wallet@icloud.example</span>
              </div>
              <div class="d-flex justify-content-between">
                <span class="text-muted">Giao tới (tự lấy từ Ví)</span>
                <span class="fw-semibold text-end">123 Đường Công Nghệ, Q.1, TP.HCM</span>
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mb-3 px-1">
              <span class="text-uppercase small text-muted fw-semibold">Thanh toán cho TechGear Demo</span>
              <span class="fs-5 fw-bold text-primary" id="ap-sim-amount">0 ₫</span>
            </div>

            <div class="text-center py-2">
              <div class="faceid-ring mb-2"><i class="bi bi-person-bounding-box"></i></div>
              <div class="small text-muted" id="ap-sim-status">
                Xác thực Face ID / Touch ID cục bộ trên Secure Enclave (Website không nhận dữ liệu sinh trắc)
              </div>
            </div>
          </div>
          <div class="modal-footer flex-column align-items-stretch gap-2 border-0 pt-0">
            <button type="button" class="btn btn-dark fw-semibold" id="ap-btn-confirm">
              <i class="bi bi-shield-check"></i> Xác thực Face ID & Thanh toán (Mô phỏng)
            </button>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-outline-secondary btn-sm w-50" id="ap-btn-cancel">
                Người dùng hủy
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm w-50" id="ap-btn-fail">
                Giả lập lỗi thanh toán
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(extra);

  refreshBadges();
}

export function refreshBadges() {
  const cart = getCart();
  const compare = getCompareList();
  const cartCount = cart.reduce((sum, i) => sum + Number(i.qty || 0), 0);

  const cartBadge = document.getElementById("nav-cart-badge");
  const compBadge = document.getElementById("nav-compare-badge");
  if (cartBadge) cartBadge.textContent = cartCount;
  if (compBadge) compBadge.textContent = compare.length;

  const barWrap = document.getElementById("compare-bar-wrap");
  const page = document.body.dataset.page;
  if (!barWrap) return;

  if (compare.length === 0 || page === "compare") {
    barWrap.innerHTML = "";
    return;
  }

  barWrap.innerHTML = `
    <div class="compare-floating-bar d-flex align-items-center gap-3 flex-wrap">
      <span class="small">
        <i class="bi bi-layers-half text-warning me-1"></i>
        Đang chọn <strong>${compare.length}/4</strong> (${esc(compare[0].subCategory)})
      </span>
      <a href="./compare.html" class="btn btn-warning btn-sm fw-semibold ${compare.length < 2 ? "disabled" : ""}">
        So sánh ngay ${compare.length < 2 ? "(Chọn thêm 1)" : ""}
      </a>
      <button type="button" class="btn btn-sm btn-outline-light" id="clear-compare-floating">Xóa</button>
    </div>
  `;

  document.getElementById("clear-compare-floating")?.addEventListener("click", () => {
    clearCompareList();
    refreshBadges();
    window.dispatchEvent(new CustomEvent("compare-updated"));
  });
}

export function showToast(message, variant = "dark") {
  const area = document.getElementById("toast-area");
  if (!area) return;
  const el = document.createElement("div");
  el.className = `toast align-items-center text-bg-${variant} border-0 show mb-2`;
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${esc(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto"></button>
    </div>
  `;
  el.querySelector("button").addEventListener("click", () => el.remove());
  area.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

export function openApplePaySimulation({ totalAmount, onConfirm, onCancel, onFail }) {
  const modalEl = document.getElementById("applePaySimModal");
  if (!modalEl || !window.bootstrap) return;

  document.getElementById("ap-sim-amount").textContent = formatVND(totalAmount);
  const statusEl = document.getElementById("ap-sim-status");
  statusEl.textContent =
    "Xác thực Face ID / Touch ID cục bộ trên Secure Enclave (Website không nhận dữ liệu sinh trắc)";

  const bsModal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
  let handled = false;

  const replaceBtn = (id, handler) => {
    const oldBtn = document.getElementById(id);
    const newBtn = oldBtn.cloneNode(true);
    oldBtn.parentNode.replaceChild(newBtn, oldBtn);
    newBtn.addEventListener("click", handler);
    return newBtn;
  };

  replaceBtn("ap-btn-confirm", async () => {
    handled = true;
    statusEl.innerHTML = `<span class="text-success fw-semibold">Đã xác thực Face ID! Đang sinh DPAN + Cryptogram giao dịch...</span>`;
    setTimeout(async () => {
      bsModal.hide();
      await onConfirm({
        name: "Nguyễn Văn Demo (Ví Apple Pay)",
        phone: "0901234567",
        email: "demo.wallet@icloud.example",
        address: "123 Đường Công Nghệ, Quận 1, TP.HCM"
      });
    }, 650);
  });

  replaceBtn("ap-btn-cancel", () => {
    handled = true;
    bsModal.hide();
    onCancel?.();
  });

  replaceBtn("ap-btn-fail", () => {
    handled = true;
    bsModal.hide();
    onFail?.();
  });

  modalEl.addEventListener(
    "hidden.bs.modal",
    () => {
      if (!handled) onCancel?.();
    },
    { once: true }
  );

  bsModal.show();
}