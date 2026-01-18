// Wishlist functionality
class Wishlist {
  constructor() {
    this.init();
  }

  init() {
    this.updateWishlistCount();
    this.bindEvents();
  }

  getWishlist() {
    return JSON.parse(localStorage.getItem('wishlist') || '[]');
  }

  saveWishlist(wishlist) {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    this.updateWishlistCount();
  }

  addToWishlist(product) {
    let wishlist = this.getWishlist();
    
    // Check if product already exists
    if (wishlist.find(item => item.id === product.id)) {
      this.showMessage('Product already in wishlist!', 'warning');
      return;
    }

    wishlist.push(product);
    this.saveWishlist(wishlist);
    this.showMessage('Added to wishlist!', 'success');
    this.updateWishlistButtons();
  }

  removeFromWishlist(productId) {
    let wishlist = this.getWishlist();
    wishlist = wishlist.filter(item => item.id !== productId);
    this.saveWishlist(wishlist);
    this.showMessage('Removed from wishlist!', 'info');
    this.updateWishlistButtons();
  }

  isInWishlist(productId) {
    const wishlist = this.getWishlist();
    return wishlist.some(item => item.id === productId);
  }

  updateWishlistCount() {
    const wishlist = this.getWishlist();
    const wishlistCount = document.querySelector('.wishlist-count');
    if (wishlistCount) {
      wishlistCount.textContent = wishlist.length;
    }
  }

  updateWishlistButtons() {
    const wishlistButtons = document.querySelectorAll('.wishlist-btn');
    wishlistButtons.forEach(button => {
      const productId = button.dataset.productId;
      const isInWishlist = this.isInWishlist(productId);
      
      button.classList.toggle('active', isInWishlist);
      button.innerHTML = isInWishlist ? 
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' :
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke-width="2"/></svg>';
    });
  }

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.wishlist-btn')) {
        e.preventDefault();
        const button = e.target.closest('.wishlist-btn');
        const productId = button.dataset.productId;
        
        if (this.isInWishlist(productId)) {
          this.removeFromWishlist(productId);
        } else {
          const product = {
            id: productId,
            title: button.dataset.productTitle,
            price: button.dataset.productPrice,
            image: button.dataset.productImage,
            url: button.dataset.productUrl
          };
          this.addToWishlist(product);
        }
      }
    });
  }

  showMessage(message, type = 'info') {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = `wishlist-toast wishlist-toast--${type}`;
    toast.textContent = message;
    
    // Add styles
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'success' ? '#2ecc71' : type === 'warning' ? '#f39c12' : '#3498db'};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      z-index: 10000;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }
}

// Initialize wishlist when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.wishlist = new Wishlist();
});