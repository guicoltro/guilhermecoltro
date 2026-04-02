/* ===========================
   MAISON — script.js
   =========================== */

// ============ NAVBAR SCROLL ============
const navbar   = document.getElementById('navbar');
const navLinks = document.getElementById('navLinks');
const hamburger = document.getElementById('hamburger');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveLink();
});

// ============ HAMBURGER MENU ============
hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('mobile-open');
  hamburger.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

// Fechar menu ao clicar em link
navLinks.querySelectorAll('.nav-item').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('mobile-open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ============ ACTIVE NAV LINK ============
const sections = document.querySelectorAll('section[id]');

function updateActiveLink() {
  const scroll = window.scrollY + 100;
  sections.forEach(sec => {
    const top  = sec.offsetTop;
    const h    = sec.offsetHeight;
    const link = document.querySelector(`.nav-item[href="#${sec.id}"]`);
    if (link) link.classList.toggle('active', scroll >= top && scroll < top + h);
  });
}
updateActiveLink();

// ============ FILTER BUTTONS ============
const filterBtns   = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    productCards.forEach((card, i) => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) {
        card.classList.remove('hidden');
        card.style.animationDelay = `${i * 0.05}s`;
        card.classList.add('fade-up');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => card.classList.add('visible'));
        });
      } else {
        card.classList.add('hidden');
        card.classList.remove('fade-up', 'visible');
      }
    });
  });
});

// ============ CART STATE ============
let cart   = [];
let cartEl = document.getElementById('cartItems');
const cartCount  = document.getElementById('cartCount');
const cartFooter = document.getElementById('cartFooter');
const cartTotal  = document.getElementById('cartTotal');

// ============ CART SIDEBAR ============
const cartBtn     = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const closeCart   = document.getElementById('closeCart');

function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCartFn() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartFn);
cartOverlay.addEventListener('click', closeCartFn);

// ============ ADD TO CART ============
const toast    = document.getElementById('cartToast');
const toastMsg = document.getElementById('toastMsg');
let toastTimer;

function showToast(msg) {
  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function updateCartUI() {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  // Badge
  cartCount.textContent = count;
  cartCount.classList.toggle('show', count > 0);

  // Total
  cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  // Footer
  cartFooter.style.display = cart.length ? '' : 'none';

  // Items list
  if (cart.length === 0) {
    cartEl.innerHTML = `
      <div class="cart-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <p>Seu carrinho está vazio</p>
      </div>`;
    return;
  }

  cartEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img" style="background:${item.color};">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2">
          <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
        </svg>
      </div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')} × ${item.qty}</p>
      </div>
      <button class="cart-item-remove" onclick="removeItem('${item.id}')">✕</button>
    </div>
  `).join('');
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

// Expor globalmente para inline onclick
window.removeItem = removeItem;

document.querySelectorAll('.quick-add').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const name  = btn.dataset.name;
    const price = parseFloat(btn.dataset.price);
    const card  = btn.closest('.product-card');
    const color = getComputedStyle(card.querySelector('.card-img')).backgroundImage;
    const id    = name.replace(/\s/g, '-').toLowerCase();

    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, name, price, qty: 1, color: '#888' });
    }

    updateCartUI();
    showToast(`"${name}" adicionado!`);

    // Animação no botão
    btn.textContent = '✓ Adicionado';
    btn.style.background = '#1e1e1e';
    btn.style.color = '#fff';
    setTimeout(() => {
      btn.textContent = '+ Adicionar';
      btn.style.background = '';
      btn.style.color = '';
    }, 1400);
  });
});

// ============ NEWSLETTER ============
const subscribeBtn = document.getElementById('subscribeBtn');
const emailInput   = document.getElementById('emailInput');
const subscribeMsg = document.getElementById('subscribeMsg');

subscribeBtn.addEventListener('click', () => {
  const val = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!val) {
    subscribeMsg.textContent = 'Por favor, insira seu e-mail.';
    subscribeMsg.style.color = '#e88';
    return;
  }
  if (!emailRegex.test(val)) {
    subscribeMsg.textContent = 'E-mail inválido. Tente novamente.';
    subscribeMsg.style.color = '#e88';
    return;
  }

  subscribeMsg.textContent = '✓ Inscrição realizada! Obrigado.';
  subscribeMsg.style.color = '#c9a96e';
  emailInput.value = '';

  setTimeout(() => { subscribeMsg.textContent = ''; }, 4000);
});

emailInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') subscribeBtn.click();
});

// ============ SCROLL REVEAL ============
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(
  '.product-card, .sobre-item, .novidades-text, .novidades-card, .contato-inner'
).forEach((el, i) => {
  el.classList.add('fade-up');
  el.style.transitionDelay = `${i * 0.04}s`;
  observer.observe(el);
});

// ============ SMOOTH HASH SCROLL ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});