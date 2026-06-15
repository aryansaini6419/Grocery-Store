/* ============================================
   FreshCart — Main Application Logic
   Cart, Products, Filters, Navigation, Search
   ============================================ */

(() => {
    'use strict';

    // ============ STATE ============
    const state = {
        cart: [],
        currentFilter: 'all',
        productsShown: 8,
        productsPerLoad: 4,
        searchQuery: '',
        wishlist: new Set(),
    };

    // ============ DOM CACHE ============
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    const dom = {
        // Navbar
        navbar: $('#navbar'),
        navLinks: $$('.nav-link'),
        searchToggle: $('#searchToggle'),
        searchBar: $('#searchBar'),
        searchInput: $('#searchInput'),
        searchClose: $('#searchClose'),

        // Mobile menu
        mobileToggle: $('#mobileToggle'),
        mobileMenu: $('#mobileMenu'),
        mobileOverlay: $('#mobileOverlay'),
        mobileClose: $('#mobileClose'),
        mobileLinks: $$('.mobile-link'),
        hamburger: $('.hamburger'),

        // Cart
        cartToggle: $('#cartToggle'),
        cartBadge: $('#cartBadge'),
        cartDrawer: $('#cartDrawer'),
        cartOverlay: $('#cartOverlay'),
        cartClose: $('#cartClose'),
        cartBody: $('#cartBody'),
        cartItems: $('#cartItems'),
        cartEmpty: $('#cartEmpty'),
        cartFooter: $('#cartFooter'),
        cartSubtotal: $('#cartSubtotal'),
        cartDelivery: $('#cartDelivery'),
        cartTotal: $('#cartTotal'),
        cartShopNow: $('#cartShopNow'),
        checkoutBtn: $('#checkoutBtn'),

        // Grids
        categoriesGrid: $('#categoriesGrid'),
        productsGrid: $('#productsGrid'),
        filtersContainer: $('#filters'),
        loadMoreBtn: $('#loadMoreBtn'),

        // Other
        toastContainer: $('#toastContainer'),
        backToTop: $('#backToTop'),
        newsletterForm: $('#newsletterForm'),
    };

    // ============ UTILITIES ============
    function formatPrice(price) {
        return '$' + price.toFixed(2);
    }

    function showToast(message, icon = 'fa-check') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <div class="toast-icon"><i class="fas ${icon}"></i></div>
            <span>${message}</span>
        `;
        dom.toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ============ RENDER CATEGORIES ============
    function renderCategories() {
        dom.categoriesGrid.innerHTML = CATEGORIES.map(cat => `
            <div class="category-card" data-category="${cat.id}">
                <div class="category-icon" style="background: ${cat.bg};">
                    <span>${cat.icon}</span>
                </div>
                <h4>${cat.name}</h4>
                <span>${cat.count} items</span>
            </div>
        `).join('');

        // Click handler
        $$('.category-card', dom.categoriesGrid).forEach(card => {
            card.addEventListener('click', () => {
                const categoryId = card.dataset.category;
                setFilter(categoryId);
                // Scroll to products
                document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    // ============ RENDER PRODUCTS ============
    function getFilteredProducts() {
        let products = [...PRODUCTS];

        // Category filter
        if (state.currentFilter !== 'all') {
            products = products.filter(p => p.category === state.currentFilter);
        }

        // Search filter
        if (state.searchQuery) {
            const q = state.searchQuery.toLowerCase();
            products = products.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
            );
        }

        return products;
    }

    function renderProducts() {
        const filtered = getFilteredProducts();
        const toShow = filtered.slice(0, state.productsShown);

        if (toShow.length === 0) {
            dom.productsGrid.innerHTML = `
                <div class="no-results">
                    <div class="no-results-icon"><i class="fas fa-search"></i></div>
                    <h4>No products found</h4>
                    <p>Try changing your search or filter criteria</p>
                </div>
            `;
            dom.loadMoreBtn.style.display = 'none';
            return;
        }

        dom.productsGrid.innerHTML = toShow.map(product => createProductCard(product)).join('');

        // Show/hide load more
        dom.loadMoreBtn.style.display = state.productsShown >= filtered.length ? 'none' : '';

        // Attach events
        attachProductEvents();

        // Trigger GSAP animations if available
        if (window.animateProducts) {
            window.animateProducts();
        }
    }

    function createProductCard(product) {
        const inCart = state.cart.find(item => item.id === product.id);
        const isWished = state.wishlist.has(product.id);
        const stars = Math.floor(product.rating);
        const halfStar = product.rating % 1 >= 0.5;

        let badgeHTML = '';
        if (product.badge === 'sale') {
            badgeHTML = '<span class="product-badge badge-sale">Sale</span>';
        } else if (product.badge === 'new') {
            badgeHTML = '<span class="product-badge badge-new">New</span>';
        }
        if (product.organic) {
            badgeHTML += '<span class="product-badge badge-organic">Organic</span>';
        }

        let starsHTML = '';
        for (let i = 0; i < stars; i++) {
            starsHTML += '<i class="fas fa-star"></i>';
        }
        if (halfStar) {
            starsHTML += '<i class="fas fa-star-half-alt"></i>';
        }

        return `
            <div class="product-card" data-id="${product.id}" data-category="${product.category}">
                <div class="product-image-wrap">
                    <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="product-badges">${badgeHTML}</div>
                    <button class="product-wishlist ${isWished ? 'active' : ''}" data-id="${product.id}" aria-label="Add to wishlist">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
                <div class="product-info">
                    <div class="product-category-label">${product.category}</div>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-weight">${product.weight}</p>
                    <div class="product-rating">
                        ${starsHTML}
                        <span>(${product.reviews})</span>
                    </div>
                    <div class="product-footer">
                        <div class="product-price">
                            <span class="price-current">${formatPrice(product.price)}</span>
                            ${product.oldPrice ? `<span class="price-old">${formatPrice(product.oldPrice)}</span>` : ''}
                        </div>
                        <button class="add-to-cart-btn ${inCart ? 'added' : ''}" data-id="${product.id}" aria-label="Add to cart">
                            <i class="fas ${inCart ? 'fa-check' : 'fa-plus'}"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function attachProductEvents() {
        // Add to cart
        $$('.add-to-cart-btn', dom.productsGrid).forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                addToCart(id);
            });
        });

        // Wishlist
        $$('.product-wishlist', dom.productsGrid).forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                toggleWishlist(id, btn);
            });
        });
    }

    // ============ FILTERS ============
    function setFilter(filter) {
        state.currentFilter = filter;
        state.productsShown = 8;

        // Update filter buttons
        $$('.filter-btn', dom.filtersContainer).forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        // Update category cards
        $$('.category-card', dom.categoriesGrid).forEach(card => {
            card.classList.toggle('active', card.dataset.category === filter);
        });

        renderProducts();
    }

    function initFilters() {
        $$('.filter-btn', dom.filtersContainer).forEach(btn => {
            btn.addEventListener('click', () => {
                setFilter(btn.dataset.filter);
            });
        });
    }

    // ============ LOAD MORE ============
    function initLoadMore() {
        dom.loadMoreBtn.addEventListener('click', () => {
            state.productsShown += state.productsPerLoad;
            renderProducts();
        });
    }

    // ============ CART ============
    function addToCart(productId) {
        const product = PRODUCTS.find(p => p.id === productId);
        if (!product) return;

        const existing = state.cart.find(item => item.id === productId);
        if (existing) {
            existing.qty += 1;
        } else {
            state.cart.push({ ...product, qty: 1 });
        }

        updateCart();
        showToast(`${product.name} added to cart`, 'fa-shopping-bag');

        // Animate badge
        dom.cartBadge.classList.add('bump');
        setTimeout(() => dom.cartBadge.classList.remove('bump'), 400);

        // Update product card button
        const btn = $(`.add-to-cart-btn[data-id="${productId}"]`);
        if (btn) {
            btn.classList.add('added');
            btn.innerHTML = '<i class="fas fa-check"></i>';

            // GSAP micro-animation
            if (typeof gsap !== 'undefined') {
                gsap.fromTo(btn, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
            }
        }
    }

    function removeFromCart(productId) {
        state.cart = state.cart.filter(item => item.id !== productId);
        updateCart();
        renderProducts();
    }

    function updateQty(productId, delta) {
        const item = state.cart.find(i => i.id === productId);
        if (!item) return;

        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(productId);
            return;
        }

        updateCart();
    }

    function updateCart() {
        const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const delivery = subtotal >= 50 || subtotal === 0 ? 0 : 4.99;
        const total = subtotal + delivery;

        // Badge
        dom.cartBadge.textContent = totalItems;

        // Toggle empty state
        if (state.cart.length === 0) {
            dom.cartEmpty.style.display = '';
            dom.cartItems.style.display = 'none';
            dom.cartFooter.style.display = 'none';
        } else {
            dom.cartEmpty.style.display = 'none';
            dom.cartItems.style.display = '';
            dom.cartFooter.style.display = '';
        }

        // Render items
        dom.cartItems.innerHTML = state.cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <img class="cart-item-image" src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn qty-minus" data-id="${item.id}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="cart-item-qty">${item.qty}</span>
                        <button class="qty-btn qty-plus" data-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <button class="cart-item-remove" data-id="${item.id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');

        // Summary
        dom.cartSubtotal.textContent = formatPrice(subtotal);
        dom.cartDelivery.textContent = delivery === 0 ? 'FREE' : formatPrice(delivery);
        dom.cartTotal.textContent = formatPrice(total);

        // Attach cart item events
        attachCartEvents();

        // Animate new items with GSAP
        if (typeof gsap !== 'undefined') {
            gsap.from('.cart-item', {
                x: 30,
                opacity: 0,
                duration: 0.3,
                stagger: 0.05,
                ease: 'power2.out',
            });
        }
    }

    function attachCartEvents() {
        $$('.qty-minus', dom.cartItems).forEach(btn => {
            btn.addEventListener('click', () => updateQty(parseInt(btn.dataset.id), -1));
        });

        $$('.qty-plus', dom.cartItems).forEach(btn => {
            btn.addEventListener('click', () => updateQty(parseInt(btn.dataset.id), 1));
        });

        $$('.cart-item-remove', dom.cartItems).forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const itemEl = btn.closest('.cart-item');

                if (typeof gsap !== 'undefined') {
                    gsap.to(itemEl, {
                        x: 100,
                        opacity: 0,
                        height: 0,
                        padding: 0,
                        duration: 0.3,
                        ease: 'power2.in',
                        onComplete: () => removeFromCart(id),
                    });
                } else {
                    removeFromCart(id);
                }
            });
        });
    }

    // Cart drawer toggle
    function openCart() {
        dom.cartDrawer.classList.add('active');
        dom.cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        dom.cartDrawer.classList.remove('active');
        dom.cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function initCart() {
        dom.cartToggle.addEventListener('click', openCart);
        dom.cartClose.addEventListener('click', closeCart);
        dom.cartOverlay.addEventListener('click', closeCart);
        dom.cartShopNow.addEventListener('click', () => {
            closeCart();
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });

        // Checkout
        dom.checkoutBtn.addEventListener('click', () => {
            closeCart();
            showCheckoutModal();
        });
    }

    // ============ CHECKOUT MODAL ============
    function showCheckoutModal() {
        const modal = document.createElement('div');
        modal.className = 'checkout-modal';
        modal.innerHTML = `
            <div class="checkout-modal-overlay"></div>
            <div class="checkout-modal-content">
                <div class="checkout-success-icon">
                    <i class="fas fa-check"></i>
                </div>
                <h3>Order Placed! 🎉</h3>
                <p>Thank you for your order. Your fresh groceries will be delivered within 2 hours.</p>
                <button class="btn btn-primary btn-lg" id="checkoutDone">Continue Shopping</button>
            </div>
        `;
        document.body.appendChild(modal);

        requestAnimationFrame(() => modal.classList.add('active'));

        const closeModal = () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 400);
            state.cart = [];
            updateCart();
            renderProducts();
        };

        $('#checkoutDone', modal).addEventListener('click', closeModal);
        $('.checkout-modal-overlay', modal).addEventListener('click', closeModal);
    }

    // ============ WISHLIST ============
    function toggleWishlist(productId, btn) {
        if (state.wishlist.has(productId)) {
            state.wishlist.delete(productId);
            btn.classList.remove('active');
            showToast('Removed from wishlist', 'fa-heart-broken');
        } else {
            state.wishlist.add(productId);
            btn.classList.add('active');
            showToast('Added to wishlist', 'fa-heart');

            if (typeof gsap !== 'undefined') {
                gsap.fromTo(btn, { scale: 0.5 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
            }
        }
    }

    // ============ NAVBAR ============
    function initNavbar() {
        // Scroll effect
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;

            // Background change
            dom.navbar.classList.toggle('scrolled', scrollY > 50);

            // Back to top
            dom.backToTop.classList.toggle('visible', scrollY > 500);

            // Active nav link
            updateActiveNavLink();

            lastScroll = scrollY;
        }, { passive: true });

        // Nav link clicks
        dom.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                dom.navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    function updateActiveNavLink() {
        const sections = ['home', 'categories', 'products', 'offers', 'contact'];
        const scrollY = window.scrollY + 100;

        for (let i = sections.length - 1; i >= 0; i--) {
            const section = document.getElementById(sections[i]);
            if (section && scrollY >= section.offsetTop) {
                dom.navLinks.forEach(l => l.classList.remove('active'));
                const activeLink = $(`.nav-link[data-section="${sections[i]}"]`);
                if (activeLink) activeLink.classList.add('active');
                break;
            }
        }
    }

    // ============ SEARCH ============
    function initSearch() {
        dom.searchToggle.addEventListener('click', () => {
            dom.searchBar.classList.add('active');
            setTimeout(() => dom.searchInput.focus(), 300);
        });

        dom.searchClose.addEventListener('click', () => {
            dom.searchBar.classList.remove('active');
            dom.searchInput.value = '';
            state.searchQuery = '';
            renderProducts();
        });

        let debounceTimer;
        dom.searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                state.searchQuery = e.target.value.trim();
                state.productsShown = 24; // Show all when searching
                renderProducts();

                if (state.searchQuery) {
                    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
                }
            }, 300);
        });
    }

    // ============ MOBILE MENU ============
    function initMobileMenu() {
        const open = () => {
            dom.mobileMenu.classList.add('active');
            dom.hamburger.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        const close = () => {
            dom.mobileMenu.classList.remove('active');
            dom.hamburger.classList.remove('active');
            document.body.style.overflow = '';
        };

        dom.mobileToggle.addEventListener('click', () => {
            if (dom.mobileMenu.classList.contains('active')) {
                close();
            } else {
                open();
            }
        });

        dom.mobileClose.addEventListener('click', close);
        dom.mobileOverlay.addEventListener('click', close);

        dom.mobileLinks.forEach(link => {
            link.addEventListener('click', close);
        });
    }

    // ============ BACK TO TOP ============
    function initBackToTop() {
        dom.backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ============ NEWSLETTER ============
    function initNewsletter() {
        dom.newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = $('input[type="email"]', dom.newsletterForm);
            if (email.value) {
                showToast('Subscribed successfully! 🎉', 'fa-envelope');
                email.value = '';
            }
        });
    }

    // ============ LOADER ============
    function initLoader() {
        const loader = $('#loader');
        const fill = $('.loader-bar-fill');

        // Animate fill bar
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 25 + 10;
            if (progress > 100) progress = 100;
            fill.style.width = progress + '%';

            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    if (typeof gsap !== 'undefined') {
                        gsap.to(loader, {
                            opacity: 0,
                            duration: 0.5,
                            ease: 'power2.inOut',
                            onComplete: () => {
                                loader.style.display = 'none';
                                // Trigger entrance animations
                                if (window.initAnimations) {
                                    window.initAnimations();
                                }
                            }
                        });
                    } else {
                        loader.style.display = 'none';
                    }
                }, 300);
            }
        }, 150);
    }

    // ============ KEYBOARD NAVIGATION ============
    function initKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeCart();
                dom.searchBar.classList.remove('active');
                dom.mobileMenu.classList.remove('active');
                dom.hamburger.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // ============ INIT ============
    function init() {
        renderCategories();
        renderProducts();
        initFilters();
        initLoadMore();
        initCart();
        initNavbar();
        initSearch();
        initMobileMenu();
        initBackToTop();
        initNewsletter();
        initKeyboard();
        initLoader();
    }

    // Start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();