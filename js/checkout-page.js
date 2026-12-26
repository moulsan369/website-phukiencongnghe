import { createOrderRecord } from "./firebase-config.js";
import { getCart, getCartTotal, clearCart } from "./storage.js";
import { initSharedLayout, formatVND, showToast } from "./components.js";
import { mountOneTapWallets } from "./payment.js";

initSharedLayout();

function renderSummary() {
  const summaryEl = document.getElementById("checkout-summary");
  const items = getCart();
  summaryEl.innerHTML = `
    <h2 class="h6 fw-bold mb-3">Tóm tắt đơn hàng (${items.length} mặt hàng)</h2>
    <ul class="list-group list-group-flush mb-3 small">
      ${items.length ? items.map(i => `
        <li class="list-group-item d-flex justify-content-between px-0 bg-transparent">
          <span>${i.name}${i.variant ? ` (${i.variant})` : ""} × ${i.qty}</span>
          <strong>${formatVND(i.price * i.qty)}</strong>
        </li>
      `).join("") : `<li class="list-group-item px-0 bg-transparent text-muted">Giỏ hàng đang trống.</li>`}
    </ul>
    <div class="d-flex justify-content-between fs-5 fw-bold">
      <span>Tổng thanh toán:</span>
      <span class="text-danger">${formatVND(getCartTotal())}</span>
    </div>
  `;
}

renderSummary();
window.addEventListener("storageUpdated", renderSummary);

window.addEventListener("load", () => {
  mountOneTapWallets({
    containerId: "checkout-onetap-wallets",
    getItemsFn: () => getCart(),
    clearCartOnSuccess: true
  });
});

document.getElementById("cod-checkout-form").onsubmit = async e => {
  e.preventDefault();
  const items = getCart();
  if (!items.length) return showToast("Giỏ hàng đang trống!", "warning");
  try {
    const orderId = await createOrderRecord({
      items,
      totalAmount: getCartTotal(),
      paymentMethod: "COD",
      shippingInfo: {
        fullName: document.getElementById("cod-name").value.trim(),
        phone: document.getElementById("cod-phone").value.trim(),
        address: document.getElementById("cod-address").value.trim()
      },
      status: "PENDING_COD"
    });
    clearCart();
    window.location.href = `./result.html?status=success&orderId=${orderId}&method=COD`;
  } catch {
    window.location.href = `./result.html?status=failed&method=COD&reason=FIRESTORE_WRITE_ERROR`;
  }
};
