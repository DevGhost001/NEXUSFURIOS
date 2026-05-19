/* =========================================
   NexuFurios – cart.js (Cart Page Logic)
   ========================================= */

const WHATSAPP_NUMBER = '244987654321';
let cart = JSON.parse(localStorage.getItem('nf_cart') || '[]');

// Format price (AOA - Kwanza Angolano)
function formatPrice(value) {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value) + ' Kz';
}

// Calculate total
function calcTotal() {
  return cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);
}

// Update cart count in navbar
function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

// Save cart
function saveCart() {
  localStorage.setItem('nf_cart', JSON.stringify(cart));
}

// Change quantity
function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, (item.qty || 1) + delta);
  saveCart();
  render();
}

// Remove item
function removeItem(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  render();
}

// Build item card HTML
function buildItemCard(item) {
  const qty = item.qty || 1;
  const subtotal = item.price * qty;
  return `
    <div class="cart-item-card" data-id="${item.id}">
      <div class="cart-item-image-wrap">
        <img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'" />
      </div>
      <div class="cart-item-info">
        <h3 class="cart-item-name">${item.name}</h3>
        <p class="cart-item-unit-price">${formatPrice(item.price)} / unidade</p>
        <div class="cart-item-actions">
          <div class="qty-control">
            <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
            <span class="qty-display">${qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
          <button class="btn-remove" onclick="removeItem(${item.id})">🗑️ Remover</button>
        </div>
      </div>
      <div class="cart-item-subtotal">
        <span class="subtotal-label">Subtotal</span>
        <span class="subtotal-value">${formatPrice(subtotal)}</span>
      </div>
    </div>
  `;
}

// Build summary lines
function buildSummaryLines() {
  return cart.map(item => {
    const qty = item.qty || 1;
    return `
      <div class="summary-line">
        <span class="summary-line-name">${item.name} ${qty > 1 ? `×${qty}` : ''}</span>
        <span class="summary-line-price">${formatPrice(item.price * qty)}</span>
      </div>
    `;
  }).join('');
}

// Render cart
function render() {
  updateCartUI();
  const container = document.getElementById('cartItemsContainer');
  const emptyEl = document.getElementById('cartEmpty');
  const summaryCol = document.getElementById('cartSummaryCol');
  const summaryLines = document.getElementById('summaryLines');
  const summaryTotal = document.getElementById('summaryTotal');

  if (!cart.length) {
    container.innerHTML = '';
    emptyEl.style.display = 'flex';
    summaryCol.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  summaryCol.style.display = 'block';

  container.innerHTML = cart.map(item => buildItemCard(item)).join('');
  summaryLines.innerHTML = buildSummaryLines();
  summaryTotal.textContent = formatPrice(calcTotal());
}

// Checkout via WhatsApp
function checkout() {
  if (!cart.length) return;

  const total = calcTotal();
  const totalFmt = formatPrice(total);

  let msg = '🏎️ *Olá! Gostaria de finalizar uma compra na NexuFurios.*\n\n';
  msg += '📋 *Detalhes do Pedido:*\n';
  msg += '─────────────────────\n';

  cart.forEach((item, i) => {
    const qty = item.qty || 1;
    const sub = formatPrice(item.price * qty);
    msg += `\n${i + 1}. *${item.name}*\n`;
    msg += `   Quantidade: ${qty}\n`;
    msg += `   Preço unit.: ${formatPrice(item.price)}\n`;
    msg += `   Subtotal: ${sub}\n`;
  });

  msg += '\n─────────────────────\n';
  msg += `💰 *Total a Pagar: ${totalFmt}*\n`;
  msg += '\n_Aguardo confirmação e informações sobre o processo de compra. Obrigado!_';

  const encoded = encodeURIComponent(msg);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank');
}

// Navbar scroll effect
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  render();
});
