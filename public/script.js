const MENU_DATA = {
  biryani: [
    {
      id: 'mutton-dum',
      name: 'Hyderabadi Mutton Dum',
      desc: 'Tender 100% Halal goat marinated overnight in hung curd and shahi jeera, layered with aged basmati and Kashmiri saffron.',
      price: 480,
      badge: 'Ustad Special',
      img: 'assets/dish-mutton-dum.jpg'
    },
    {
      id: 'chicken-dum',
      name: 'Lucknowi Chicken Dum',
      desc: 'Aromatic Awadhi-style chicken slow-cooked in yakhni stock, kewra water, roasted cashews, and golden raisins.',
      price: 390,
      badge: 'Best Seller',
      img: 'assets/dish-chicken-dum.jpg'
    },
    {
      id: 'seekh-biryani',
      name: 'Nizami Seekh Biryani',
      desc: 'Fragrant saffron basmati crowned with charcoal-grilled mutton seekh kebabs, pickled shallots, and fresh pudina.',
      price: 440,
      badge: 'Charcoal Dum',
      img: 'assets/dish-seekh-biryani.jpg'
    }
  ],
  kebabs: [
    {
      id: 'galouti-kebab',
      name: 'Mughlai Galouti Kebab',
      desc: 'Melt-in-the-mouth minced lamb patties seared in pure desi ghee with 32 secret Mughlai spices and ulte tawe ka paratha.',
      price: 360,
      badge: 'Royal Recipe',
      img: 'assets/dish-galouti.jpg'
    },
    {
      id: 'chicken-tikka',
      name: 'Tandoori Seekh & Tikka',
      desc: 'Charcoal-roasted boneless chicken & seekh marinated in Kashmiri red chili, hung curd, and smoky kasuri methi.',
      price: 320,
      badge: 'Smoky Grill',
      img: 'assets/dish-tikka.jpg'
    },
    {
      id: 'shami-kebab',
      name: 'Mutton Shami Kebab',
      desc: 'Crisp outside, velvety inside; spiced minced mutton and chana dal patties served with fresh mint-coriander chutney.',
      price: 340,
      badge: '100% Halal',
      img: 'assets/dish-shami.jpg'
    }
  ],
  desserts: [
    {
      id: 'shahi-tukda',
      name: 'Shahi Tukda',
      desc: 'Crisp ghee-toasted brioche soaked in saffron rabri, garnished with pistachios, rose petals, and edible silver varq.',
      price: 220,
      badge: 'Nawab Favorite',
      img: 'assets/dish-shahi-tukda.jpg'
    },
    {
      id: 'phirni',
      name: 'Kashmiri Saffron Phirni',
      desc: 'Slow-simmered ground basmati pudding chilled in earthen matkas with green cardamom and dried rose petals.',
      price: 180,
      badge: 'Earthen Matka',
      img: 'assets/dish-phirni.jpg'
    },
    {
      id: 'double-meetha',
      name: 'Double Ka Meetha',
      desc: 'Traditional Hyderabadi bread pudding infused with rich khoya, saffron strands, and golden ghee-roasted cashews.',
      price: 210,
      badge: 'Eid Classic',
      img: 'assets/dish-double-meetha.jpg'
    }
  ]
};

const TESTIMONIALS = [
  {
    text: 'The moment we broke the atta seal on the Hyderabadi Mutton Handi, the aroma of Kashmiri saffron, rose water, and roasted shahi jeera filled our entire home. Truly the most authentic Muslim dum biryani in town!',
    author: 'Tariq Ahmed',
    occasion: 'Friday Jumma Family Feast'
  },
  {
    text: 'We ordered 6 handis and Shahi Tukda for our Eid Dawat. Every guest asked where the biryani came from—the meat fell right off the bone and the rice was long, fluffy, and full of barakah.',
    author: 'Ayesha Siddiqui',
    occasion: 'Eid-ul-Fitr Dawat Host'
  },
  {
    text: 'From the complimentary Burhani Raita to the smoky Galouti Kebabs, Behlam brings old-city Muslim kitchen soul into every single bite. Our go-to for every Ramadan Iftar.',
    author: 'Bilal Qureshi',
    occasion: 'Ramadan Iftar Gathering'
  }
];

let activeCategory = 'biryani';
const cart = new Map();

const dishGrid = document.getElementById('dishGrid');
const menuTabs = document.querySelectorAll('.menu-tab');
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteBox = document.getElementById('quoteBox');
const avatarBtns = document.querySelectorAll('.avatar-btn');
const cartBadge = document.getElementById('cartBadge');
const drawerBody = document.getElementById('drawerBody');
const drawerTotal = document.getElementById('drawerTotal');
const orderDrawer = document.getElementById('orderDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const toastEl = document.getElementById('toast');

function renderDishes(category) {
  const items = MENU_DATA[category] || MENU_DATA.biryani;
  dishGrid.innerHTML = items
    .map(
      (item, idx) => `
      <article class="dish-card" style="animation-delay: ${idx * 80}ms">
        <div class="dish-plate-wrap">
          <img src="${item.img}" alt="${item.name}" class="dish-plate-img" loading="lazy" />
          <span class="dish-badge">${item.badge}</span>
        </div>
        <h3 class="dish-title">${item.name}</h3>
        <p class="dish-desc">${item.desc}</p>
        <div class="dish-footer">
          <span class="dish-price">&#8377;${item.price}</span>
          <button type="button" class="btn-add-dish" data-add-id="${item.id}" data-category="${category}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span>Add to Basket</span>
          </button>
        </div>
      </article>
    `
    )
    .join('');
}

function setActiveTab(category) {
  activeCategory = category;
  menuTabs.forEach((tab) => {
    const isActive = tab.dataset.category === category;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
  renderDishes(category);
}

menuTabs.forEach((tab) => {
  tab.addEventListener('click', () => setActiveTab(tab.dataset.category));
});

// Jump links from nav/footer directly switch category tab
document.querySelectorAll('[data-tab-jump]').forEach((link) => {
  link.addEventListener('click', () => {
    setActiveTab(link.dataset.tabJump);
    document.getElementById('mobileNav').classList.remove('open');
  });
});

// Testimonials carousel switcher
let activeTestimonialIdx = 0;
const REVIEW_COLORS = ['#1c4e3d', '#e85d22', '#7a4b2a'];

function getInitials(name) {
  return String(name || 'BG')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

function showTestimonial(idx) {
  const count = TESTIMONIALS.length;
  if (!count) return;
  activeTestimonialIdx = ((idx % count) + count) % count;
  const data = TESTIMONIALS[activeTestimonialIdx];

  avatarBtns.forEach((b, i) => b.classList.toggle('active', i === activeTestimonialIdx));

  quoteBox.classList.add('is-switching');
  setTimeout(() => {
    quoteText.textContent = `\u201C${data.text}\u201D`;
    const color = REVIEW_COLORS[activeTestimonialIdx % REVIEW_COLORS.length];
    quoteAuthor.innerHTML = `
      <span class="review-avatar-badge" style="--av-bg: ${color};">${getInitials(data.author)}</span>
      <div>
        <strong>${data.author}</strong>
        <span>${data.occasion}</span>
      </div>
    `;
    quoteBox.classList.remove('is-switching');
  }, 200);
}

avatarBtns.forEach((btn) => {
  btn.addEventListener('click', () => showTestimonial(Number(btn.dataset.index)));
});

document.getElementById('prevReviewBtn')?.addEventListener('click', () => {
  showTestimonial(activeTestimonialIdx - 1);
});

document.getElementById('nextReviewBtn')?.addEventListener('click', () => {
  showTestimonial(activeTestimonialIdx + 1);
});

let reviewAutoTimer = setInterval(() => showTestimonial(activeTestimonialIdx + 1), 6500);
quoteBox?.addEventListener('mouseenter', () => clearInterval(reviewAutoTimer));
quoteBox?.addEventListener('mouseleave', () => {
  reviewAutoTimer = setInterval(() => showTestimonial(activeTestimonialIdx + 1), 6500);
});

// Cart & Drawer Logic
function findDishById(id) {
  for (const list of Object.values(MENU_DATA)) {
    const found = list.find((d) => d.id === id);
    if (found) return found;
  }
  return null;
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function updateCartUI() {
  let count = 0;
  let total = 0;
  cart.forEach((entry) => {
    count += entry.qty;
    total += entry.qty * entry.dish.price;
  });

  cartBadge.textContent = String(count);
  cartBadge.classList.remove('bump');
  void cartBadge.offsetWidth;
  if (count > 0) cartBadge.classList.add('bump');
  drawerTotal.innerHTML = `&#8377;${total}`;

  if (cart.size === 0) {
    drawerBody.innerHTML = `
      <div class="empty-bag">
        <p>Your Dastarkhwan bag is empty.</p>
        <p style="font-size: 0.85rem;">Add a steaming copper handi of Dum Biryani or Mughlai Kebabs to begin.</p>
      </div>
    `;
    return;
  }

  drawerBody.innerHTML = Array.from(cart.values())
    .map(
      ({ dish, qty }) => `
      <div class="cart-item">
        <img src="${dish.img}" alt="${dish.name}" />
        <div class="cart-item-info">
          <h4>${dish.name}</h4>
          <span>&#8377;${dish.price} each</span>
        </div>
        <div class="qty-controls">
          <button type="button" data-qty-action="dec" data-id="${dish.id}" aria-label="Decrease quantity">&minus;</button>
          <span>${qty}</span>
          <button type="button" data-qty-action="inc" data-id="${dish.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `
    )
    .join('');
}

function addToCart(id) {
  const dish = findDishById(id);
  if (!dish) return;
  const existing = cart.get(id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.set(id, { dish, qty: 1 });
  }
  updateCartUI();
  showToast(`Added ${dish.name} to your Dastarkhwan`);
}

function openDrawer() {
  orderDrawer.classList.add('open');
  drawerBackdrop.classList.add('open');
  orderDrawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  orderDrawer.classList.remove('open');
  drawerBackdrop.classList.remove('open');
  orderDrawer.setAttribute('aria-hidden', 'true');
}

dishGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add-id]');
  if (!btn) return;
  addToCart(btn.dataset.addId);
});

drawerBody.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-qty-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const entry = cart.get(id);
  if (!entry) return;
  if (btn.dataset.qtyAction === 'inc') {
    entry.qty += 1;
  } else {
    entry.qty -= 1;
    if (entry.qty <= 0) cart.delete(id);
  }
  updateCartUI();
});

document.getElementById('openOrderBtn').addEventListener('click', openDrawer);
document.getElementById('mobileOrderBtn').addEventListener('click', () => {
  document.getElementById('mobileNav').classList.remove('open');
  openDrawer();
});
document.getElementById('heroQuickOrder').addEventListener('click', () => {
  addToCart('mutton-dum');
  openDrawer();
});
document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', closeDrawer);

const checkoutForm = document.getElementById('checkoutForm');
const checkoutBtn = document.getElementById('checkoutBtn');
const authGateBox = document.getElementById('authGateBox');
const openAuthBtn = document.getElementById('openAuthBtn');
const authModal = document.getElementById('authModal');
const authBackdrop = document.getElementById('authBackdrop');
const authForm = document.getElementById('authForm');
const authError = document.getElementById('authError');
const authNameWrap = document.getElementById('authNameWrap');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authModalTitle = document.getElementById('authModalTitle');

let authMode = 'login';

function updateAuthUI() {
  const user = window.BehlamAPI && window.BehlamAPI.getUser();
  const isLoggedIn = Boolean(user && window.BehlamAPI.getToken());

  if (isLoggedIn) {
    const firstName = String(user.name || 'Guest').split(' ')[0];
    openAuthBtn.textContent = `${firstName} (Sign Out)`;
    openAuthBtn.classList.add('signed-in');
    authGateBox.style.display = 'none';
    checkoutForm.style.display = 'flex';
    const nameInput = document.getElementById('customerName');
    if (nameInput && !nameInput.value) nameInput.value = user.name || '';
  } else {
    openAuthBtn.textContent = 'Sign In';
    openAuthBtn.classList.remove('signed-in');
    authGateBox.style.display = 'block';
    checkoutForm.style.display = 'none';
  }
}

let googleBtnRendered = false;

function openAuthModal() {
  authError.textContent = '';
  authModal.classList.add('open');
  authBackdrop.classList.add('open');
  authModal.setAttribute('aria-hidden', 'false');
  if (!googleBtnRendered) {
    initGoogleSignIn();
  }
}

function closeAuthModal() {
  authModal.classList.remove('open');
  authBackdrop.classList.remove('open');
  authModal.setAttribute('aria-hidden', 'true');
}

function setAuthMode(mode) {
  authMode = mode;
  authError.textContent = '';
  document.getElementById('tabLoginBtn').classList.toggle('active', mode === 'login');
  document.getElementById('tabRegisterBtn').classList.toggle('active', mode === 'register');
  authNameWrap.style.display = mode === 'register' ? 'block' : 'none';
  authModalTitle.textContent = mode === 'register' ? 'Create Dastarkhwan Account' : 'Sign in to order';
  authSubmitBtn.textContent = mode === 'register' ? 'Create Account' : 'Sign In';
}

openAuthBtn.addEventListener('click', () => {
  const isLoggedIn = Boolean(window.BehlamAPI && window.BehlamAPI.getToken());
  if (isLoggedIn) {
    window.BehlamAPI.clearSession();
    updateAuthUI();
    showToast('Signed out from Behlam.');
  } else {
    openAuthModal();
  }
});

document.getElementById('drawerSignInBtn').addEventListener('click', openAuthModal);
document.getElementById('closeAuthBtn').addEventListener('click', closeAuthModal);
authBackdrop.addEventListener('click', closeAuthModal);
document.getElementById('tabLoginBtn').addEventListener('click', () => setAuthMode('login'));
document.getElementById('tabRegisterBtn').addEventListener('click', () => setAuthMode('register'));

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.textContent = '';

  const name = document.getElementById('authName').value.trim();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;

  if (authMode === 'register' && name.length < 2) {
    authError.textContent = 'Please enter your full name (at least 2 characters).';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    authError.textContent = 'Please enter a valid email address.';
    return;
  }
  if (password.length < 6) {
    authError.textContent = 'Password must be at least 6 characters.';
    return;
  }

  authSubmitBtn.disabled = true;
  authSubmitBtn.textContent = authMode === 'register' ? 'Creating Account...' : 'Signing In...';

  try {
    if (authMode === 'register') {
      await window.BehlamAPI.register(name, email, password);
      showToast(`Assalamu Alaikum ${name}! Account created.`);
    } else {
      const res = await window.BehlamAPI.login(email, password);
      showToast(`Welcome back, ${res.user.name}!`);
    }
    authForm.reset();
    closeAuthModal();
    updateAuthUI();
  } catch (err) {
    authError.textContent = err.message || 'Authentication failed.';
  } finally {
    authSubmitBtn.disabled = false;
    setAuthMode(authMode);
  }
});

// Google Login (waits for async gsi/client script + renders official Google button)
function waitForGoogleGsi(timeoutMs = 6000) {
  return new Promise((resolve) => {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      return resolve(true);
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        clearInterval(timer);
        resolve(true);
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(timer);
        resolve(false);
      }
    }, 150);
  });
}

async function initGoogleSignIn() {
  if (!window.BehlamAPI) return;
  try {
    const [cfg, gsiReady] = await Promise.all([
      window.BehlamAPI.fetchAuthConfig(),
      waitForGoogleGsi()
    ]);

    if (cfg && cfg.googleClientId && gsiReady) {
      window.google.accounts.id.initialize({
        client_id: cfg.googleClientId,
        callback: async (response) => {
          try {
            const res = await window.BehlamAPI.googleLogin({ credential: response.credential });
            closeAuthModal();
            updateAuthUI();
            showToast(`Signed in with Google as ${res.user.name}`);
          } catch (err) {
            authError.textContent = err.message || 'Google sign-in failed.';
          }
        }
      });

      const wrap = document.getElementById('googleBtnWrap');
      if (wrap) {
        wrap.innerHTML = '';
        window.google.accounts.id.renderButton(wrap, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          width: Math.min(360, wrap.clientWidth || 350)
        });
        googleBtnRendered = true;
      }
    }
  } catch {
    // fallback button remains visible when GOOGLE_CLIENT_ID is not set
  }
}

document.getElementById('googleFallbackBtn')?.addEventListener('click', async () => {
  const email = window.prompt('Enter your Google email to continue:');
  if (!email) return;
  const name = window.prompt('Enter your display name:', email.split('@')[0]) || email.split('@')[0];
  try {
    const res = await window.BehlamAPI.googleLogin({ email: email.trim(), name: name.trim() });
    closeAuthModal();
    updateAuthUI();
    showToast(`Signed in with Google as ${res.user.name}`);
  } catch (err) {
    authError.textContent = err.message;
  }
});

checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!window.BehlamAPI || !window.BehlamAPI.getToken()) {
    showToast('Please sign in to place your order.');
    openAuthModal();
    return;
  }
  if (cart.size === 0) {
    showToast('Please add a biryani or kebab first!');
    return;
  }

  const customerName = document.getElementById('customerName').value.trim();
  const customerPhone = document.getElementById('customerPhone').value.trim();
  const orderType = document.getElementById('orderType').value;
  const deliveryAddress = document.getElementById('deliveryAddress').value.trim();
  const notes = document.getElementById('orderNotes').value.trim();

  if (customerName.length < 2) {
    showToast('Please enter your name.');
    return;
  }
  if (customerPhone.length < 7) {
    showToast('Please enter a valid phone / WhatsApp number.');
    return;
  }
  if (orderType === 'delivery' && !deliveryAddress) {
    showToast('Please enter your delivery address.');
    document.getElementById('deliveryAddress').focus();
    return;
  }

  let total = 0;
  const items = Array.from(cart.values()).map(({ dish, qty }) => {
    total += dish.price * qty;
    return { id: dish.id, name: dish.name, price: dish.price, qty };
  });

  const payload = {
    customerName,
    customerPhone,
    orderType,
    deliveryAddress: orderType === 'delivery' ? deliveryAddress : 'Self Pickup',
    notes,
    items,
    total
  };

  checkoutBtn.disabled = true;
  checkoutBtn.textContent = 'Sealing Handi...';

  try {
    const res = await window.BehlamAPI.submitOrder(payload);
    const orderId = res && res.orderId ? ` (#${res.orderId})` : '';
    cart.clear();
    updateCartUI();
    checkoutForm.reset();
    closeDrawer();
    showToast(`Bismillah! Order${orderId} is being sealed.`);
  } catch (err) {
    if (err.status === 401) {
      window.BehlamAPI.clearSession();
      updateAuthUI();
      openAuthModal();
      showToast('Session expired. Please sign in to place your order.');
    } else {
      showToast(err.message || 'Could not place order. Please try again.');
    }
  } finally {
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Confirm Halal Order';
  }
});

// Mobile menu toggle
document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  document.getElementById('mobileNav').classList.toggle('open');
});

// Subscribe form
document.getElementById('subscribeForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailInput = document.getElementById('subscribeEmail');
  const feedback = document.getElementById('subscribeFeedback');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();
  if (!email) return;

  submitBtn.disabled = true;
  try {
    if (window.BehlamAPI) {
      const res = await window.BehlamAPI.subscribeNewsletter(email);
      feedback.textContent =
        (res && res.message) ||
        `JazakAllah Khair! ${email} is now on our Friday Jumma & Eid Feast list.`;
    } else {
      feedback.textContent = `JazakAllah Khair! ${email} is now on our Friday Jumma & Eid Feast list.`;
    }
    emailInput.value = '';
  } catch (err) {
    console.warn('Newsletter API unavailable, using local confirmation:', err.message);
    feedback.textContent = `JazakAllah Khair! ${email} is now on our Friday Jumma & Eid Feast list.`;
    emailInput.value = '';
  } finally {
    submitBtn.disabled = false;
  }
});

// Scroll Effects: Header glass + Swipe Dots + Reveal + Parallax Props
const header = document.querySelector('.site-header');
const swipeDots = document.querySelectorAll('.swipe-dot');
const sections = document.querySelectorAll('.swipe-section');
const parallaxProps = document.querySelectorAll('.parallax-prop');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll('.reveal-up, .reveal-scale').forEach((el) => revealObserver.observe(el));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        swipeDots.forEach((dot) => {
          dot.classList.toggle('active', dot.dataset.section === id);
        });
      }
    });
  },
  { threshold: 0.45 }
);

sections.forEach((sec) => sectionObserver.observe(sec));

window.addEventListener(
  'scroll',
  () => {
    const scrollY = window.scrollY;
    header.classList.toggle('scrolled', scrollY > 30);

    parallaxProps.forEach((prop) => {
      const speed = Number(prop.dataset.speed || 0.1);
      const offset = scrollY * speed * 0.35;
      prop.style.translate = `0 ${offset.toFixed(1)}px`;
    });
  },
  { passive: true }
);

// Hydrate live data from backend if available, otherwise keep built-in defaults
async function hydrateFromBackend() {
  if (!window.BehlamAPI) return;
  try {
    const [remoteMenu, remoteTestimonials] = await Promise.allSettled([
      window.BehlamAPI.fetchMenu(),
      window.BehlamAPI.fetchTestimonials()
    ]);

    if (
      remoteMenu.status === 'fulfilled' &&
      remoteMenu.value &&
      remoteMenu.value.biryani
    ) {
      Object.assign(MENU_DATA, remoteMenu.value);
      setActiveTab(activeCategory);
    }

    if (
      remoteTestimonials.status === 'fulfilled' &&
      Array.isArray(remoteTestimonials.value) &&
      remoteTestimonials.value.length > 0
    ) {
      TESTIMONIALS.splice(0, TESTIMONIALS.length, ...remoteTestimonials.value);
      showTestimonial(0);
    }
  } catch (err) {
    console.warn('Backend hydration skipped (using local data):', err.message);
  }
}

// Initialize
setActiveTab('biryani');
updateCartUI();
updateAuthUI();
hydrateFromBackend();
initGoogleSignIn();
