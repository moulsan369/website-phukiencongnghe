import { createOrder } from "./firebase.js";
import { clearCart, saveOrderSession, getSimMode } from "./store.js";
import { showToast, openApplePaySimulation } from "./layout.js";

const GPAY_BASE_REQUEST = { apiVersion: 2, apiVersionMinor: 0 };
const ALLOWED_CARD_NETWORKS = ["AMEX", "DISCOVER", "JCB", "MASTERCARD", "VISA"];
const ALLOWED_AUTH_METHODS = ["PAN_ONLY", "CRYPTOGRAM_3DS"];

const TOKENIZATION_SPEC = {
  type: "PAYMENT_GATEWAY",
  parameters: {
    gateway: "example",
    gatewayMerchantId: "exampleGatewayMerchantId"
  }
};

const BASE_CARD_METHOD = {
  type: "CARD",
  parameters: {
    allowedAuthMethods: ALLOWED_AUTH_METHODS,
    allowedCardNetworks: ALLOWED_CARD_NETWORKS
  }
};

const CARD_PAYMENT_METHOD = {
  ...BASE_CARD_METHOD,
  tokenizationSpecification: TOKENIZATION_SPEC
};

function waitForGooglePaySdk(timeoutMs = 3500) {
  return new Promise((resolve) => {
    if (window.google?.payments?.api) return resolve(true);
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.google?.payments?.api) {
        clearInterval(timer);
        resolve(true);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        resolve(false);
      }
    }, 150);
  });
}

function redirectFailedOrder({ items, totalAmount, method, reason }) {
  saveOrderSession({
    ok: false,
    orderId: "ERR-" + Date.now().toString().slice(-6),
    paymentMethod: method,
    status: "Thất bại",
    errorReason: reason,
    items,
    totalAmount,
    createdAtIso: new Date().toISOString()
  });
  window.location.href = "./result.html";
}

async function finalizeSuccessOrder({ items, totalAmount, method, shippingInfo, clearCartAfter }) {
  // Chỉ lưu thông tin đơn và địa chỉ nhận hàng; tuyệt đối không lưu số thẻ hay token ví
  const created = await createOrder({
    items,
    totalAmount,
    paymentMethod: method,
    status: "Đã xác nhận thanh toán (DEMO)",
    shippingInfo
  });
  if (clearCartAfter) clearCart();
  saveOrderSession({ ok: true, ...created });
  window.location.href = "./result.html";
}

/**
 * Gắn cụm nút Google Pay (TEST) + Apple Pay (Mô phỏng) vào bất kỳ trang nào (Chi tiết SP, Giỏ hàng, Thanh toán)
 */
export async function mountOneTapWallets(container, { getItems, clearCartAfter = false }) {
  if (!container) return;

  const simMode = getSimMode();
  container.innerHTML = `
    <div class="row g-2 align-items-center">
      <div class="col-12 col-sm-6">
        <div class="gpay-slot" id="gpay-btn-host"></div>
      </div>
      <div class="col-12 col-sm-6">
        <button type="button" class="apple-pay-btn" id="apay-sim-trigger">
          <i class="bi bi-apple fs-5"></i> Pay <span class="badge bg-light text-dark ms-1">Mô phỏng</span>
        </button>
      </div>
    </div>
    <div id="wallet-support-msg" class="small text-muted mt-2">
      <i class="bi bi-lightning-charge-fill text-warning"></i>
      Tự động lấy tên, SĐT và địa chỉ giao hàng từ ví — không cần gõ lại biểu mẫu.
    </div>
  `;

  const gpayHost = container.querySelector("#gpay-btn-host");
  const apayBtn = container.querySelector("#apay-sim-trigger");
  const msgEl = container.querySelector("#wallet-support-msg");

  // Trường hợp kiểm thử thiết bị/trình duyệt không hỗ trợ ví
  if (simMode === "unsupported") {
    gpayHost.innerHTML = `<button class="btn btn-secondary w-100" disabled>Google Pay (Thiết bị không hỗ trợ)</button>`;
    apayBtn.disabled = true;
    msgEl.innerHTML = `<span class="text-danger fw-semibold"><i class="bi bi-exclamation-octagon"></i> Thiết bị/trình duyệt hiện tại không hỗ trợ ví một chạm (Chế độ giả lập). Vui lòng dùng phương thức COD dự phòng.</span>`;
    return;
  }

  // --- 1. Cấu hình Apple Pay Mô phỏng ---
  apayBtn.addEventListener("click", () => {
    const items = getItems();
    if (!items.length) {
      showToast("Chưa có sản phẩm nào để thanh toán.", "warning");
      return;
    }
    const totalAmount = items.reduce((s, i) => s + i.price * i.qty, 0);

    openApplePaySimulation({
      totalAmount,
      onConfirm: async (walletShipping) => {
        if (getSimMode() === "error") {
          redirectFailedOrder({
            items,
            totalAmount,
            method: "Apple Pay (Mô phỏng)",
            reason: "Cổng thanh toán từ chối cryptogram giao dịch (Giả lập lỗi)."
          });
          return;
        }
        try {
          await finalizeSuccessOrder({
            items,
            totalAmount,
            method: "Apple Pay (Mô phỏng)",
            shippingInfo: walletShipping,
            clearCartAfter
          });
        } catch (err) {
          redirectFailedOrder({
            items,
            totalAmount,
            method: "Apple Pay (Mô phỏng)",
            reason: "Không thể ghi đơn hàng lên Firestore: " + err.message
          });
        }
      },
      onCancel: () => {
        showToast("Bạn đã hủy thanh toán Apple Pay (Mô phỏng). Sản phẩm vẫn được giữ nguyên.", "warning");
      },
      onFail: () => {
        redirectFailedOrder({
          items,
          totalAmount,
          method: "Apple Pay (Mô phỏng)",
          reason: "Lỗi xác thực thẻ phát hành trong phiên mô phỏng Apple Pay."
        });
      }
    });
  });

  // --- 2. Cấu hình Google Pay API (Chế độ TEST) ---
  const sdkLoaded = await waitForGooglePaySdk();
  if (!sdkLoaded) {
    gpayHost.innerHTML = `<button class="btn btn-outline-secondary w-100" disabled>Google Pay không khả dụng trên trình duyệt này</button>`;
    return;
  }

  try {
    const paymentsClient = new window.google.payments.api.PaymentsClient({
      environment: "TEST"
    });

    const readyRes = await paymentsClient.isReadyToPay({
      ...GPAY_BASE_REQUEST,
      allowedPaymentMethods: [BASE_CARD_METHOD]
    });

    if (!readyRes.result) {
      gpayHost.innerHTML = `<button class="btn btn-outline-secondary w-100" disabled>Thiết bị không hỗ trợ Google Pay</button>`;
      return;
    }

    const gpayButton = paymentsClient.createButton({
      buttonColor: "default",
      buttonType: "buy",
      buttonSizeMode: "fill",
      onClick: async () => {
        const items = getItems();
        if (!items.length) {
          showToast("Giỏ hàng đang trống.", "warning");
          return;
        }
        const totalAmount = items.reduce((s, i) => s + i.price * i.qty, 0);

        const paymentDataRequest = {
          ...GPAY_BASE_REQUEST,
          allowedPaymentMethods: [CARD_PAYMENT_METHOD],
          transactionInfo: {
            totalPriceStatus: "FINAL",
            totalPrice: String(Math.round(totalAmount)),
            currencyCode: "VND",
            countryCode: "VN"
          },
          merchantInfo: {
            merchantName: "TechGear Phụ Kiện (TEST DEMO)"
          },
          emailRequired: true,
          shippingAddressRequired: true,
          shippingAddressParameters: {
            phoneNumberRequired: true
          }
        };

        try {
          const paymentData = await paymentsClient.loadPaymentData(paymentDataRequest);

          if (getSimMode() === "error") {
            redirectFailedOrder({
              items,
              totalAmount,
              method: "Google Pay (TEST)",
              reason: "Giả lập lỗi kết nối tới cổng thanh toán sau khi nhận token TEST."
            });
            return;
          }

          // Lấy địa chỉ & liên hệ từ ví Google Pay để người dùng không phải gõ lại
          const addr = paymentData.shippingAddress || {};
          const shippingInfo = {
            name: addr.name || "Khách Google Pay TEST",
            phone: addr.phoneNumber || "0900000000",
            email: paymentData.email || "gpay.test@example.com",
            address: [addr.address1, addr.address2, addr.locality, addr.administrativeArea]
              .filter(Boolean)
              .join(", ") || "Địa chỉ từ ví Google Pay (TEST)"
          };

          // LƯU Ý BẢO MẬT: Bản demo không có backend nên hủy bỏ ngay đối tượng tokenizationData trên RAM,
          // không lưu số thẻ hay token vào localStorage hoặc Firestore.
          await finalizeSuccessOrder({
            items,
            totalAmount,
            method: "Google Pay (TEST)",
            shippingInfo,
            clearCartAfter
          });
        } catch (err) {
          if (err?.statusCode === "CANCELED") {
            showToast("Bạn đã đóng/hủy cửa sổ Google Pay. Chưa phát sinh giao dịch.", "warning");
          } else {
            redirectFailedOrder({
              items,
              totalAmount,
              method: "Google Pay (TEST)",
              reason: err?.statusMessage || err?.message || "Lỗi xử lý Google Pay API."
            });
          }
        }
      }
    });

    gpayHost.innerHTML = "";
    gpayHost.appendChild(gpayButton);
  } catch (err) {
    gpayHost.innerHTML = `<button class="btn btn-outline-secondary w-100" disabled>Mở bằng localhost / HTTPS để dùng Google Pay</button>`;
  }
}