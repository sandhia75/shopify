class HeaderManager {
  constructor() {
    this.header = document.querySelector('.header');
    this.mobileMenuButton = document.querySelector('.mobile-menu-button');
    this.mobileMenu = document.querySelector('.mobile-menu');
    this.mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    this.mobileMenuClose = document.querySelector('.mobile-menu__close');
    this.searchToggle = document.querySelector('.search-toggle');
    this.accountToggle = document.querySelector('.account-toggle');
    this.cartToggle = document.querySelector('.cart-toggle');
    
    this.init();
  }

  init() {
    this.setupStickyHeader();
    this.setupMobileMenu();
    this.setupDropdowns();
    this.setupMobileNavToggles();
    this.updateCartCount();
  }

  setupStickyHeader() {
    if (!this.header.classList.contains('header--sticky')) return;

    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > 100) {
        this.header.classList.add('header--scrolled');
      } else {
        this.header.classList.remove('header--scrolled');
      }
      
      // Hide header on scroll down, show on scroll up
      if (currentScrollY > lastScrollY && currentScrollY > 200) {
        this.header.style.transform = 'translateY(-100%)';
      } else {
        this.header.style.transform = 'translateY(0)';
      }
      
      lastScrollY = currentScrollY;
    });
  }

  setupMobileMenu() {
    if (!this.mobileMenuButton || !this.mobileMenu) return;

    const toggleMobileMenu = (show) => {
      if (show) {
        this.mobileMenu.classList.add('active');
        this.mobileMenuOverlay.classList.add('active');
        document.body.classList.add('mobile-menu-open');
        document.body.style.overflow = 'hidden';
      } else {
        this.mobileMenu.classList.remove('active');
        this.mobileMenuOverlay.classList.remove('active');
        document.body.classList.remove('mobile-menu-open');
        document.body.style.overflow = '';
      }
    };

    this.mobileMenuButton.addEventListener('click', () => {
      const isOpen = this.mobileMenu.classList.contains('active');
      toggleMobileMenu(!isOpen);
    });

    if (this.mobileMenuClose) {
      this.mobileMenuClose.addEventListener('click', () => {
        toggleMobileMenu(false);
      });
    }

    if (this.mobileMenuOverlay) {
      this.mobileMenuOverlay.addEventListener('click', () => {
        toggleMobileMenu(false);
      });
    }

    // Close mobile menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.mobileMenu.classList.contains('active')) {
        toggleMobileMenu(false);
      }
    });

    // Close mobile menu on window resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) {
        toggleMobileMenu(false);
      }
    });
  }

  setupDropdowns() {
    // Search dropdown
    if (this.searchToggle) {
      const searchDropdown = document.querySelector('.search-dropdown');
      const searchInput = document.querySelector('.search-input');
      
      this.searchToggle.addEventListener('click', (e) => {
        e.preventDefault();
        searchDropdown.style.opacity = '1';
        searchDropdown.style.visibility = 'visible';
        searchInput?.focus();
      });

      // Close search dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.header__search')) {
          searchDropdown.style.opacity = '0';
          searchDropdown.style.visibility = 'hidden';
        }
      });
    }

    // Account dropdown
    if (this.accountToggle) {
      const accountDropdown = document.querySelector('.account-dropdown');
      
      this.accountToggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isVisible = accountDropdown.style.visibility === 'visible';
        accountDropdown.style.opacity = isVisible ? '0' : '1';
        accountDropdown.style.visibility = isVisible ? 'hidden' : 'visible';
      });

      // Close account dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.header__account')) {
          accountDropdown.style.opacity = '0';
          accountDropdown.style.visibility = 'hidden';
        }
      });
    }
  }

  setupMobileNavToggles() {
    const mobileNavToggles = document.querySelectorAll('.mobile-nav-toggle');
    
    mobileNavToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const submenu = toggle.parentElement.querySelector('.mobile-nav-submenu');
        const isActive = toggle.classList.contains('active');
        
        // Close all other submenus
        mobileNavToggles.forEach(otherToggle => {
          if (otherToggle !== toggle) {
            otherToggle.classList.remove('active');
            const otherSubmenu = otherToggle.parentElement.querySelector('.mobile-nav-submenu');
            if (otherSubmenu) {
              otherSubmenu.classList.remove('active');
            }
          }
        });
        
        // Toggle current submenu
        if (isActive) {
          toggle.classList.remove('active');
          submenu.classList.remove('active');
        } else {
          toggle.classList.add('active');
          submenu.classList.add('active');
        }
      });
    });
  }

  updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (!cartCount) return;

    // Update cart count from Shopify cart
    fetch('/cart.js')
      .then(response => response.json())
      .then(cart => {
        cartCount.textContent = cart.item_count;
        cartCount.style.display = cart.item_count > 0 ? 'flex' : 'none';
      })
      .catch(error => {
        console.error('Error fetching cart:', error);
      });
  }

  // Method to refresh cart count (can be called from other scripts)
  refreshCartCount() {
    this.updateCartCount();
  }
}

// Mega menu enhancements
class MegaMenuManager {
  constructor() {
    this.megaMenus = document.querySelectorAll('.mega-menu');
    this.init();
  }

  init() {
    this.setupMegaMenus();
    this.setupKeyboardNavigation();
  }

  setupMegaMenus() {
    this.megaMenus.forEach(menu => {
      const navItem = menu.closest('.nav-item--has-dropdown');
      let hoverTimeout;

      navItem.addEventListener('mouseenter', () => {
        clearTimeout(hoverTimeout);
        menu.style.opacity = '1';
        menu.style.visibility = 'visible';
        menu.style.transform = 'translateX(-50%) translateY(0)';
      });

      navItem.addEventListener('mouseleave', () => {
        hoverTimeout = setTimeout(() => {
          menu.style.opacity = '0';
          menu.style.visibility = 'hidden';
          menu.style.transform = 'translateX(-50%) translateY(-10px)';\n        }, 150);
      });

      // Keep menu open when hovering over it
      menu.addEventListener('mouseenter', () => {
        clearTimeout(hoverTimeout);
      });

      menu.addEventListener('mouseleave', () => {
        hoverTimeout = setTimeout(() => {
          menu.style.opacity = '0';
          menu.style.visibility = 'hidden';
          menu.style.transform = 'translateX(-50%) translateY(-10px)';
        }, 150);
      });
    });
  }

  setupKeyboardNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      link.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const navItem = link.closest('.nav-item--has-dropdown');
          if (navItem) {
            e.preventDefault();
            const megaMenu = navItem.querySelector('.mega-menu');
            const isVisible = megaMenu.style.visibility === 'visible';
            
            if (isVisible) {
              megaMenu.style.opacity = '0';
              megaMenu.style.visibility = 'hidden';
            } else {
              megaMenu.style.opacity = '1';
              megaMenu.style.visibility = 'visible';
            }
          }
        }
      });
    });
  }
}

// Search functionality
class SearchManager {
  constructor() {
    this.searchForm = document.querySelector('.search-form');
    this.searchInput = document.querySelector('.search-input');
    this.init();
  }

  init() {
    if (!this.searchForm || !this.searchInput) return;
    
    this.setupPredictiveSearch();
    this.setupSearchSubmit();
  }

  setupPredictiveSearch() {
    let searchTimeout;
    
    this.searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      const query = e.target.value.trim();
      
      if (query.length < 2) {
        this.hidePredictiveResults();
        return;
      }
      
      searchTimeout = setTimeout(() => {
        this.fetchPredictiveResults(query);
      }, 300);
    });
  }

  async fetchPredictiveResults(query) {
    try {
      const response = await fetch(`/search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=6`);
      const data = await response.json();
      this.displayPredictiveResults(data.resources.results.products);
    } catch (error) {
      console.error('Error fetching search results:', error);
    }
  }

  displayPredictiveResults(products) {
    let resultsContainer = document.querySelector('.search-results');
    
    if (!resultsContainer) {
      resultsContainer = document.createElement('div');
      resultsContainer.className = 'search-results';
      this.searchForm.appendChild(resultsContainer);
    }
    
    if (products.length === 0) {
      resultsContainer.innerHTML = '<p class=\"search-no-results\">No products found</p>';
      return;
    }
    
    const resultsHTML = products.map(product => `
      <a href=\"${product.url}\" class=\"search-result-item\">
        <img src=\"${product.featured_image}\" alt=\"${product.title}\" loading=\"lazy\">
        <div class=\"search-result-info\">
          <h4>${product.title}</h4>
          <p class=\"search-result-price\">${this.formatPrice(product.price)}</p>
        </div>
      </a>
    `).join('');
    
    resultsContainer.innerHTML = resultsHTML;
    resultsContainer.style.display = 'block';
  }

  hidePredictiveResults() {
    const resultsContainer = document.querySelector('.search-results');
    if (resultsContainer) {
      resultsContainer.style.display = 'none';
    }
  }

  formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price / 100);
  }

  setupSearchSubmit() {
    this.searchForm.addEventListener('submit', (e) => {
      const query = this.searchInput.value.trim();
      if (!query) {
        e.preventDefault();
        return;
      }
    });
  }
}

// Initialize all header functionality
document.addEventListener('DOMContentLoaded', () => {
  new HeaderManager();
  new MegaMenuManager();
  new SearchManager();
});

// Export for use in other scripts
window.HeaderManager = HeaderManager;