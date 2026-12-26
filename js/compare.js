import { getCompareList, toggleCompareProduct, clearCompareList, addToCart } from "./storage.js";
import { initSharedLayout, formatVND, showToast } from "./components.js";

initSharedLayout();

function renderCompareTable() {
  const wrap = document.getElementById("compare-table-wrap");
  const items = getCompareList();

  if (items.length < 2) {
    wrap.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-columns-gap display-5 text-info d-block mb-2"></i>
        <p class="mb-3">Cần chọn từ <strong>2 đến 4 sản phẩm cùng danh mục con</strong> để bắt đầu so sánh (Hiện có: ${items.length}).</p>
        <a href="./catalog.html" class="btn btn-accent btn-sm px-4">Chọn thêm sản phẩm</a>
      </div>`;
    return;
  }

  const allSpecKeys = [...new Set(items.flatMap(p => Object.keys(p.specs || {})))];
  const isDifferent = values => new Set(values.map(v => String(v).trim())).size > 1;
  const priceDiffClass = isDifferent(items.map(i => i.price)) ? "diff-highlight" : "";

  const specRowsHTML = allSpecKeys.map(key => {
    const vals = items.map(p => p.specs?.[key] ?? "—");
    const rowClass = isDifferent(vals) ? "diff-highlight" : "";
    return `
      <tr class="${rowClass}">
        <th class="bg-body-tertiary">${key}</th>
        ${vals.map(v => `<td>${v}</td>`).join("")}
      </tr>`;
  }).join("");

  wrap.innerHTML = `
    <table class="table table-bordered align-middle mb-0">
      <thead>
        <tr>
          <th style="min-width:180px">Tiêu chí</th>
          ${items.map(p => `
            <th class="text-center" style="min-width:210px">
              <img src="${p.images?.[0] || ""}" style="height:100px;object-fit:contain" class="mb-2 d-block mx-auto rounded bg-white p-1">
              <a href="./product.html?id=${p.id}" class="text-decoration-none text-body d-block mb-2 small">${p.name}</a>
              <div class="d-flex justify-content-center gap-1">
                <button class="btn btn-accent btn-sm btn-cmp-buy" data-id="${p.id}" ${(p.stock || 0) <= 0 ? "disabled" : ""}>+ Giỏ</button>
                <button class="btn btn-outline-danger btn-sm btn-cmp-rm" data-id="${p.id}">Bỏ</button>
              </div>
            </th>
          `).join("")}
        </tr>
      </thead>
      <tbody>
        <tr class="${priceDiffClass}">
          <th class="bg-body-tertiary">Giá bán</th>
          ${items.map(p => `<td class="text-danger fw-bold">${formatVND(p.price)}</td>`).join("")}
        </tr>
        <tr class="${isDifferent(items.map(i => i.brand)) ? "diff-highlight" : ""}">
          <th class="bg-body-tertiary">Thương hiệu</th>
          ${items.map(p => `<td>${p.brand}</td>`).join("")}
        </tr>
        ${specRowsHTML}
      </tbody>
    </table>
  `;

  wrap.querySelectorAll(".btn-cmp-rm").forEach(btn => {
    btn.onclick = () => {
      const target = items.find(i => i.id === btn.dataset.id);
      if (target) toggleCompareProduct(target);
      renderCompareTable();
    };
  });

  wrap.querySelectorAll(".btn-cmp-buy").forEach(btn => {
    btn.onclick = () => {
      const target = items.find(i => i.id === btn.dataset.id);
      if (target && target.stock > 0) {
        addToCart(target, 1, target.colors?.[0] || "");
        showToast(`Đã thêm "${target.name}" vào giỏ`, "success");
      }
    };
  });
}

document.getElementById("btn-clear-compare").onclick = () => {
  clearCompareList();
  renderCompareTable();
};

renderCompareTable();
