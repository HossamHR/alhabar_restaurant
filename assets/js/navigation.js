// Navigation System for ALHABBAR Restaurant
// Handles mobile menu, active page highlighting, and smooth scrolling

class NavigationManager {
    constructor() {
        this.header = document.querySelector('header');
        this.mobileMenuButton = document.querySelector('[data-mobile-menu-toggle]');
        this.mobileMenu = document.querySelector('[data-mobile-menu]');
        this.navLinks = document.querySelectorAll('nav a');
        this.isMenuOpen = false;
        this.lastScrollY = window.scrollY;

        this.init();
    }

    init() {
        this.highlightActivePage();
        this.setupMobileMenu();
        this.setupSmoothScroll();
        this.setupScrollBehavior();
        this.setupAccessibility();
    }

    highlightActivePage() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';

        this.navLinks.forEach(link => {
            const linkPage = link.getAttribute('href').split('/').pop();

            if (linkPage === currentPage ||
                (currentPage === '' && linkPage === 'index.html') ||
                (currentPage === 'index.html' && linkPage === '')) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    }

    setupMobileMenu() {
        if (!this.mobileMenuButton) return;

        this.mobileMenuButton.addEventListener('click', () => {
            this.toggleMobileMenu();
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isMenuOpen &&
                !this.mobileMenu?.contains(e.target) &&
                !this.mobileMenuButton.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // Close menu when clicking on a link
        if (this.mobileMenu) {
            this.mobileMenu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    this.closeMobileMenu();
                });
            });
        }

        // Close menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isMenuOpen) {
                this.closeMobileMenu();
            }
        });
    }

    toggleMobileMenu() {
        if (this.isMenuOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    openMobileMenu() {
        this.isMenuOpen = true;
        this.mobileMenu?.classList.add('open');
        this.mobileMenuButton?.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';

        // Update icon
        const icon = this.mobileMenuButton?.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = 'close';
    }

    closeMobileMenu() {
        this.isMenuOpen = false;
        this.mobileMenu?.classList.remove('open');
        this.mobileMenuButton?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';

        // Update icon
        const icon = this.mobileMenuButton?.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = 'menu';
    }

    setupSmoothScroll() {
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerHeight = this.header?.offsetHeight || 0;
                    const targetPosition = target.offsetTop - headerHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupScrollBehavior() {
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    this.handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    handleScroll() {
        const currentScrollY = window.scrollY;

        // Add shadow to header when scrolled
        if (currentScrollY > 10) {
            this.header?.classList.add('scrolled');
        } else {
            this.header?.classList.remove('scrolled');
        }

        // Hide/show header on scroll (optional)
        // Uncomment if you want this behavior
        /*
        if (currentScrollY > this.lastScrollY && currentScrollY > 100) {
            this.header?.classList.add('header-hidden');
        } else {
            this.header?.classList.remove('header-hidden');
        }
        */

        this.lastScrollY = currentScrollY;
    }

    setupAccessibility() {
        // Ensure all interactive elements are keyboard accessible
        this.navLinks.forEach(link => {
            link.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    link.click();
                }
            });
        });

        // Skip to main content link
        const skipLink = document.querySelector('[data-skip-to-main]');
        if (skipLink) {
            skipLink.addEventListener('click', (e) => {
                e.preventDefault();
                const main = document.querySelector('main');
                if (main) {
                    main.setAttribute('tabindex', '-1');
                    main.focus();
                }
            });
        }
    }
}

// Initialize navigation when DOM is ready
let navigationManager;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        navigationManager = new NavigationManager();
    });
} else {
    navigationManager = new NavigationManager();
}

// Export for use in other scripts
window.NavigationManager = NavigationManager;
window.navigationManager = navigationManager;
