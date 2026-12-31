window.gtranslateSettings = {
      default_language: "en",
      languages: ["en", "my", "zh-CN", "ja", "th"],
      wrapper_selector: ".gtranslate_wrapper",
      flag_size: 24,
      flag_style: "3d"
    };
    document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.qty-control').forEach((box) => {
    const minusBtn = box.querySelector('.qty-minus');
    const plusBtn = box.querySelector('.qty-plus');
    const qtyText = box.querySelector('.qty-value');

    if (!minusBtn || !plusBtn || !qtyText) return;

    plusBtn.addEventListener('click', () => {
      const count = parseInt(qtyText.textContent, 10) || 1;
      qtyText.textContent = count + 1;
    });

    minusBtn.addEventListener('click', () => {
      const count = parseInt(qtyText.textContent, 10) || 1;
      if (count > 1) {
        qtyText.textContent = count - 1;
      }
    });
  });
});
function addCart(id, name, price) {
  const btn = document.activeElement;
  const actions = btn ? btn.closest('.bb-actions') : null;
  const qtyEl = actions ? actions.querySelector('.qty-value') : null;
  const qty = qtyEl ? (parseInt(qtyEl.textContent, 10) || 1) : 1;

  const cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id, name, price, qty });
  }
  localStorage.setItem('bb_cart', JSON.stringify(cart));

  alert(name + ' (' + qty + ') ကို Cart ထဲ ထည့်ပြီးပါပြီ။');
}
function formatMMK(value) {
  return Number(value || 0).toLocaleString('en-US');
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  badge.textContent = String(totalQty);
}

function renderCartPage() {
  const tbody = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const emptyEl = document.getElementById('empty-cart');
  const wrapEl = document.getElementById('cart-table-wrap');
  const clearBtn = document.getElementById('clear-cart-btn');

  if (!tbody || !totalEl || !emptyEl || !wrapEl) return;

  const cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  tbody.innerHTML = '';

  if (cart.length === 0) {
    emptyEl.classList.remove('d-none');
    wrapEl.classList.add('d-none');
    totalEl.textContent = '0';
    updateCartBadge();
    return;
  }

  emptyEl.classList.add('d-none');
  wrapEl.classList.remove('d-none');

  let grandTotal = 0;

  cart.forEach((item, index) => {
    const qty = Number(item.qty) || 1;
    const price = Number(item.price) || 0;
    const subtotal = qty * price;
    grandTotal += subtotal;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${formatMMK(price)}</td>
      <td>
        <button type="button" class="btn btn-sm btn-outline-secondary cart-dec" data-index="${index}">-</button>
        <span class="mx-2">${qty}</span>
        <button type="button" class="btn btn-sm btn-outline-secondary cart-inc" data-index="${index}">+</button>
      </td>
      <td>${formatMMK(subtotal)}</td>
      <td>
        <button type="button" class="btn btn-sm btn-danger cart-remove" data-index="${index}">Remove</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  totalEl.textContent = formatMMK(grandTotal);
  updateCartBadge();

  if (clearBtn && !clearBtn.dataset.bound) {
    clearBtn.dataset.bound = 'true';
    clearBtn.addEventListener('click', () => {
      localStorage.removeItem('bb_cart');
      renderCartPage();
    });
  }
}

document.addEventListener('click', (e) => {
  const decBtn = e.target.closest('.cart-dec');
  const incBtn = e.target.closest('.cart-inc');
  const remBtn = e.target.closest('.cart-remove');
  if (!decBtn && !incBtn && !remBtn) return;

  const target = decBtn || incBtn || remBtn;
  const index = Number(target.dataset.index);
  const cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  if (!cart[index]) return;

  if (incBtn) {
    cart[index].qty = (Number(cart[index].qty) || 1) + 1;
  } else if (decBtn) {
    cart[index].qty = Math.max(1, (Number(cart[index].qty) || 1) - 1);
  } else if (remBtn) {
    cart.splice(index, 1);
  }

  localStorage.setItem('bb_cart', JSON.stringify(cart));
  renderCartPage();
});

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCartPage();
});
function renderCart() {
  const listEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!listEl || !totalEl) return;

  const cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  if (cart.length === 0) {
    listEl.innerHTML = '<p class="text-muted">Your cart is empty.</p>';
    totalEl.textContent = 'Total: 0 MMK';
    return;
  }

  let total = 0;
  listEl.innerHTML = cart.map((item) => {
    const sub = item.price * item.qty;
    total += sub;
    return `
      <div class="d-flex justify-content-between align-items-center border-bottom py-2">
        <div>
          <strong>${item.name}</strong>
          <div class="small text-muted">${item.price.toLocaleString()} MMK × ${item.qty}</div>
        </div>
        <div>${sub.toLocaleString()} MMK</div>
      </div>
    `;
  }).join('');

  totalEl.textContent = `Total: ${total.toLocaleString()} MMK`;
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-plan-name]');
  if (!btn) return;
  const name = btn.dataset.planName;
  const price = Number(btn.dataset.planPrice || 0);
  if (typeof addToCart === 'function') {
    addToCart('plan-' + name.toLowerCase().replace(/\s+/g, '-'), name, price);
  }
});
function syncCartBadge() {
  const total = readCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  document.querySelectorAll('#cartCount, #cart-count, .cart-count').forEach((el) => {
    el.textContent = total;
  });
}
function syncCartBadge() {
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('bb_cart') || '[]');
  } catch {
    cart = [];
  }

  const total = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  const badge = document.getElementById('cartCount') || document.getElementById('cart-count');
  if (badge) {
    badge.textContent = total;
  }
}

document.addEventListener('DOMContentLoaded', syncCartBadge);
window.addEventListener('storage', (e) => {
  if (e.key === 'bb_cart') syncCartBadge();
});