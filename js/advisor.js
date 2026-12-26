import { fetchAllDevices, fetchAllProducts } from "./firebase-config.js";
import { addToCart } from "./storage.js";
import { initSharedLayout, formatVND, showToast } from "./components.js";

initSharedLayout();

let devices = [];
let products = [];

function evaluateCompatibility(device, product) {
  const reasons = [];
  const attrs = product.ruleAttrs || {};
  const explicitMatch = (product.compatibleDevices || []).includes(device.id);

  if (["op-lung", "kinh-cuong-luc"].includes(product.subCategory)) {
    if (!explicitMatch && attrs.screenSizeInch !== device.screenSizeInch) return null;
    reasons.push(`Vừa khít kích thước ${device.screenSizeInch || ""} inch của ${device.name}`);
  }

  if (attrs.magsafe) {
    if (!device.magsafe) return null;
    reasons.push("Tương thích chuẩn hút từ tính MagSafe trên máy");
  }

  if (["cap-sac", "tai-nghe-co-day", "hub-chuyen-doi"].includes(product.subCategory) && attrs.port) {
    if (attrs.port !== device.port) return null;
    reasons.push(`Khớp trực tiếp cổng ${device.port} của thiết bị`);
  }

  if (["cu-sac", "pin-du-phong"].includes(product.subCategory) && attrs.powerW) {
    if (attrs.powerW >= device.maxWattage) {
      reasons.push(`Công suất ${attrs.powerW}W đáp ứng tối đa tốc độ sạc nhanh ${device.maxWattage}W của máy`);
    } else {
      return null;
    }
  }

  if (explicitMatch && reasons.length === 0) {
    reasons.push(`Đã kiểm chứng tương thích tốt với ${device.name}`);
  }

  return reasons.length > 0 ? reasons : null;
}

async function initAdvisor() {
  const selectEl = document.getElementById("advisor-device-select");
  const specBox = document.getElementById("selected-device-specs");
  const resultBox = document.getElementById("advisor-results");

  [devices, products] = await Promise.all([fetchAllDevices(), fetchAllProducts()]);
  devices.forEach(d =>
    selectEl.insertAdjacentHTML("beforeend", `<option value="${d.id}">${d.name}</option>`)
  );

  selectEl.onchange = () => {
    const dev = devices.find(d => d.id === selectEl.value);
    if (!dev) {
      specBox.innerHTML = "";
      resultBox.innerHTML = "";
      return;
    }

    specBox.innerHTML = `
      <div class="p-2 rounded-3 bg-body-tertiary border small">
        <strong>Thông số máy:</strong> Cổng <code>${dev.port}</code> · Sạc tối đa <code>${dev.maxWattage}W</code> ·
        MagSafe: <code>${dev.magsafe ? "Có" : "Không"}</code>
      </div>
    `;

    const recommendations = products
      .map(p => ({ product: p, reasons: evaluateCompatibility(dev, p) }))
      .filter(item => item.reasons !== null);

    resultBox.innerHTML = recommendations.length
      ? recommendations.map(({ product, reasons }) => `
          <div class="col-md-6 col-lg-4">
            <div class="card h-100 product-card p-3">
              <div class="d-flex gap-3 align-items-center mb-2">
                <img src="${product.images?.[0] || ""}" class="rounded border bg-white p-1" style="width:76px;height:76px;object-fit:contain">
                <div>
                  <a href="./product.html?id=${product.id}" class="fw-bold text-body text-decoration-none small d-block">${product.name}</a>
                  <div class="text-danger fw-bold mt-1">${formatVND(product.price)}</div>
                </div>
              </div>
              <div class="bg-success-subtle text-success-emphasis rounded-3 p-2 small mb-3">
                <strong>Lý do gợi ý:</strong>
                <ul class="mb-0 ps-3">${reasons.map(r => `<li>${r}</li>`).join("")}</ul>
              </div>
              <button class="btn btn-sm btn-accent mt-auto btn-adv-add" data-id="${product.id}" ${(product.stock || 0) <= 0 ? "disabled" : ""}>
                ${(product.stock || 0) <= 0 ? "Tạm hết hàng" : "+ Thêm vào giỏ"}
              </button>
            </div>
          </div>
        `).join("")
      : `<div class="col-12"><div class="alert alert-warning">Chưa có phụ kiện khớp thông số thiết bị này.</div></div>`;
  };

  resultBox.addEventListener("click", e => {
    const btn = e.target.closest(".btn-adv-add");
    if (!btn) return;
    const prod = products.find(p => p.id === btn.dataset.id);
    if (prod && prod.stock > 0) {
      addToCart(prod, 1, prod.colors?.[0] || "");
      showToast(`Đã thêm "${prod.name}" vào giỏ`, "success");
    }
  });
}

initAdvisor();
