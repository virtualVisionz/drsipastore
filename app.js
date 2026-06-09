import { products } from './products.js';

/* ==========================================================================
   STATE MANAGEMENT
   ========================================================================== */
export const categoryLabels = {
  workspace: 'Workspace Systems',
  decor: 'Minimal Decor',
  lighting: 'Ambient Lighting',
  'tech-audio': 'Tech & Audio',
  'edc-tools': 'EDC & Utility'
};

const state = {
  products: products,
  cart: JSON.parse(localStorage.getItem('trendorax_cart')) || [],
  activePage: '/',
  activeFilters: {
    search: '',
    category: 'all',
    sort: 'featured'
  }
};

// Sync cart state to localStorage and update badge/UI
function saveCart() {
  localStorage.setItem('trendorax_cart', JSON.stringify(state.cart));
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge-count');
  if (badge) {
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalQty;
    badge.style.display = totalQty > 0 ? 'flex' : 'none';
  }
}

/* ==========================================================================
   CART DRAWER CONTROLLER
   ========================================================================== */
const cartOverlay = document.getElementById('cart-drawer-overlay');
const cartTrigger = document.getElementById('cart-trigger-btn');
const cartClose = document.getElementById('cart-close-btn');
const checkoutBtn = document.getElementById('cart-checkout-btn');

function openCart() {
  cartOverlay.classList.add('is-active');
  cartOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
  renderCartDrawer();
}

function closeCart() {
  cartOverlay.classList.remove('is-active');
  cartOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = ''; // Restore background scrolling
}

cartTrigger.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', (e) => {
  if (e.target === cartOverlay) closeCart();
});

// Go to checkout from cart
checkoutBtn.addEventListener('click', () => {
  closeCart();
  window.location.hash = '#/checkout';
});

/* ==========================================================================
   CART INTERACTIONS
   ========================================================================== */
function addToCart(productId, quantity, color, size) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const existingItemIndex = state.cart.findIndex(
    item => item.product.id === productId && item.color === color && item.size === size
  );

  if (existingItemIndex > -1) {
    state.cart[existingItemIndex].quantity += quantity;
  } else {
    state.cart.push({
      product,
      quantity,
      color,
      size
    });
  }

  saveCart();
  openCart(); // Show cart drawer immediately on add
}

function updateCartQuantity(index, quantity) {
  if (quantity <= 0) {
    state.cart.splice(index, 1);
  } else {
    state.cart[index].quantity = quantity;
  }
  saveCart();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  saveCart();
}

// Render the cart items in the drawer
function renderCartDrawer() {
  const container = document.getElementById('cart-drawer-items-list');
  const checkoutFooter = document.getElementById('cart-drawer-checkout-footer');
  
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-message">
        <p>Your workspace is empty.</p>
        <a href="#/catalog" class="btn btn--primary" id="cart-drawer-shop-btn">Start Exploring</a>
      </div>
    `;
    if (checkoutFooter) checkoutFooter.style.display = 'none';
    
    // Add close action to empty cart CTA
    const shopBtn = document.getElementById('cart-drawer-shop-btn');
    if (shopBtn) {
      shopBtn.addEventListener('click', closeCart);
    }
    return;
  }

  if (checkoutFooter) checkoutFooter.style.display = 'block';

  let subtotal = 0;
  container.innerHTML = state.cart.map((item, index) => {
    const itemTotal = item.product.price * item.quantity;
    subtotal += itemTotal;
    
    return `
      <div class="cart-item">
        <div class="cart-item__image-container">
          <img src="${item.product.image}" alt="${item.product.name}" class="cart-item__image">
        </div>
        <div class="cart-item__details">
          <div class="cart-item__name">${item.product.name}</div>
          <div class="cart-item__options">Color: ${item.color} ${item.size ? `/ Size: ${item.size}` : ''}</div>
          <div class="cart-item__footer">
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn btn-qty-dec" data-index="${index}" aria-label="Decrease quantity">-</button>
              <input type="number" class="cart-item__qty-input val-qty-input" data-index="${index}" value="${item.quantity}" min="1" aria-label="Quantity">
              <button class="cart-item__qty-btn btn-qty-inc" data-index="${index}" aria-label="Increase quantity">+</button>
            </div>
            <div class="cart-item__price">$${itemTotal.toFixed(2)}</div>
          </div>
          <div class="cart-item__remove">
            <button class="cart-item__remove-btn btn-remove-item" data-index="${index}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Calculate prices
  const shipping = subtotal > 75 ? 0 : 9.99;
  const grandTotal = subtotal + shipping;

  const subtotalEl = document.getElementById('cart-total-subtotal');
  const shippingEl = document.getElementById('cart-total-shipping');
  const grandTotalEl = document.getElementById('cart-total-grand');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free Shipping' : `$${shipping.toFixed(2)}`;
  if (grandTotalEl) grandTotalEl.textContent = `$${grandTotal.toFixed(2)}`;

  // Bind change events to quantity adjustment elements
  container.querySelectorAll('.btn-qty-dec').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.target.dataset.index, 10);
      updateCartQuantity(idx, state.cart[idx].quantity - 1);
    });
  });

  container.querySelectorAll('.btn-qty-inc').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.target.dataset.index, 10);
      updateCartQuantity(idx, state.cart[idx].quantity + 1);
    });
  });

  container.querySelectorAll('.val-qty-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = parseInt(e.target.dataset.index, 10);
      const val = parseInt(e.target.value, 10);
      updateCartQuantity(idx, isNaN(val) || val <= 0 ? 1 : val);
    });
  });

  container.querySelectorAll('.btn-remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.target.dataset.index, 10);
      removeCartItem(idx);
    });
  });
}

/* ==========================================================================
   ROUTING SYSTEM
   ========================================================================== */
function getRouteInfo() {
  const hash = window.location.hash || '#/';
  const [path, search] = hash.split('?');
  const params = new URLSearchParams(search || '');
  
  const pathParts = path.split('/'); // e.g. ["#", "product", "desk-mat"]
  
  let route = '/';
  if (pathParts[1]) {
    route = '/' + pathParts[1];
  }

  return {
    route,
    id: pathParts[2] || null,
    params
  };
}

function handleRoute() {
  const { route, id, params } = getRouteInfo();
  state.activePage = route;
  
  // Highlight active link in navigation
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === `#${route}`) {
      link.classList.add('nav__link--active');
    } else {
      link.classList.remove('nav__link--active');
    }
  });

  // Render view
  const appContainer = document.getElementById('app');
  if (!appContainer) return;

  appContainer.innerHTML = '';
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Trigger top bar navigation progress loader
  const topLoader = document.getElementById('top-loader-bar');
  if (topLoader) {
    topLoader.classList.remove('is-active');
    void topLoader.offsetWidth; // Reflow
    topLoader.classList.add('is-active');
  }

  // Add exit transition effect
  appContainer.classList.remove('animate-fade-in');
  void appContainer.offsetWidth; // Reflow
  appContainer.classList.add('animate-fade-in');

  switch (route) {
    case '/':
      renderHome(appContainer);
      break;
    case '/catalog':
      renderCatalog(appContainer, params);
      break;
    case '/product':
      if (id) {
        renderProductDetail(appContainer, id);
      } else {
        window.location.hash = '#/catalog';
      }
      break;
    case '/checkout':
      renderCheckout(appContainer);
      break;
    case '/confirmation':
      renderConfirmation(appContainer, params);
      break;
    default:
      renderNotFound(appContainer);
  }
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  handleRoute();
});

/* ==========================================================================
   TEMPLATES & VIEW RENDERING
   ========================================================================== */

// HELPER: Generate product card HTML snippet
function createProductCardHTML(product, index = 0) {
  const catLabel = categoryLabels[product.category] || product.category;
  return `
    <article class="product-card animate-fade-in-up" id="card-${product.id}" style="--item-index: ${index};">
      <a href="#/product/${product.id}" class="product-card__image-link" aria-label="View details for ${product.name}">
        <div class="product-card__image-container">
          <img src="${product.image}" alt="${product.name}" class="product-card__image" loading="lazy">
        </div>
      </a>
      <div class="product-card__content">
        <div class="product-card__meta">
          <span class="product-card__category">${catLabel}</span>
          <span class="product-card__rating">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" style="margin-bottom: 2px;"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>
            ${product.rating}
          </span>
        </div>
        <h3 class="product-card__title">
          <a href="#/product/${product.id}">${product.name}</a>
        </h3>
        <p class="product-card__tagline">${product.tagline}</p>
        <div class="product-card__footer">
          <span class="product-card__price">$${product.price.toFixed(2)}</span>
          <span class="product-card__cta">
            View
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>
        </div>
      </div>
    </article>
  `;
}

/* --- HOME PAGE --- */
function renderHome(container) {
  const featured = state.products.slice(0, 3);
  
  container.innerHTML = `
    <!-- Hero Section with Asymmetric Hotspot Canvas -->
    <section class="hero" id="home-hero">
      <div class="container hero__layout">
        <div class="hero__content">
          <span class="hero__badge animate-fade-in-up delay-1">TrendoraX Collection</span>
          <h1 class="hero__title animate-fade-in-up delay-2">Workspace objects <span>designed for focus.</span></h1>
          <p class="hero__description animate-fade-in-up delay-3">Tactile accessories, natural elements, and absolute utility. Cultivate a quiet space that fosters clarity and creative concentration.</p>
          
          <!-- Interactive Ambient Light Theme Switcher -->
          <div class="ambient-panel animate-fade-in-up delay-4">
            <span class="ambient-panel__label">Select Aura:</span>
            <button class="ambient-btn ambient-btn--golden ambient-btn--active" data-theme="theme-golden" title="Golden Hour"></button>
            <button class="ambient-btn ambient-btn--aurora" data-theme="theme-aurora" title="Nordic Aurora"></button>
            <button class="ambient-btn ambient-btn--obsidian" data-theme="theme-obsidian" title="Obsidian Dusk"></button>
          </div>

          <div class="hero__actions animate-fade-in-up delay-5" style="justify-content: flex-start; margin-top: var(--space-md);">
            <a href="#/catalog" class="btn btn--primary" id="hero-cta-shop">Shop The Collection</a>
            <a href="#/catalog?category=workspace" class="btn btn--secondary">Explore Workspace</a>
          </div>
        </div>
        
        <div class="hero__canvas-container animate-fade-in-up delay-6">
          <div class="dot-matrix" id="hero-dot-matrix"></div>
          <div class="hero__canvas" id="hero-canvas-tilt">
            <img src="assets/desk_mat.png" alt="TrendoraX Workspace Setup" class="hero__canvas-img" id="hero-canvas-img">
            
            <!-- Hotspot 1: Desk Mat -->
            <div class="hotspot" style="top: 55%; left: 35%;" aria-haspopup="true">
              <button class="hotspot__btn" aria-label="Merino Desk Mat details">+</button>
              <div class="hotspot__pulse"></div>
              <div class="hotspot__tooltip">
                <div class="hotspot__tooltip-image-wrap">
                  <img src="assets/desk_mat.png" alt="Merino Desk Mat" class="hotspot__tooltip-image">
                </div>
                <div class="hotspot__tooltip-content">
                  <div class="hotspot__tooltip-title">Merino Desk Mat</div>
                  <div class="hotspot__tooltip-meta">
                    <span class="hotspot__tooltip-price">$69.00</span>
                    <span class="hotspot__tooltip-stars">★ 4.8</span>
                  </div>
                  <div class="hotspot__tooltip-actions">
                    <a href="#/product/desk-mat" class="hotspot__tooltip-link">Details</a>
                    <button class="btn-quick-add" data-id="desk-mat" data-color="Charcoal Gray" data-size="Medium">Quick Add</button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Hotspot 2: Horizon Light -->
            <div class="hotspot" style="top: 25%; left: 68%;" aria-haspopup="true">
              <button class="hotspot__btn" aria-label="Horizon LED Light details">+</button>
              <div class="hotspot__pulse"></div>
              <div class="hotspot__tooltip">
                <div class="hotspot__tooltip-image-wrap">
                  <img src="assets/ambient_light.png" alt="Horizon LED Light" class="hotspot__tooltip-image">
                </div>
                <div class="hotspot__tooltip-content">
                  <div class="hotspot__tooltip-title">Horizon LED Light</div>
                  <div class="hotspot__tooltip-meta">
                    <span class="hotspot__tooltip-price">$129.00</span>
                    <span class="hotspot__tooltip-stars">★ 4.9</span>
                  </div>
                  <div class="hotspot__tooltip-actions">
                    <a href="#/product/ambient-light" class="hotspot__tooltip-link">Details</a>
                    <button class="btn-quick-add" data-id="ambient-light" data-color="Matte Black" data-size="Standard">Quick Add</button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Hotspot 3: Echo Charger -->
            <div class="hotspot" style="top: 48%; left: 82%;" aria-haspopup="true">
              <button class="hotspot__btn" aria-label="Echo Wireless Charger details">+</button>
              <div class="hotspot__pulse"></div>
              <div class="hotspot__tooltip">
                <div class="hotspot__tooltip-image-wrap">
                  <img src="assets/wireless_charger.png" alt="Echo Wireless Charger" class="hotspot__tooltip-image">
                </div>
                <div class="hotspot__tooltip-content">
                  <div class="hotspot__tooltip-title">Echo Wireless Charger</div>
                  <div class="hotspot__tooltip-meta">
                    <span class="hotspot__tooltip-price">$79.00</span>
                    <span class="hotspot__tooltip-stars">★ 4.8</span>
                  </div>
                  <div class="hotspot__tooltip-actions">
                    <a href="#/product/wireless-charger" class="hotspot__tooltip-link">Details</a>
                    <button class="btn-quick-add" data-id="wireless-charger" data-color="American Walnut" data-size="15W Charger">Quick Add</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Material Philosophy Section -->
    <section class="philosophy-section">
      <div class="container">
        <div class="section-header animate-fade-in-up" style="text-align: center; align-items: center; margin-bottom: var(--space-xl);">
          <span class="philosophy-card__tag" style="margin-bottom: 0.5rem; display: block;">Material Philosophy</span>
          <h2 class="section-header__title">Tactile &amp; Intentional</h2>
          <p class="section-header__desc" style="max-width: 500px; margin-inline: auto;">Meticulously sourcing pure, tactile elements built to foster absolute workflow clarity.</p>
        </div>
        
        <div class="philosophy-grid">
          <!-- Card 1: Merino Felt -->
          <div class="philosophy-card animate-fade-in-up delay-2">
            <div class="philosophy-card__img">
              <img src="assets/desk_mat.png" alt="Merino Felt">
            </div>
            <span class="philosophy-card__tag">100% Organic</span>
            <h3 class="philosophy-card__title">Merino Felt</h3>
            <p class="philosophy-card__desc">Sustainably harvested and processed felt that dampens acoustics, provides high tactile resistance, and ages beautifully.</p>
          </div>
          
          <!-- Card 2: Premium Hardwoods -->
          <div class="philosophy-card animate-fade-in-up delay-3">
            <div class="philosophy-card__img">
              <img src="assets/wireless_charger.png" alt="Premium Hardwoods">
            </div>
            <span class="philosophy-card__tag">CNC Machined</span>
            <h3 class="philosophy-card__title">Premium Hardwoods</h3>
            <p class="philosophy-card__desc">Using certified walnut and smoked oak. Hand-finished with premium natural oils to preserve authentic grain variations.</p>
          </div>
          
          <!-- Card 3: Aircraft Metals -->
          <div class="philosophy-card animate-fade-in-up delay-4">
            <div class="philosophy-card__img">
              <img src="assets/ambient_light.png" alt="Aircraft Metals">
            </div>
            <span class="philosophy-card__tag">Anodized Finish</span>
            <h3 class="philosophy-card__title">Aircraft Metals</h3>
            <p class="philosophy-card__desc">Grade-316 stainless steels and sandblasted anodized aluminum alloys crafted for weighted structural stability, precision fit, and enduring tactile quality.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Workspace Archetype Curation Section -->
    <section class="vibe-section">
      <div class="container">
        <div class="section-header animate-fade-in-up" style="text-align: center; align-items: center; margin-bottom: var(--space-lg);">
          <span class="philosophy-card__tag" style="margin-bottom: 0.5rem; display: block;">Interactive Curation</span>
          <h2 class="section-header__title">Curated Archetypes</h2>
          <p class="section-header__desc" style="max-width: 500px; margin-inline: auto;">Select an aesthetic archetype to explore its signature desk setup objects.</p>
        </div>
        
        <div class="vibe-nav animate-fade-in-up delay-2" role="tablist">
          <button class="vibe-btn vibe-btn--active" data-vibe="coder" role="tab" aria-selected="true">Midnight Coder</button>
          <button class="vibe-btn" data-vibe="architect" role="tab" aria-selected="false">Minimal Architect</button>
          <button class="vibe-btn" data-vibe="organic" role="tab" aria-selected="false">Warm Organic</button>
        </div>
        
        <div class="vibe-products-container container">
          <div class="vibe-grid animate-fade-in-up delay-3" id="vibe-products-grid">
            <!-- Curated vibe cards load dynamically -->
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="container" style="padding-block: var(--space-lg);" aria-labelledby="featured-heading">
      <div class="section-header">
        <h2 class="section-header__title" id="featured-heading">Curated Essentials</h2>
        <p class="section-header__desc">Tactile details and natural finishes, meticulously refined for daily utility.</p>
      </div>
      <div class="product-grid product-grid--asymmetric">
        ${featured.map((p, idx) => createProductCardHTML(p, idx)).join('')}
      </div>
      <div style="text-align: center; margin-top: var(--space-lg);">
        <a href="#/catalog" class="btn btn--secondary">Explore Entire Shop</a>
      </div>
    </section>

    <!-- Ecommerce Accredited Benefits -->
    <section class="benefits" id="home-benefits" aria-labelledby="benefits-heading">
      <div class="container">
        <h2 class="section-header__title" style="display: none;" id="benefits-heading">TrendoraX Commitments</h2>
        <div class="benefits__grid">
          <div class="benefit-card">
            <div class="benefit-card__icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-truck"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a2 2 0 0 0 2-2v-5l-3-3h-4v10Z"/><path d="M14 9h4"/><circle cx="7.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="18.5" r="2.5"/></svg>
            </div>
            <h3 class="benefit-card__title">Complimentary Shipping</h3>
            <p class="benefit-card__desc">Free shipping globally on orders exceeding $75. Tracked door-to-door delivery.</p>
          </div>
          <div class="benefit-card">
            <div class="benefit-card__icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-leaf"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.5 8 5.5a7 7 0 0 1-7.8 12.4Z"/><path d="M14 10c0 5.5-3.5 10-10 10"/><path d="M19 8.5C19 13.5 16 18 11 18"/></svg>
            </div>
            <h3 class="benefit-card__title">Sustainably Sourced</h3>
            <p class="benefit-card__desc">Handmade using merino wool felt, premium natural cork, and certified hardwoods.</p>
          </div>
          <div class="benefit-card">
            <div class="benefit-card__icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-refresh-cw"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M16 3h5v5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 21H3v-5"/></svg>
            </div>
            <h3 class="benefit-card__title">30-Day Calm Return</h3>
            <p class="benefit-card__desc">Try our objects in your workspace. If they do not suit your flow, return them hassle-free.</p>
          </div>
        </div>
      </div>
    </section>
  `;

  // Dynamic vibe curation selection logic
  const vibeProducts = {
    coder: ['desk-mat', 'ambient-light', 'high-performance-clip-on-edc-flashlight-with-magnetic-base'],
    architect: ['wall-clock', 'double-sided-suction-magnetic-phone-holder', '9-in-1-keychain-multitool-pliers'],
    organic: ['wireless-charger', 'incense-burner', 'key-organizer']
  };

  function displayVibe(vibeKey) {
    const grid = document.getElementById('vibe-products-grid');
    if (!grid) return;
    
    grid.style.transition = 'opacity 0.25s cubic-bezier(0.25, 1, 0.5, 1)';
    grid.style.opacity = '0';
    
    setTimeout(() => {
      const ids = vibeProducts[vibeKey] || [];
      const productsToRender = state.products.filter(p => ids.includes(p.id));
      grid.innerHTML = productsToRender.map((p, idx) => createProductCardHTML(p, idx)).join('');
      
      // Force reflow and restore opacity
      void grid.offsetWidth;
      grid.style.opacity = '1';
    }, 250);
  }
  
  // Render default coder vibe setup after painting DOM
  setTimeout(() => {
    displayVibe('coder');
    initHeroTilt();
    
    // Bind vibe buttons click listeners
    const vibeBtns = container.querySelectorAll('.vibe-btn');
    vibeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        vibeBtns.forEach(b => {
          b.classList.remove('vibe-btn--active');
          b.setAttribute('aria-selected', 'false');
        });
        e.currentTarget.classList.add('vibe-btn--active');
        e.currentTarget.setAttribute('aria-selected', 'true');
        
        const vibe = e.currentTarget.dataset.vibe;
        displayVibe(vibe);
      });
    });

    // Bind ambient aura buttons with fluid expanding ripple
    const auraButtons = container.querySelectorAll('.ambient-btn');
    auraButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const theme = e.currentTarget.dataset.theme;
        const currentTheme = localStorage.getItem('trendorax_theme') || 'theme-golden';
        if (currentTheme === theme) return;
        
        // Visual ripple trigger coordinates
        const ripple = document.createElement('div');
        ripple.className = `theme-ripple theme-ripple--${theme}`;
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        
        // Force reflow
        void ripple.offsetWidth;
        ripple.classList.add('is-active');
        
        setTimeout(() => {
          document.body.classList.remove('theme-golden', 'theme-aurora', 'theme-obsidian');
          document.body.classList.add(theme);
          
          auraButtons.forEach(b => b.classList.remove('ambient-btn--active'));
          e.currentTarget.classList.add('ambient-btn--active');
          
          localStorage.setItem('trendorax_theme', theme);
        }, 350);
        
        setTimeout(() => ripple.remove(), 850);
      });
    });
    
    // Load saved theme on load
    const savedTheme = localStorage.getItem('trendorax_theme') || 'theme-golden';
    document.body.classList.remove('theme-golden', 'theme-aurora', 'theme-obsidian');
    document.body.classList.add(savedTheme);
    
    const activeAuraBtn = container.querySelector(`.ambient-btn[data-theme="${savedTheme}"]`);
    if (activeAuraBtn) {
      auraButtons.forEach(b => b.classList.remove('ambient-btn--active'));
      activeAuraBtn.classList.add('ambient-btn--active');
    }

    // Bind quick add buttons in hero tooltips
    const quickAddBtns = container.querySelectorAll('.btn-quick-add');
    quickAddBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = e.currentTarget.dataset.id;
        const color = e.currentTarget.dataset.color;
        const size = e.currentTarget.dataset.size;
        addToCart(id, 1, color, size);
      });
    });
  }, 0);
}

/* --- CATALOG PAGE --- */
function renderCatalog(container, queryParams) {
  // Get active filters from URL parameters or sync state
  const urlCategory = queryParams.get('category') || 'all';
  const urlSearch = queryParams.get('search') || '';
  
  state.activeFilters.category = urlCategory;
  state.activeFilters.search = urlSearch;

  // Pre-calculate counts for each category
  const counts = {
    all: state.products.length,
    workspace: state.products.filter(p => p.category === 'workspace').length,
    decor: state.products.filter(p => p.category === 'decor').length,
    lighting: state.products.filter(p => p.category === 'lighting').length,
    'tech-audio': state.products.filter(p => p.category === 'tech-audio').length,
    'edc-tools': state.products.filter(p => p.category === 'edc-tools').length,
  };

  const navCategories = [
    { key: 'all',       label: 'All Items',         icon: '◈' },
    { key: 'workspace', label: 'Workspace Systems',  icon: '▣' },
    { key: 'decor',     label: 'Minimal Decor',      icon: '◉' },
    { key: 'lighting',  label: 'Ambient Lighting',   icon: '◎' },
    { key: 'tech-audio',label: 'Tech & Audio',       icon: '◈' },
    { key: 'edc-tools', label: 'EDC & Utility',      icon: '⬡' },
  ];

  // Render redesigned page
  container.innerHTML = `
    <div class="container">
      <!-- Premium Page Header -->
      <div class="catalog-page-header">
        <div class="catalog-page-header__eyebrow">TrendoraX</div>
        <h1 class="catalog-page-header__title">Full Collection</h1>
        <p class="catalog-page-header__desc">Filter and discover ${counts.all} premium objects across workspace, decor, lighting, tech, and everyday utility.</p>
      </div>

      <div class="catalog-layout">
        <!-- Premium Sidebar -->
        <aside class="catalog-sidebar" aria-label="Filters">

          <!-- Search -->
          <div class="sidebar-section">
            <div class="sidebar-section__label">Search</div>
            <div class="filter-search-wrap">
              <span class="filter-search-icon" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input type="text" id="catalog-search" class="filter-input-search" placeholder="Search products..." value="${state.activeFilters.search}" aria-label="Search catalog">
            </div>
          </div>

          <!-- Category Nav -->
          <div class="sidebar-section">
            <div class="sidebar-section__label">Categories</div>
            <nav class="filter-nav" role="group" aria-label="Category filters">
              ${navCategories.map(cat => `
                <button 
                  class="filter-nav-item ${state.activeFilters.category === cat.key ? 'filter-nav-item--active' : ''}" 
                  data-cat="${cat.key}"
                  aria-pressed="${state.activeFilters.category === cat.key}"
                >
                  <span class="filter-nav-item__left">
                    <span class="filter-nav-item__icon" aria-hidden="true">${cat.icon}</span>
                    ${cat.label}
                  </span>
                  <span class="filter-nav-item__count">${counts[cat.key]}</span>
                </button>
              `).join('')}
            </nav>
          </div>

        </aside>

        <!-- Main Product Area -->
        <section aria-label="Product Listings">

          <!-- Toolbar -->
          <div class="catalog-toolbar">
            <div class="catalog-count" id="catalog-count-display">
              <strong>138</strong> products
            </div>
            <div class="catalog-toolbar__right">
              <span class="catalog-sort-label">Sort by</span>
              <select id="catalog-sort-select" class="catalog-sort-select" aria-label="Sort products">
                <option value="featured" ${state.activeFilters.sort === 'featured' ? 'selected' : ''}>Featured</option>
                <option value="price-low" ${state.activeFilters.sort === 'price-low' ? 'selected' : ''}>Price: Low → High</option>
                <option value="price-high" ${state.activeFilters.sort === 'price-high' ? 'selected' : ''}>Price: High → Low</option>
                <option value="rating" ${state.activeFilters.sort === 'rating' ? 'selected' : ''}>Top Rated</option>
              </select>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="product-grid" id="catalog-grid-items">
            <!-- Filtered products rendered dynamically -->
          </div>
        </section>
      </div>
    </div>
  `;

  // Filter and populate the grid
  applyFilters();

  // Search input listener
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.activeFilters.search = e.target.value;
      const newUrl = `#/catalog?category=${state.activeFilters.category}&search=${encodeURIComponent(state.activeFilters.search)}`;
      history.replaceState(null, '', newUrl);
      applyFilters();
    });
  }

  // Category nav item listeners
  const navItems = container.querySelectorAll('.filter-nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      navItems.forEach(n => {
        n.classList.remove('filter-nav-item--active');
        n.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('filter-nav-item--active');
      btn.setAttribute('aria-pressed', 'true');

      state.activeFilters.category = btn.dataset.cat;
      const newUrl = `#/catalog?category=${state.activeFilters.category}&search=${encodeURIComponent(state.activeFilters.search)}`;
      history.replaceState(null, '', newUrl);
      applyFilters();
    });
  });

  // Sort select listener
  const sortSelect = document.getElementById('catalog-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.activeFilters.sort = e.target.value;
      applyFilters();
    });
  }
}


function applyFilters() {
  const grid = document.getElementById('catalog-grid-items');
  const countDisplay = document.getElementById('catalog-count-display');
  
  if (!grid || !countDisplay) return;

  // Dynamic header title update
  const headerTitle = document.querySelector('.catalog-page-header__title');
  if (headerTitle) {
    if (state.activeFilters.category === 'all') {
      headerTitle.textContent = 'Full Collection';
    } else {
      headerTitle.textContent = categoryLabels[state.activeFilters.category] || state.activeFilters.category;
    }
  }

  // Filter
  let filtered = state.products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(state.activeFilters.search.toLowerCase()) || 
                          product.tagline.toLowerCase().includes(state.activeFilters.search.toLowerCase());
    
    const matchesCat = state.activeFilters.category === 'all' || product.category === state.activeFilters.category;
    
    return matchesSearch && matchesCat;
  });

  // Sort
  if (state.activeFilters.sort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.activeFilters.sort === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.activeFilters.sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } // 'featured' retains original index order

  countDisplay.innerHTML = `<strong>${filtered.length}</strong> of ${state.products.length} products`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: var(--space-xl) 0;">
        <p style="color: var(--text-muted); margin-bottom: var(--space-md);">No products found matching your description.</p>
        <button class="btn btn--secondary" id="clear-filters-btn">Clear All Filters</button>
      </div>
    `;
    const clearBtn = document.getElementById('clear-filters-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.activeFilters.search = '';
        state.activeFilters.category = 'all';
        
        // Reset Search Input value
        const searchInput = document.getElementById('catalog-search');
        if (searchInput) searchInput.value = '';
        
        // Reset Category nav items
        const navItems = document.querySelectorAll('.filter-nav-item');
        navItems.forEach(n => {
          if (n.dataset.cat === 'all') {
            n.classList.add('filter-nav-item--active');
            n.setAttribute('aria-pressed', 'true');
          } else {
            n.classList.remove('filter-nav-item--active');
            n.setAttribute('aria-pressed', 'false');
          }
        });

        // Update URL
        history.replaceState(null, '', '#/catalog?category=all');
        applyFilters();
      });
    }
  } else {
    grid.innerHTML = filtered.map((p, idx) => createProductCardHTML(p, idx)).join('');
  }
}

/* --- PRODUCT DETAIL PAGE --- */
function renderProductDetail(container, productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) {
    container.innerHTML = `
      <div class="container" style="text-align: center; padding: var(--space-xl) 0;">
        <h2>Object Not Found</h2>
        <p style="margin-bottom: var(--space-md);">The design object you are looking for does not exist in our catalog.</p>
        <a href="#/catalog" class="btn btn--primary">View All Collections</a>
      </div>
    `;
    return;
  }

  // Selected option states
  let selectedColor = product.options.colors[0].name;
  let selectedSize = product.options.sizes[0] || 'Standard';
  let quantity = 1;

  container.innerHTML = `
    <div class="container">
      <div class="product-details">
        <!-- Media gallery -->
        <div class="product-gallery">
          <div class="product-gallery__main">
            <img src="${product.image}" alt="${product.name}" class="product-gallery__img" id="main-product-img">
          </div>
          ${product.images && product.images.length > 1 ? `
            <div class="product-gallery__thumbnails">
              ${product.images.map((img, idx) => `
                <button class="product-gallery__thumb ${img === product.image ? 'product-gallery__thumb--active' : ''}" data-img="${img}" aria-label="View product image ${idx + 1}">
                  <img src="${img}" alt="${product.name} thumbnail ${idx + 1}">
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- Meta descriptions -->
        <div class="product-info">
          <nav aria-label="Breadcrumb" style="font-size: 0.8rem; margin-bottom: var(--space-sm); color: var(--text-muted);">
            <a href="#/">Home</a> / <a href="#/catalog?category=${product.category}">${categoryLabels[product.category] || product.category}</a> / <span>${product.name}</span>
          </nav>
          
          <h1 class="product-info__title">${product.name}</h1>
          
          <div class="product-info__rating">
            <span style="display: flex; align-items: center; gap: 0.25rem;">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>
              <strong>${product.rating}</strong>
            </span>
            <span style="color: var(--text-muted);">(${product.reviewsCount} reviews)</span>
          </div>

          <div class="product-info__price">$${product.price.toFixed(2)}</div>
          
          <p class="product-info__desc">${product.description}</p>

          <!-- Custom Options Panel -->
          <div class="product-options">
            <div class="product-options__group">
              <div class="product-options__title">Finish Color: <span id="selected-color-label" style="color: var(--text-primary); text-transform: none; font-weight:600;">${selectedColor}</span></div>
              <div class="color-dots" role="radiogroup" aria-label="Product color choices">
                ${product.options.colors.map((c, i) => `
                  <button class="color-dot ${i === 0 ? 'color-dot--selected' : ''}" data-color="${c.name}" aria-label="Color ${c.name}" role="radio" aria-checked="${i === 0 ? 'true' : 'false'}">
                    <span class="color-dot__inner" style="background-color: ${c.hex};"></span>
                  </button>
                `).join('')}
              </div>
            </div>

            ${product.options.sizes.length > 1 ? `
              <div class="product-options__group" style="margin-top: var(--space-sm);">
                <div class="product-options__title">Select Size: <span id="selected-size-label" style="color: var(--text-primary); text-transform: none; font-weight:600;">${selectedSize}</span></div>
                <div class="size-selectors" role="radiogroup" aria-label="Product size choices">
                  ${product.options.sizes.map((s, i) => `
                    <button class="size-selector ${i === 0 ? 'size-selector--selected' : ''}" data-size="${s}" role="radio" aria-checked="${i === 0 ? 'true' : 'false'}">${s}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Checkout actions -->
          <div class="product-actions">
            <div class="product-qty" role="group" aria-label="Choose quantity">
              <button class="product-qty__btn" id="p-qty-dec" aria-label="Decrease quantity">-</button>
              <input type="number" class="product-qty__input" id="p-qty-val" value="1" min="1" aria-label="Quantity amount">
              <button class="product-qty__btn" id="p-qty-inc" aria-label="Increase quantity">+</button>
            </div>
            
            <button class="btn btn--primary" id="p-add-to-cart-btn" style="flex-grow: 1;">
              Add To Workspace
            </button>
          </div>

          <!-- Spec Details and Reviews Tabs -->
          <div class="product-tabs">
            <nav class="product-tabs__nav" role="tablist">
              <button class="product-tabs__btn product-tabs__btn--active" id="tab-specs-trigger" role="tab" aria-selected="true" aria-controls="tab-specs">Details & Sizing</button>
              <button class="product-tabs__btn" id="tab-reviews-trigger" role="tab" aria-selected="false" aria-controls="tab-reviews">Verified Reviews (${product.reviews.length})</button>
            </nav>
            
            <!-- Specs Content -->
            <div class="product-tabs__content product-tabs__content--active" id="tab-specs" role="tabpanel" aria-labelledby="tab-specs-trigger">
              <ul class="spec-list">
                ${product.details.map(d => `<li class="spec-list__item">${d}</li>`).join('')}
              </ul>
            </div>

            <!-- Reviews Content -->
            <div class="product-tabs__content" id="tab-reviews" role="tabpanel" aria-labelledby="tab-reviews-trigger">
              <div class="reviews-list">
                ${product.reviews.map(r => `
                  <div class="review-card">
                    <div class="review-card__header">
                      <span class="review-card__author">${r.author}</span>
                      <span class="review-card__rating">
                        ${'★'.repeat(Math.floor(r.rating))}${r.rating % 1 !== 0 ? '½' : ''}
                      </span>
                    </div>
                    <p class="review-card__body">"${r.comment}"</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Selectors DOM
  const colorDots = container.querySelectorAll('.color-dot');
  const colorLabel = document.getElementById('selected-color-label');
  const sizeSelectors = container.querySelectorAll('.size-selector');
  const sizeLabel = document.getElementById('selected-size-label');
  const qtyVal = document.getElementById('p-qty-val');
  const qtyDec = document.getElementById('p-qty-dec');
  const qtyInc = document.getElementById('p-qty-inc');
  const addBtn = document.getElementById('p-add-to-cart-btn');

  // Specs & Reviews tab controllers
  const tabSpecsTrigger = document.getElementById('tab-specs-trigger');
  const tabReviewsTrigger = document.getElementById('tab-reviews-trigger');
  const tabSpecs = document.getElementById('tab-specs');
  const tabReviews = document.getElementById('tab-reviews');

  // Tab Events
  tabSpecsTrigger.addEventListener('click', () => {
    tabSpecsTrigger.classList.add('product-tabs__btn--active');
    tabSpecsTrigger.setAttribute('aria-selected', 'true');
    tabReviewsTrigger.classList.remove('product-tabs__btn--active');
    tabReviewsTrigger.setAttribute('aria-selected', 'false');
    tabSpecs.classList.add('product-tabs__content--active');
    tabReviews.classList.remove('product-tabs__content--active');
  });

  tabReviewsTrigger.addEventListener('click', () => {
    tabReviewsTrigger.classList.add('product-tabs__btn--active');
    tabReviewsTrigger.setAttribute('aria-selected', 'true');
    tabSpecsTrigger.classList.remove('product-tabs__btn--active');
    tabSpecsTrigger.setAttribute('aria-selected', 'false');
    tabReviews.classList.add('product-tabs__content--active');
    tabSpecs.classList.remove('product-tabs__content--active');
  });

  // Thumbnail selection
  const thumbnails = container.querySelectorAll('.product-gallery__thumb');
  const mainImg = document.getElementById('main-product-img');
  thumbnails.forEach(thumb => {
    thumb.addEventListener('click', (e) => {
      thumbnails.forEach(t => t.classList.remove('product-gallery__thumb--active'));
      const targetThumb = e.target.closest('.product-gallery__thumb');
      targetThumb.classList.add('product-gallery__thumb--active');
      const newSrc = targetThumb.dataset.img;
      if (mainImg) mainImg.src = newSrc;
    });
  });

  // Color selection
  colorDots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      colorDots.forEach(d => {
        d.classList.remove('color-dot--selected');
        d.setAttribute('aria-checked', 'false');
      });
      const targetDot = e.target.closest('.color-dot');
      targetDot.classList.add('color-dot--selected');
      targetDot.setAttribute('aria-checked', 'true');
      
      selectedColor = targetDot.dataset.color;
      if (colorLabel) colorLabel.textContent = selectedColor;
    });
  });

  // Size selection
  sizeSelectors.forEach(selector => {
    selector.addEventListener('click', (e) => {
      sizeSelectors.forEach(s => {
        s.classList.remove('size-selector--selected');
        s.setAttribute('aria-checked', 'false');
      });
      e.target.classList.add('size-selector--selected');
      e.target.setAttribute('aria-checked', 'true');
      
      selectedSize = e.target.dataset.size;
      if (sizeLabel) sizeLabel.textContent = selectedSize;
    });
  });

  // Quantity controls
  qtyDec.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      qtyVal.value = quantity;
    }
  });

  qtyInc.addEventListener('click', () => {
    quantity++;
    qtyVal.value = quantity;
  });

  qtyVal.addEventListener('change', (e) => {
    const val = parseInt(e.target.value, 10);
    quantity = isNaN(val) || val <= 0 ? 1 : val;
    qtyVal.value = quantity;
  });

  // Add to cart click with micro-animation and particles
  addBtn.addEventListener('click', (e) => {
    addToCart(product.id, quantity, selectedColor, selectedSize);
    
    // Animate button success state
    const originalText = addBtn.innerHTML;
    addBtn.innerHTML = '<span>Added ✓</span>';
    addBtn.style.background = 'var(--color-accent-dark)';
    addBtn.style.borderColor = 'var(--color-accent-dark)';
    
    // Trigger floating particle towards shopping cart badge
    triggerCartFlyout(e);
    
    setTimeout(() => {
      addBtn.innerHTML = originalText;
      addBtn.style.background = '';
      addBtn.style.borderColor = '';
    }, 1500);
  });
}

/* --- CHECKOUT PAGE --- */
function renderCheckout(container) {
  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="container" style="text-align: center; padding: var(--space-xl) 0;">
        <h2>Your Cart is Empty</h2>
        <p style="margin-bottom: var(--space-md);">Add items to your cart before proceeding to checkout.</p>
        <a href="#/catalog" class="btn btn--primary">Browse Collections</a>
      </div>
    `;
    return;
  }

  let subtotal = state.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  let shippingCost = subtotal > 75 ? 0 : 9.99;
  let totalCost = subtotal + shippingCost;

  container.innerHTML = `
    <div class="container">
      <div class="checkout-layout">
        <!-- Form container -->
        <form class="checkout-form-container" id="checkout-payment-form">
          <h1 class="checkout-step-title">1. Shipping Address</h1>
          
          <div class="form-grid">
            <div class="form-group form-group--half">
              <label for="c-first-name" class="form-label">First Name *</label>
              <input type="text" id="c-first-name" class="form-input" required autocomplete="given-name">
            </div>
            <div class="form-group form-group--half">
              <label for="c-last-name" class="form-label">Last Name *</label>
              <input type="text" id="c-last-name" class="form-input" required autocomplete="family-name">
            </div>
            
            <div class="form-group form-group--full">
              <label for="c-email" class="form-label">Email Address *</label>
              <input type="email" id="c-email" class="form-input" required autocomplete="email" placeholder="you@example.com">
            </div>
            
            <div class="form-group form-group--full">
              <label for="c-address" class="form-label">Address *</label>
              <input type="text" id="c-address" class="form-input" required autocomplete="street-address" placeholder="123 Minimalist Blvd">
            </div>
            
            <div class="form-group form-group--half">
              <label for="c-city" class="form-label">City *</label>
              <input type="text" id="c-city" class="form-input" required autocomplete="address-level2">
            </div>
            
            <div class="form-group form-group--half">
              <label for="c-zip" class="form-label">Postal / ZIP Code *</label>
              <input type="text" id="c-zip" class="form-input" required autocomplete="postal-code">
            </div>
            
            <div class="form-group form-group--full">
              <label for="c-country" class="form-label">Country *</label>
              <select id="c-country" class="form-select" required autocomplete="country">
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="GB">United Kingdom</option>
                <option value="AU">Australia</option>
                <option value="DE">Germany</option>
              </select>
            </div>
          </div>

          <h2 class="checkout-step-title" style="margin-top: var(--space-lg);">2. Payment Information</h2>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: var(--space-sm);">This is a checkout simulation. Please do not input real credit card credentials.</p>
          
          <div class="form-grid">
            <div class="form-group form-group--full">
              <label for="c-card-number" class="form-label">Credit Card Number *</label>
              <input type="text" id="c-card-number" class="form-input" required placeholder="4242 •••• •••• 4242" autocomplete="cc-number" pattern="^[0-9\\s]{16,19}$" title="Enter a valid card number.">
            </div>
            
            <div class="form-group form-group--half">
              <label for="c-card-expiry" class="form-label">Expiry Date *</label>
              <input type="text" id="c-card-expiry" class="form-input" required placeholder="MM/YY" autocomplete="cc-exp" pattern="^(0[1-9]|1[0-2])\\/([0-9]{2})$" title="MM/YY format only.">
            </div>
            
            <div class="form-group form-group--half">
              <label for="c-card-cvv" class="form-label">CVV *</label>
              <input type="password" id="c-card-cvv" class="form-input" required placeholder="•••" autocomplete="cc-csc" pattern="^[0-9]{3,4}$" title="3 or 4 digits.">
            </div>
          </div>

          <button type="submit" class="btn btn--primary" style="width: 100%; margin-top: var(--space-md); padding-block: 1rem;" id="checkout-submit-order-btn">
            Authorize Order — $${totalCost.toFixed(2)}
          </button>
        </form>

        <!-- Sidebar Summary -->
        <aside class="checkout-summary" aria-label="Order Summary">
          <h2 class="checkout-step-title">Order Summary</h2>
          <div class="checkout-summary__items">
            ${state.cart.map(item => `
              <div class="checkout-summary-item">
                <div>
                  <span class="checkout-summary-item__name">${item.product.name}</span>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">Finish: ${item.color}</div>
                </div>
                <div>
                  <span class="checkout-summary-item__qty">x${item.quantity}</span>
                  <span style="font-weight: 600; margin-left: 1rem;">$${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="cart-totals">
            <div class="cart-total-line">
              <span>Subtotal</span>
              <span>$${subtotal.toFixed(2)}</span>
            </div>
            <div class="cart-total-line">
              <span>Shipping</span>
              <span>${shippingCost === 0 ? 'Free Shipping' : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div class="cart-total-line cart-total-line--grand">
              <span>Total</span>
              <span>$${totalCost.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  // Bind Form Submit
  const form = document.getElementById('checkout-payment-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Collect info
    const firstName = document.getElementById('c-first-name').value;
    const lastName = document.getElementById('c-last-name').value;
    const email = document.getElementById('c-email').value;
    const address = document.getElementById('c-address').value;
    const city = document.getElementById('c-city').value;
    const zip = document.getElementById('c-zip').value;

    // Simulate order creation
    const orderNumber = 'TRD-' + Math.floor(100000 + Math.random() * 900000);
    
    // Clear dynamic states
    state.cart = [];
    localStorage.removeItem('trendorax_cart');
    updateCartBadge();

    // Query parameters passing to success page
    const params = new URLSearchParams();
    params.set('order', orderNumber);
    params.set('name', `${firstName} ${lastName}`);
    params.set('email', email);
    params.set('address', `${address}, ${city}, ${zip}`);
    params.set('total', totalCost.toFixed(2));

    window.location.hash = `#/confirmation?${params.toString()}`;
  });
}

/* --- ORDER CONFIRMATION PAGE --- */
function renderConfirmation(container, queryParams) {
  const orderNumber = queryParams.get('order') || 'TRD-UNKNOWN';
  const customerName = queryParams.get('name') || 'Valued Customer';
  const customerEmail = queryParams.get('email') || '';
  const customerAddress = queryParams.get('address') || '';
  const orderTotal = queryParams.get('total') || '0.00';

  // Estimate arrival (7-10 days standard dropshipping window)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 9);
  const deliveryStr = deliveryDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  container.innerHTML = `
    <div class="container">
      <div class="confirmation-card">
        <div class="confirmation-card__icon" aria-hidden="true">✓</div>
        <h1 class="confirmation-card__title">Order Confirmed</h1>
        <p class="confirmation-card__text">Thank you for choosing TrendoraX, <strong>${customerName}</strong>. We are preparing your objects for transport.</p>
        
        <div class="order-details-box">
          <div class="order-details-box__line">
            <span class="order-details-box__label">Order Number</span>
            <span class="order-details-box__val">${orderNumber}</span>
          </div>
          ${customerEmail ? `
            <div class="order-details-box__line">
              <span class="order-details-box__label">Confirmation Email</span>
              <span class="order-details-box__val">${customerEmail}</span>
            </div>
          ` : ''}
          ${customerAddress ? `
            <div class="order-details-box__line">
              <span class="order-details-box__label">Shipping Destination</span>
              <span class="order-details-box__val" style="max-width: 300px; text-align: right; line-height: 1.3;">${customerAddress}</span>
            </div>
          ` : ''}
          <div class="order-details-box__line">
            <span class="order-details-box__label">Estimated Delivery</span>
            <span class="order-details-box__val" style="color: var(--color-gold-light);">${deliveryStr}</span>
          </div>
          <div class="order-details-box__line" style="border-top: 1px solid var(--color-border); padding-top: 0.5rem; margin-top: 0.5rem;">
            <span class="order-details-box__label">Paid Amount</span>
            <span class="order-details-box__val">$${orderTotal}</span>
          </div>
        </div>

        <div style="display: flex; justify-content: center; gap: var(--space-sm);">
          <a href="#/" class="btn btn--primary">Return Home</a>
          <a href="#/catalog" class="btn btn--secondary">Explore More Objects</a>
        </div>
      </div>
    </div>
  `;
}

/* --- NOT FOUND PAGE --- */
function renderNotFound(container) {
  container.innerHTML = `
    <div class="container" style="text-align: center; padding: var(--space-xl) 0;">
      <h2>404 — Object Lost</h2>
      <p style="margin-bottom: var(--space-md); color: var(--text-secondary);">The page you are trying to visit does not exist or has been relocated.</p>
      <a href="#/" class="btn btn--primary">Return Home</a>
    </div>
  `;
}

/* ==========================================================================
   INTERACTIVE SENSORY & PARALLAX SYSTEMS
   ========================================================================== */

function initHeroTilt() {
  const container = document.getElementById('hero-canvas-tilt');
  const img = document.getElementById('hero-canvas-img');
  const dotMatrix = document.getElementById('hero-dot-matrix');
  if (!container || !img) return;
  
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    const dx = x - xc;
    const dy = y - yc;
    
    const rx = -(dy / yc) * 10;
    const ry = (dx / xc) * 10;
    
    container.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
    
    if (dotMatrix) {
      dotMatrix.style.transform = `translate3d(${-dx * 0.04}px, ${-dy * 0.04}px, 0) scale(1.05)`;
    }
  });
  
  container.addEventListener('mouseleave', () => {
    container.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    if (dotMatrix) {
      dotMatrix.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }
  });
}

// Global card tilt mouse listener
document.addEventListener('mousemove', (e) => {
  const card = e.target.closest('.product-card');
  if (!card) return;
  
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const xc = rect.width / 2;
  const yc = rect.height / 2;
  
  const dx = x - xc;
  const dy = y - yc;
  
  const rx = -(dy / yc) * 6;
  const ry = (dx / xc) * 6;
  
  card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px) scale3d(1.01, 1.01, 1.01)`;
  
  card.style.setProperty('--shimmer-x', `${(x / rect.width) * 100}%`);
  card.style.setProperty('--shimmer-y', `${(y / rect.height) * 100}%`);
});

document.addEventListener('mouseout', (e) => {
  const card = e.target.closest('.product-card');
  if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
    card.style.transform = '';
  }
});

function triggerCartFlyout(e) {
  const btn = e.currentTarget;
  const btnRect = btn.getBoundingClientRect();
  const cart = document.getElementById('cart-trigger-btn');
  if (!cart) return;
  const cartRect = cart.getBoundingClientRect();
  
  const startX = btnRect.left + btnRect.width / 2;
  const startY = btnRect.top + btnRect.height / 2;
  const targetX = cartRect.left + cartRect.width / 2;
  const targetY = cartRect.top + cartRect.height / 2;
  
  const particle = document.createElement('div');
  particle.className = 'cart-particle';
  particle.style.left = `${startX}px`;
  particle.style.top = `${startY}px`;
  document.body.appendChild(particle);
  
  // Force reflow
  void particle.offsetWidth;
  
  particle.style.transform = `translate3d(${targetX - startX}px, ${targetY - startY}px, 0) scale(0.2)`;
  particle.style.opacity = '0';
  
  setTimeout(() => {
    particle.remove();
  }, 750);
}


