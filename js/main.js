/* =========================================
   NexuFurios – main.js (Homepage Logic)
   ========================================= */

const DATA_PATH = 'data/products.json';
let allProducts = [];
let activeFilter = 'all';
let cart = JSON.parse(localStorage.getItem('nf_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('nf_wishlist') || '[]');

// Format price (AOA - Kwanza Angolano)
function formatPrice(value) {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value) + ' Kz';
}

// Get quick specs to show on card (first 4 entries of specs)
function getQuickSpecs(specs) {
  const keys = ['Potência', 'Torque', '0 a 100 km/h', 'Velocidade Máxima'];
  return keys.filter(k => specs[k]).map(k => ({ label: k, value: specs[k] }));
}

// Build a product card HTML
function buildCard(product, index) {
  const qs = getQuickSpecs(product.specs);
  const inWish = wishlist.includes(product.id);
  const qsHtml = qs.map(s => `
    <div class="qs-item">
      <span class="qs-label">${s.label}</span>
      <span class="qs-value">${s.value}</span>
    </div>
  `).join('');

  return `
    <article class="product-card" 
             style="animation-delay:${index * 0.06}s"
             data-id="${product.id}"
             data-category="${product.category}">
      <div class="card-image-wrapper">
        <div class="card-image-placeholder">${getCarEmoji(product.brand)}</div>
        <img 
          src="${product.image}" 
          alt="${product.name}"
          loading="lazy"
          onerror="this.style.display='none'" 
        />
        <span class="card-badge">${product.badge}</span>
        <button class="card-wish ${inWish ? 'active' : ''}" 
                data-id="${product.id}" 
                aria-label="Favorito"
                onclick="toggleWish(event, ${product.id})">
          ${inWish ? '❤️' : '🤍'}
        </button>
        <span class="card-category-tag">${product.category}</span>
      </div>
      <div class="card-body">
        <p class="card-brand">${product.brand}</p>
        <h2 class="card-title">${product.name}</h2>
        <p class="card-desc">${product.shortDescription}</p>
        <div class="card-quick-specs">${qsHtml}</div>
        <div class="card-footer">
          <div class="card-price">
            <span class="price-label">A partir de</span>
            <span class="price-value">${formatPrice(product.price)}</span>
          </div>
          <button class="card-btn-detail" 
                  onclick="goToProduct('${product.slug}')">
            Ver Detalhes →
          </button>
        </div>
      </div>
    </article>
  `;
}

// Brand → emoji map
function getCarEmoji(brand) {
  const map = {
    'Bugatti': '🐉', 'McLaren': '🦇', 'Porsche': '🐎',
    'Ferrari': '🐴', 'Lamborghini': '🐂', 'Dodge': '💪',
    'Toyota': '🏎️', 'Mazda': '🌊', 'Honda': '🔴', 'BMW': '🔵',
    'Mercedes-AMG': '⭐', 'Audi': '🔘'
  };
  return map[brand] || '🚗';
}

// Navigate to product detail
function goToProduct(slug) {
  window.location.href = `product.html?id=${slug}`;
}

// Toggle wishlist
function toggleWish(e, id) {
  e.stopPropagation();
  const btn = e.currentTarget;
  const idx = wishlist.indexOf(id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    btn.innerHTML = '🤍';
    btn.classList.remove('active');
  } else {
    wishlist.push(id);
    btn.innerHTML = '❤️';
    btn.classList.add('active');
  }
  localStorage.setItem('nf_wishlist', JSON.stringify(wishlist));
}

// Render products
function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!products.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="es-icon">🔍</div>
        <h3>Nenhum produto encontrado</h3>
        <p>Tente outro filtro.</p>
      </div>
    `;
    return;
  }
  grid.innerHTML = products.map((p, i) => buildCard(p, i)).join('');
}

// Filter handler
function applyFilter(filter) {
  activeFilter = filter;
  const filtered = filter === 'all'
    ? allProducts
    : allProducts.filter(p => p.category === filter);
  renderProducts(filtered);
}

// Filter tabs
function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      applyFilter(tab.dataset.filter);
    });
  });
}

// Cart
function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  document.getElementById('cartCount').textContent = count;
}

function goToCart() {
  window.location.href = 'cart.html';
}

// Navbar scroll effect
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// Smooth scroll for anchor links
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// Init
async function init() {
  initNavbar();
  initSmoothScroll();
  updateCartUI();

  try {
    const res = await fetch(DATA_PATH);
    allProducts = await res.json();
    renderProducts(allProducts);
    initFilterTabs();
  } catch (err) {
    console.error('Erro ao carregar produtos:', err);
    document.getElementById('productsGrid').innerHTML = `
      <div class="empty-state">
        <div class="es-icon">⚠️</div>
        <h3>Erro ao carregar produtos</h3>
        <p>Certifique-se de estar abrindo via servidor local.</p>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', init);
