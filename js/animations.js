/* ============================================
   FreshCart — GSAP Animations
   Entrance effects, scroll triggers, 
   micro-interactions, page transitions
   ============================================ */

(() => {
    'use strict';

    // Wait for GSAP to load
    function waitForGSAP(callback) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            callback();
        } else {
            setTimeout(() => waitForGSAP(callback), 50);
        }
    }

    // ============ MAIN ANIMATION INIT ============
    window.initAnimations = function () {
        waitForGSAP(() => {
            gsap.registerPlugin(ScrollTrigger);
            
            animateHero();
            animateMarquee();
            animateCategories();
            animateProducts();
            animateOffers();
            animateFeatures();
            animateNewsletter();
            animateFooter();
            setupHoverEffects();
            setupButtonEffects();
        });
    };

    // ============ HERO ANIMATIONS ============
    function animateHero() {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        // Background shapes
        tl.fromTo('.shape-1', 
            { scale: 0, opacity: 0 }, 
            { scale: 1, opacity: 0.15, duration: 1.2 }, 0
        );
        tl.fromTo('.shape-2', 
            { scale: 0, opacity: 0 }, 
            { scale: 1, opacity: 0.15, duration: 1.2 }, 0.2
        );
        tl.fromTo('.shape-3', 
            { scale: 0, opacity: 0 }, 
            { scale: 1, opacity: 0.15, duration: 1 }, 0.3
        );

        // Hero content
        tl.fromTo('.hero-badge',
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 }, 0.2
        );

        tl.fromTo('.hero-title',
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 1 }, 0.35
        );

        tl.fromTo('.hero-subtitle',
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 }, 0.55
        );

        tl.fromTo('.hero-actions',
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 }, 0.65
        );

        tl.fromTo('.hero-stats',
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 }, 0.75
        );

        // Hero visual
        tl.fromTo('.hero-image-wrapper',
            { x: 80, opacity: 0, rotation: 3 },
            { x: 0, opacity: 1, rotation: 0, duration: 1.2, ease: 'power2.out' }, 0.3
        );

        // Floating cards
        tl.fromTo('.card-1',
            { x: -40, y: 20, opacity: 0, scale: 0.8 },
            { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, 0.9
        );

        tl.fromTo('.card-2',
            { x: 40, y: 20, opacity: 0, scale: 0.8 },
            { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, 1.0
        );

        tl.fromTo('.card-3',
            { y: 30, opacity: 0, scale: 0.8 },
            { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, 1.1
        );

        // Continuous floating animation for cards
        gsap.to('.card-1', {
            y: -8,
            duration: 2.5,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            delay: 2
        });

        gsap.to('.card-2', {
            y: 8,
            duration: 3,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            delay: 2.3
        });

        gsap.to('.card-3', {
            y: -6,
            duration: 2.8,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            delay: 2.5
        });

        // Parallax shapes on scroll
        gsap.to('.shape-1', {
            y: -80,
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            }
        });

        gsap.to('.shape-2', {
            y: 60,
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            }
        });
    }

    // ============ MARQUEE ============
    function animateMarquee() {
        gsap.fromTo('.marquee-section', 
            { opacity: 0 },
            {
                opacity: 1,
                duration: 1,
                scrollTrigger: {
                    trigger: '.marquee-section',
                    start: 'top 90%',
                }
            }
        );
    }

    // ============ CATEGORIES ANIMATIONS ============
    function animateCategories() {
        // Section header
        gsap.fromTo('.categories-section .section-header', 
            { y: 40, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.categories-section',
                    start: 'top 80%',
                }
            }
        );

        // Category cards staggered
        const catCards = document.querySelectorAll('.category-card');
        catCards.forEach((card, i) => {
            gsap.fromTo(card,
                { y: 40, opacity: 0, scale: 0.9 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 0.6,
                    delay: i * 0.08,
                    ease: 'back.out(1.5)',
                    scrollTrigger: {
                        trigger: '.categories-grid',
                        start: 'top 85%',
                    },
                    onComplete: () => card.classList.add('visible'),
                }
            );
        });
    }

    // ============ PRODUCTS ANIMATIONS ============
    window.animateProducts = function () {
        if (typeof gsap === 'undefined') return;

        const cards = document.querySelectorAll('.product-card:not(.visible)');
        cards.forEach((card, i) => {
            gsap.fromTo(card,
                { y: 30, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.5,
                    delay: i * 0.06,
                    ease: 'power2.out',
                    onComplete: () => card.classList.add('visible'),
                }
            );
        });
    };

    function animateProducts() {
        // Section header
        gsap.fromTo('.products-section .section-header',
            { y: 40, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.products-section',
                    start: 'top 80%',
                }
            }
        );

        // Filters
        gsap.fromTo('.filters',
            { y: 20, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.6,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.products-section',
                    start: 'top 75%',
                }
            }
        );

        // Product cards
        ScrollTrigger.create({
            trigger: '.products-grid',
            start: 'top 85%',
            onEnter: () => window.animateProducts(),
            once: true,
        });
    }

    // ============ OFFERS ANIMATIONS ============
    function animateOffers() {
        const offerCards = document.querySelectorAll('.offer-card');
        offerCards.forEach((card, i) => {
            gsap.fromTo(card,
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.offers-grid',
                        start: 'top 80%',
                    },
                    onComplete: () => card.classList.add('visible'),
                }
            );
        });
    }

    // ============ FEATURES ANIMATIONS ============
    function animateFeatures() {
        const featureCards = document.querySelectorAll('.feature-card');
        featureCards.forEach((card, i) => {
            gsap.fromTo(card,
                { y: 40, opacity: 0, scale: 0.95 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 0.6,
                    delay: i * 0.1,
                    ease: 'back.out(1.4)',
                    scrollTrigger: {
                        trigger: '.features-grid',
                        start: 'top 85%',
                    },
                    onComplete: () => card.classList.add('visible'),
                }
            );
        });
    }

    // ============ NEWSLETTER ANIMATIONS ============
    function animateNewsletter() {
        gsap.fromTo('.newsletter-card',
            { y: 60, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.newsletter-section',
                    start: 'top 80%',
                }
            }
        );

        gsap.fromTo('.newsletter-visual img',
            { scale: 1.1, opacity: 0 },
            {
                scale: 1,
                opacity: 1,
                duration: 1.2,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.newsletter-section',
                    start: 'top 75%',
                }
            }
        );
    }

    // ============ FOOTER ANIMATIONS ============
    function animateFooter() {
        gsap.fromTo('.footer-grid > *',
            { y: 30, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: '.footer',
                    start: 'top 90%',
                }
            }
        );
    }

    // ============ HOVER EFFECTS ============
    function setupHoverEffects() {
        // Product cards enhanced hover
        document.addEventListener('mouseenter', (e) => {
            const card = e.target.closest('.product-card');
            if (card) {
                gsap.to(card, {
                    y: -6,
                    duration: 0.3,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
                gsap.to(card.querySelector('.product-image'), {
                    scale: 1.05,
                    duration: 0.4,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
        }, true);

        document.addEventListener('mouseleave', (e) => {
            const card = e.target.closest('.product-card');
            if (card && !card.contains(e.relatedTarget)) {
                gsap.to(card, {
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
                gsap.to(card.querySelector('.product-image'), {
                    scale: 1,
                    duration: 0.4,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
        }, true);

        // Category card hover
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                gsap.to(card.querySelector('.category-icon'), {
                    scale: 1.15,
                    rotation: -8,
                    duration: 0.4,
                    ease: 'back.out(2)',
                });
            });
            card.addEventListener('mouseleave', () => {
                gsap.to(card.querySelector('.category-icon'), {
                    scale: 1,
                    rotation: 0,
                    duration: 0.3,
                    ease: 'power2.out',
                });
            });
        });

        // Feature card hover
        document.querySelectorAll('.feature-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                gsap.to(card.querySelector('.feature-icon'), {
                    scale: 1.1,
                    y: -4,
                    duration: 0.4,
                    ease: 'back.out(2)',
                });
            });
            card.addEventListener('mouseleave', () => {
                gsap.to(card.querySelector('.feature-icon'), {
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out',
                });
            });
        });

        // Offer card hover - parallax background
        document.querySelectorAll('.offer-card').forEach(card => {
            const bg = card.querySelector('.offer-bg');
            card.addEventListener('mouseenter', () => {
                gsap.to(bg, { scale: 1.08, duration: 0.6, ease: 'power2.out' });
            });
            card.addEventListener('mouseleave', () => {
                gsap.to(bg, { scale: 1, duration: 0.6, ease: 'power2.out' });
            });
        });
    }

    // ============ BUTTON EFFECTS ============
    function setupButtonEffects() {
        // Ripple effect on primary buttons
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', function (e) {
                gsap.fromTo(this,
                    { scale: 0.95 },
                    { scale: 1, duration: 0.3, ease: 'elastic.out(1, 0.5)' }
                );
            });
        });

        // Filter button click animation
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                gsap.fromTo(this,
                    { scale: 0.9 },
                    { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.6)' }
                );
            });
        });

        // Nav link hover underline effect
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.fromTo(link,
                    { '--underline-width': '0%' },
                    { '--underline-width': '100%', duration: 0.3, ease: 'power2.out' }
                );
            });
        });
    }

    // ============ FALLBACK (no GSAP) ============
    // If GSAP fails to load, make everything visible
    setTimeout(() => {
        if (typeof gsap === 'undefined') {
            document.querySelectorAll('.product-card, .category-card, .feature-card, .offer-card').forEach(el => {
                el.classList.add('visible');
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
        }
    }, 3000);
})();