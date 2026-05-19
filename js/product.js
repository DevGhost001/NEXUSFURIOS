/* =========================================
   NexuFurios – product.js (Detail Page)
   ========================================= */

const DATA_PATH = 'data/products.json';
let cart = JSON.parse(localStorage.getItem('nf_cart') || '[]');

// Read slug from URL: product.html?id=bugatti-chiron-super-sport
function getSlugFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// Format price (AOA - Kwanza Angolano)
function formatPrice(value) {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value) + ' Kz';
}

// Build star string
function buildStars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

// Average rating
function avgRating(reviews) {
  return (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
}

// Brand emoji
function getCarEmoji(brand) {
  const map = {
    'Bugatti': '🐉', 'McLaren': '🦇', 'Porsche': '🐎',
    'Ferrari': '🐴', 'Lamborghini': '🐂', 'Dodge': '💪',
    'Toyota': '🏎️', 'Mazda': '🌊', 'Honda': '🔴', 'BMW': '🔵',
    'Mercedes-AMG': '⭐', 'Audi': '🔘'
  };
  return map[brand] || '🚗';
}

// Feature icons (cycle)
const FEAT_ICONS = ['⚙️', '🔥', '💨', '🛡️', '🔬', '🎛️', '🧲', '🏆', '🔑', '⚡'];

// Render specs table
function renderSpecsTable(specs) {
  const tbody = document.getElementById('specsTableBody');
  tbody.innerHTML = Object.entries(specs).map(([key, val]) => `
    <tr>
      <td>${key}</td>
      <td>${val}</td>
    </tr>
  `).join('');
}

// Render features grid
function renderFeatures(features) {
  const grid = document.getElementById('featuresGrid');
  grid.innerHTML = features.map((feat, i) => `
    <div class="feature-item" style="animation-delay:${i * 0.07}s">
      <div class="feature-icon">${FEAT_ICONS[i % FEAT_ICONS.length]}</div>
      <span class="feature-text">${feat}</span>
    </div>
  `).join('');
}

// Render reviews
function renderReviews(reviews) {
  const avg = avgRating(reviews);

  // Header
  document.getElementById('reviewsHeader').innerHTML = `
    <div class="review-avg-score">${avg}</div>
    <div>
      <div class="review-stars">${buildStars(Math.round(parseFloat(avg)))}</div>
      <div class="review-meta">${reviews.length} avaliações verificadas</div>
    </div>
  `;

  // List
  document.getElementById('reviewsList').innerHTML = reviews.map((r, i) => `
    <div class="review-card" style="animation-delay:${i * 0.1}s">
      <div class="review-card-header">
        <div class="reviewer-info">
          <div class="reviewer-avatar">${r.author.charAt(0)}</div>
          <div>
            <div class="reviewer-name">${r.author}</div>
            <div class="reviewer-verified">✅ Comprador verificado</div>
          </div>
        </div>
        <div class="review-rating-stars" style="color:#f4a261;">${buildStars(r.rating)}</div>
      </div>
      <p class="review-comment">${r.comment}</p>
    </div>
  `).join('');
}

// Render quick specs row (top 6)
function renderQuickSpecs(specs) {
  const priorityKeys = ['Potência', 'Torque', '0 a 100 km/h', 'Velocidade Máxima', 'Tração', 'Peso'];
  const items = priorityKeys.filter(k => specs[k]).slice(0, 6);
  document.getElementById('quickSpecsRow').innerHTML = items.map(k => `
    <div class="qsr-item">
      <span class="qsr-label">${k}</span>
      <span class="qsr-value">${specs[k]}</span>
    </div>
  `).join('');
}

// Render all product info
function renderProduct(product) {
  // Update tab title
  document.title = `${product.name} | NexuFurios`;

  // Breadcrumb
  document.getElementById('bcCurrent').textContent = product.name;

  // Image
  const img = document.getElementById('productMainImg');
  img.src = product.image;
  img.alt = product.name;
  img.onerror = () => { img.style.display = 'none'; };
  document.getElementById('imgPlaceholderLarge').textContent = getCarEmoji(product.brand);
  document.getElementById('productBadgeLarge').textContent = product.badge;

  // Info
  document.getElementById('productCategory').textContent = product.category;
  document.getElementById('productBrand').textContent = product.brand;
  document.getElementById('productName').textContent = product.name;
  document.getElementById('productShortDesc').textContent = product.shortDescription;
  document.getElementById('productPrice').textContent = formatPrice(product.price);
  document.getElementById('productFullDesc').textContent = product.description;

  // Quick specs row
  renderQuickSpecs(product.specs);

  // Specs table
  renderSpecsTable(product.specs);

  // Features
  renderFeatures(product.features);

  // Reviews
  renderReviews(product.reviews);

  // Buy button
  document.getElementById('btnBuy').addEventListener('click', () => {
    addToCart(product);
  });

  document.getElementById('btnContact').addEventListener('click', () => {
    alert(`Entre em contato sobre o ${product.name} pelo WhatsApp ou e-mail: contato@nexufurios.com`);
  });
}

// Add to cart
function addToCart(product) {
  const existing = cart.find(c => c.id === product.id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
  }
  localStorage.setItem('nf_cart', JSON.stringify(cart));
  updateCartUI();
  const btn = document.getElementById('btnBuy');
  btn.textContent = '✅ Adicionado!';
  btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  setTimeout(() => {
    btn.textContent = '🛒 Adicionar ao Carrinho';
    btn.style.background = '';
  }, 2000);
}

// Cart UI
function updateCartUI() {
  const count = document.getElementById('cartCount');
  if (count) count.textContent = cart.length;
}

// Tabs
function initTabs() {
  const btns = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });
}

// Navbar scroll effect
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// Show/hide states
function showLoader() {
  document.getElementById('pageLoader').style.display = 'flex';
  document.getElementById('detailMain').style.display = 'none';
  document.getElementById('pageError').style.display = 'none';
}
function showMain() {
  document.getElementById('pageLoader').style.display = 'none';
  document.getElementById('detailMain').style.display = 'block';
  document.getElementById('pageError').style.display = 'none';
}
function showError() {
  document.getElementById('pageLoader').style.display = 'none';
  document.getElementById('detailMain').style.display = 'none';
  document.getElementById('pageError').style.display = 'block';
}

// Main init
async function init() {
  initNavbar();
  updateCartUI();
  showLoader();

  const slug = getSlugFromURL();
  if (!slug) { showError(); return; }

  try {
    const res = await fetch(DATA_PATH);
    const products = await res.json();
    const product = products.find(p => p.slug === slug);
    if (!product) { showError(); return; }

    renderProduct(product);
    initTabs();
    showMain();
  } catch (err) {
    console.error('Erro ao carregar produto:', err);
    showError();
  }
}

document.addEventListener('DOMContentLoaded', init);
