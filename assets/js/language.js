// Language Switching System for ALHABBAR Restaurant
// Supports English and Arabic with RTL layout switching

class LanguageManager {
    constructor() {
        this.currentLang = this.getStoredLanguage() || 'en';
        this.translations = null;
        this.init();
    }

    init() {
        // Load translations
        this.loadTranslations().then(() => {
            // Apply stored language
            this.applyLanguage(this.currentLang, false);

            // Setup language switcher buttons
            this.setupLanguageSwitchers();
        });
    }

    async loadTranslations() {
        if (window.translations) {
            // Use global translations object if available (avoids CORS issues on local file://)
            this.translations = window.translations;
        } else {
            try {
                const response = await fetch('assets/data/translations.json');
                this.translations = await response.json();
            } catch (error) {
                console.error('Failed to load translations:', error);
                // Fallback to inline translations if file not found
                this.translations = this.getFallbackTranslations();
            }
        }
    }

    getStoredLanguage() {
        return localStorage.getItem('alhabbar_language');
    }

    setStoredLanguage(lang) {
        localStorage.setItem('alhabbar_language', lang);
    }

    setupLanguageSwitchers() {
        // Find all language switcher buttons
        const switchers = document.querySelectorAll('[data-language-switcher]');

        switchers.forEach(switcher => {
            switcher.addEventListener('click', () => {
                const newLang = this.currentLang === 'en' ? 'ar' : 'en';
                this.switchLanguage(newLang);
            });

            // Update button text
            this.updateSwitcherText(switcher);
        });
    }

    updateSwitcherText(switcher) {
        const text = this.currentLang === 'en' ? 'AR' : 'EN';
        switcher.textContent = text;
    }

    switchLanguage(lang) {
        this.currentLang = lang;
        this.setStoredLanguage(lang);
        this.applyLanguage(lang, true);
    }

    applyLanguage(lang, animate = false) {
        const html = document.documentElement;

        // Add transition class if animating
        if (animate) {
            html.classList.add('language-transitioning');
        }

        // Update HTML lang attribute
        html.setAttribute('lang', lang);

        // Update direction (RTL for Arabic, LTR for English)
        html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

        // Update all translatable elements
        this.updateTranslatableElements();

        // Update language switcher buttons
        document.querySelectorAll('[data-language-switcher]').forEach(switcher => {
            this.updateSwitcherText(switcher);
        });

        // Remove transition class after animation
        if (animate) {
            setTimeout(() => {
                html.classList.remove('language-transitioning');
            }, 300);
        }

        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: lang }
        }));
    }

    updateTranslatableElements() {
        if (!this.translations) return;

        const elements = document.querySelectorAll('[data-i18n]');

        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.getTranslation(key);

            if (translation) {
                // Check if it's a placeholder
                if (element.hasAttribute('placeholder')) {
                    element.setAttribute('placeholder', translation);
                } else if (element.hasAttribute('aria-label')) {
                    element.setAttribute('aria-label', translation);
                } else {
                    element.textContent = translation;
                }
            }
        });
    }

    getTranslation(key) {
        if (!this.translations || !this.translations[this.currentLang]) {
            return null;
        }

        // Support nested keys like "nav.home"
        const keys = key.split('.');
        let value = this.translations[this.currentLang];

        for (const k of keys) {
            if (value && typeof value === 'object') {
                value = value[k];
            } else {
                return null;
            }
        }

        return value;
    }

    getCurrentLanguage() {
        return this.currentLang;
    }

    isRTL() {
        return this.currentLang === 'ar';
    }

    getFallbackTranslations() {
        return {
            en: {
                nav: {
                    home: "Home",
                    about: "About Us",
                    menu: "Menu",
                    gallery: "Gallery",
                    booking: "Reservations",
                    experience: "Experience",
                    contact: "Contact"
                },
                common: {
                    bookTable: "Book a Table",
                    learnMore: "Learn More",
                    viewMenu: "View Menu",
                    contactUs: "Contact Us"
                },
                footer: {
                    tagline: "Curating the ocean's finest treasures in the heart of Kuwait City since 2024.",
                    rights: "All rights reserved."
                }
            },
            ar: {
                nav: {
                    home: "الرئيسية",
                    about: "من نحن",
                    menu: "القائمة",
                    gallery: "المعرض",
                    booking: "الحجوزات",
                    experience: "التجربة",
                    contact: "اتصل بنا"
                },
                common: {
                    bookTable: "احجز طاولة",
                    learnMore: "اعرف المزيد",
                    viewMenu: "عرض القائمة",
                    contactUs: "اتصل بنا"
                },
                footer: {
                    tagline: "نقدم أفضل كنوز المحيط في قلب مدينة الكويت منذ عام 2024.",
                    rights: "جميع الحقوق محفوظة."
                }
            }
        };
    }
}

// Initialize language manager when DOM is ready
let languageManager;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        languageManager = new LanguageManager();
    });
} else {
    languageManager = new LanguageManager();
}

// Export for use in other scripts
window.LanguageManager = LanguageManager;
window.languageManager = languageManager;
