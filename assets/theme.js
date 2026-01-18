/* ============================================
   THEME JAVASCRIPT - MAIN FUNCTIONALITY
   ============================================ */

// Theme utility functions
const theme = {
  // Initialize all components
  init() {
    this.initMobileMenu();
    this.initCartDrawer();
    this.initStickyHeader();
    this.initAnnouncementBar();
    this.initQuickView();
    this.initSmoothScroll();
  },

  // Mobile menu toggle
  initMobileMenu() {
    const menuButton = document.querySelector('.mobile-menu-button');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const closeButton = document.querySelector('.mobile-menu-close');

    if (menuButton && mobileMenuOverlay) {
      menuButton.addEventListener('click', () => {
        mobileMenuOverlay.style.display = 'block';
        document.body.style.overflow = 'hidden';
      });

      const closeMobileMenu = () => {
        mobileMenuOverlay.style.display = 'none';
        document.body.style.overflow = '';
      };

      if (closeButton) {
        closeButton.addEventListener('click', closeMobileMenu);
      }

      mobileMenuOverlay.addEventListener('click', (e) => {
        if (e.target === mobileMenuOverlay) {
          closeMobileMenu();
        }
      });
    }
  },

  // Cart drawer functionality
  initCartDrawer() {
    const cartIcon = document.querySelector('.cart-icon');
    const cartDrawer = document.querySelector('.cart-drawer');
    const cartDrawerClose = document.querySelector('.cart-drawer__close');
    const cartDrawerOverlay = document.querySelector('.cart-drawer__overlay');

    const openCart = () => {
      if (cartDrawer) {
        cartDrawer.classList.add('cart-drawer--open');
        document.body.style.overflow = 'hidden';
      }
    };

    const closeCart = () => {
      if (cartDrawer) {
        cartDrawer.classList.remove('cart-drawer--open');
        document.body.style.overflow = '';
      }
    };

    if (cartIcon) {
      cartIcon.addEventListener('click', (e) => {
        e.preventDefault();
        openCart();
      });
    }

    if (cartDrawerClose) {
      cartDrawerClose.addEventListener('click', closeCart);
    }

    if (cartDrawerOverlay) {
      cartDrawerOverlay.addEventListener('click', closeCart);
    }

    // Listen for custom cart update event
    document.addEventListener('cart:updated', openCart);
  },

  // Sticky header on scroll
  initStickyHeader() {
    const header = document.querySelector('.header');
    if (!header || !header.classList.contains('header--sticky')) return;

    let lastScroll = 0;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > 100) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      lastScroll = currentScroll;
    });
  },

  // Announcement bar close
  initAnnouncementBar() {
    const closeButton = document.querySelector('.announcement-bar__close');
    const announcementBar = document.querySelector('.announcement-bar');

    if (closeButton && announcementBar) {
      closeButton.addEventListener('click', () => {
        announcementBar.style.display = 'none';
        // Save preference in localStorage
        localStorage.setItem('announcement-bar-closed', 'true');
      });

      // Check if previously closed
      if (localStorage.getItem('announcement-bar-closed') === 'true') {
        announcementBar.style.display = 'none';
      }
    }
  },

  // Quick view modal
  initQuickView() {
    const quickViewButtons = document.querySelectorAll('[data-quick-view]');
    const modal = document.getElementById('quick-view-modal');
    const modalClose = modal?.querySelector('.modal-close');
    const modalOverlay = modal?.querySelector('.modal-overlay');

    quickViewButtons.forEach(button => {
      button.addEventListener('click', async (e) => {
        e.preventDefault();
        const productHandle = button.dataset.quickView;
        await this.loadQuickView(productHandle);
      });
    });

    const closeModal = () => {
      if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
      }
    };

    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
      modalOverlay.addEventListener('click', closeModal);
    }

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.style.display === 'flex') {
        closeModal();
      }
    });
  },

  // Load quick view content
  async loadQuickView(productHandle) {
    const modal = document.getElementById('quick-view-modal');
    const content = document.getElementById('quick-view-content');

    if (!modal || !content) return;

    try {
      const response = await fetch(`/products/${productHandle}?view=quick-view`);
      const html = await response.text();
      
      content.innerHTML = html;
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';

      // Re-initialize product scripts for quick view
      if (window.initProductPage) {
        window.initProductPage();
      }
    } catch (error) {
      console.error('Error loading quick view:', error);
    }
  },

  // Smooth scroll for anchor links
  initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  },

  // Show notification
  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: ${type === 'success' ? '#10b981' : '#ef4444'};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
};

// Initialize theme when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => theme.init());
} else {
  theme.init();
}

// Export for use in other scripts
window.theme = theme;
