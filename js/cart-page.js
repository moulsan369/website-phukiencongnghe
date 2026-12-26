import { getCart, updateCartQty, removeFromCart, getCartTotal } from "./storage.js";
import { initSharedLayout, formatVND } from "./components.js";
import { mountOneTapWallets } from "./payment.js";

initSharedLayout();

function renderCartPage() {
  const box = document.getElementById("cart-items-box");
  const totalEl = document.getElementById("cart-total-price");
  const items = getCart();
  totalEl.textContent = formatVND(getCartTotal());

  if (!items.length) {
    box.innerHTML = `
      <div class="detail-panel p-5 text-center">
        <i class="bi bi-bag-x display-5 text-muted d-block mb-2"></i>
        <p class="mb-3">Giỏ hàng đang trống.</p>
        <a href="./catalog.html" class="btn btn-accent btn-sm px-4">Tiếp tục mua sắm</a>
      </div>`;
    return;
  }

  box.innerHTML = `
    <div class="detail-panel p-3">
      ${items.map(item => `
        <div class="d-flex align-items-center justify-content-between border-bottom py-3 gap-2">
          <img src="${item.image}" class="rounded border bg-white p-1" style="width:68px;height:68px;object-fit:contain">
          <div class="flex-grow-1 min-w-0">
            <a href="./product.html?id=${item.id}" class="fw-semibold text-body text-decoration-none d-block text-truncate">${item.name}</a>
            ${item.variant ? `<div class="small text-muted">${item.variant}</div>` : ""}
            <div class="text-danger small fw-bold">${formatVND(item.price)}</div>
          </div>
          <input type="number" min="1" max="${item.stock}" value="${item.qty}"
                 class="form-control form-control-sm qty-input" style="width:72px"
                 data-id="${item.id}" data-variant="${item.variant || ""}">
          <button class="btn btn-sm btn-outline-danger btn-rm-item"
                  data-id="${item.id}" data-variant="${item.variant || ""}">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `).join("")}
    </div>
  `;

  box.querySelectorAll(".qty-input").forEach(inp => {
    inp.onchange = () => {
      updateCartQty(inp.dataset.id, Number(inp.value), inp.dataset.variant || "");
      renderCartPage();
    };
  });
  box.querySelectorAll(".btn-rm-item").forEach(btn => {
    btn.onclick = () => {
      removeFromCart(btn.dataset.id, btn.dataset.variant || "");
      renderCartPage();
    };
  });
}

renderCartPage();
window.addEventListener("storageUpdated", renderCartPage);

window.addEventListener("load", () => {
  mountOneTapWallets({
    containerId: "cart-onetap-wallets",
    getItemsFn: () => getCart(),
    clearCartOnSuccess: true
  });
});
