import { createOrderRecord } from "./firebase-config.js";
import { clearCart } from "./storage.js";
import { formatVND, showToast } from "./components.js";

const GPAY_BASE_REQUEST = { apiVersion: 2, apiVersionMinor: 0 };
const GPAY_CARD_METHOD = {
  type: "CARD",
  parameters: {
    allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
    allowedCardNetworks: ["VISA", "MASTERCARD"]
  },
  tokenizationSpecification: {
    type: "PAYMENT_GATEWAY",
    parameters: {
      gateway: "example",
      gatewayMerchantId: "exampleGatewayMerchantId"
    }
  }
};

export function mountOneTapWallets({ containerId, getItemsFn, clearCartOnSuccess = true }) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="col-12 col-sm-6" id="${containerId}-gpay"></div>
    <div class="col-12 col-sm-6">
      <button type="button" class="btn-apple-pay-sim" id="${containerId}-apay">
        <i class="bi bi-apple"></i> Pay · Apple Pay (Mô phỏng)
      </button>
    </div>
    <div class="col-12 small text-muted" id="${containerId}-status"></div>
  `;
  setupGooglePayButton(`${containerId}-gpay`, `${containerId}-status`, getItemsFn, clearCartOnSuccess);
  document.getElementById(`${containerId}-apay`).onclick = () =>
    openApplePaySimulationModal(getItemsFn, clearCartOnSuccess);
}

function setupGooglePayButton(targetId, statusId, getItemsFn, clearCartOnSuccess) {
  const statusEl = document.getElementById(statusId);
  if (!window.google || !window.google.payments?.api?.PaymentsClient) {
    statusEl.textContent = "Thiết bị/trình duyệt chưa tải được thư viện Google Pay. Bạn có thể dùng Apple Pay mô phỏng hoặc COD.";
    return;
  }
  const paymentsClient = new google.payments.api.PaymentsClient({ environment: "TEST" });
  paymentsClient.isReadyToPay({ ...GPAY_BASE_REQUEST, allowedPaymentMethods: [GPAY_CARD_METHOD] })
    .then(res => {
      if (!res.result) {
        statusEl.textContent = "Thiết bị hiện tại không hỗ trợ Google Pay. Vui lòng chọn COD dự phòng.";
        return;
      }
      const btn = paymentsClient.createButton({
        buttonColor: "default",
        buttonType: "buy",
        buttonSizeMode: "fill",
        onClick: () => triggerGooglePaySheet(paymentsClient, getItemsFn, clearCartOnSuccess)
      });
      document.getElementById(targetId).appendChild(btn);
    })
    .catch(() => {
      statusEl.textContent = "Không thể khởi tạo Google Pay trên trình duyệt này.";
    });
}

async function triggerGooglePaySheet(paymentsClient, getItemsFn, clearCartOnSuccess) {
  const items = getItemsFn();
  if (!items.length) return showToast("Chưa có sản phẩm để thanh toán!", "warning");
  const totalVND = items.reduce((s, i) => s + i.price * i.qty, 0);

  const paymentDataRequest = {
    ...GPAY_BASE_REQUEST,
    allowedPaymentMethods: [GPAY_CARD_METHOD],
    transactionInfo: {
      totalPriceStatus: "FINAL",
      totalPrice: String(totalVND),
      currencyCode: "VND",
      countryCode: "VN"
    },
    merchantInfo: { merchantName: "TechGear Pay (DEMO TEST)" },
    emailRequired: true,
    shippingAddressRequired: true,
    shippingAddressParameters: {
      allowedCountryCodes: ["VN", "US"],
      phoneNumberRequired: true
    }
  };

  try {
    const paymentData = await paymentsClient.loadPaymentData(paymentDataRequest);
    const addr = paymentData.shippingAddress || {};
    const orderId = await createOrderRecord({
      items,
      totalAmount: totalVND,
      paymentMethod: "GOOGLE_PAY_TEST",
      shippingInfo: {
        fullName: addr.name || "Khách hàng Google Pay",
        phone: addr.phoneNumber || "Lấy từ ví Google",
        email: paymentData.email || "",
        address: [addr.address1, addr.locality, addr.administrativeArea].filter(Boolean).join(", ")
      },
      status: "PAID_TEST"
    });
    if (clearCartOnSuccess) clearCart();
    window.location.href = `./result.html?status=success&orderId=${orderId}&method=GOOGLE_PAY_TEST`;
  } catch (err) {
    if (err.statusCode === "CANCELED") {
      showToast("Bạn đã hủy cửa sổ Google Pay. Đơn hàng chưa bị trừ tiền.", "secondary");
    } else {
      window.location.href = `./result.html?status=failed&method=GOOGLE_PAY_TEST&reason=GATEWAY_ERROR`;
    }
  }
}

function openApplePaySimulationModal(getItemsFn, clearCartOnSuccess) {
  const items = getItemsFn();
  if (!items.length) return showToast("Giỏ hàng đang trống!", "warning");
  const totalVND = items.reduce((s, i) => s + i.price * i.qty, 0);

  let modalEl = document.getElementById("applePaySimModal");
  if (!modalEl) {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal fade" id="applePaySimModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content rounded-4 border-0 shadow">
            <div class="modal-header bg-dark text-white">
              <h5 class="modal-title fw-bold"><i class="bi bi-apple me-1"></i>Pay — MÀN HÌNH MÔ PHỎNG</h5>
              <span class="badge bg-warning text-dark ms-2">MÔ PHỎNG ĐỒ ÁN</span>
            </div>
            <div class="modal-body" id="apay-sim-body"></div>
          </div>
        </div>
      </div>
    `);
    modalEl = document.getElementById("applePaySimModal");
  }

  const bsModal = new bootstrap.Modal(modalEl);
  document.getElementById("apay-sim-body").innerHTML = `
    <div class="alert alert-warning py-2 small">
      <strong>Lưu ý:</strong> Đây là giao diện <strong>Apple Pay mô phỏng</strong> phục vụ đồ án, chỉ sử dụng dữ liệu giả lập và không phát sinh giao dịch thật.
    </div>
    <ul class="list-group list-group-flush small mb-3">
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-muted">Thẻ thiết bị (DAN Token):</span>
        <strong>Visa •••• 4829 (Secure Enclave)</strong>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-muted">Giao tới (Tự lấy từ ví):</span>
        <strong class="text-end">Nguyễn Văn A · 0901234567<br>123 Lê Lợi, Q.1, TP.HCM</strong>
      </li>
      <li class="list-group-item d-flex justify-content-between fs-6">
        <span>Tổng thanh toán:</span>
        <strong class="text-danger">${formatVND(totalVND)}</strong>
      </li>
    </ul>
    <div class="d-grid gap-2">
      <button id="btn-apay-confirm" class="btn btn-dark"><i class="bi bi-person-bounding-box me-1"></i>Xác thực Face ID & Thanh toán (Mô phỏng)</button>
      <div class="d-flex gap-2">
        <button id="btn-apay-cancel" class="btn btn-outline-secondary btn-sm w-50">Giả lập Người dùng hủy</button>
        <button id="btn-apay-error" class="btn btn-outline-danger btn-sm w-50">Giả lập Lỗi thanh toán</button>
      </div>
    </div>
  `;
  bsModal.show();

  document.getElementById("btn-apay-confirm").onclick = async () => {
    const orderId = await createOrderRecord({
      items,
      totalAmount: totalVND,
      paymentMethod: "APPLE_PAY_SIMULATED",
      shippingInfo: {
        fullName: "Nguyễn Văn A (Dữ liệu ví mô phỏng)",
        phone: "0901234567",
        address: "123 Lê Lợi, Q.1, TP.HCM"
      },
      status: "PAID_SIMULATED"
    });
    if (clearCartOnSuccess) clearCart();
    bsModal.hide();
    window.location.href = `./result.html?status=success&orderId=${orderId}&method=APPLE_PAY_SIMULATED`;
  };

  document.getElementById("btn-apay-cancel").onclick = () => {
    bsModal.hide();
    showToast("Đã hủy phiên Apple Pay mô phỏng. Giỏ hàng vẫn được giữ nguyên.", "secondary");
  };

  document.getElementById("btn-apay-error").onclick = () => {
    bsModal.hide();
    window.location.href = `./result.html?status=failed&method=APPLE_PAY_SIMULATED&reason=TOKEN_AUTH_FAILED`;
  };
}
