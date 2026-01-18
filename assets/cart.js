/* ============================================
   CART JAVASCRIPT
   ============================================ */

// Initialize cart functionality
function initCart() {
    initCartUpdates();
    initCartRemove();
    loadCartData();
}

// Load cart data
async function loadCartData() {
    try {
        const response = await fetch('/cart.js');
        const cart = await response.json();
        updateCartUI(cart);
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Update cart UI
function updateCartUI(cart) {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartSubtotal = document.querySelector('.cart-subtotal');
    const cartCount = document.querySelectorAll('.cart-count');
    const emptyCart = document.querySelector('.cart-empty');
    const cartContent = document.querySelector('.cart-content');

    // Update cart count
    cartCount.forEach(element => {
        element.textContent = cart.item_count;
        element.style.display = cart.item_count > 0 ? 'flex' : 'none';
    });

    // Show/hide empty state
    if (cart.item_count === 0) {
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartContent) cartContent.style.display = 'none';
    } else {
        if (emptyCart) emptyCart.style.display = 'none';
        if (cartContent) cartContent.style.display = 'block';
    }

    // Update subtotal
    if (cartSubtotal) {
        cartSubtotal.textContent = formatMoney(cart.total_price);
    }

    // Render cart items
    if (cartItemsContainer && cart.items.length > 0) {
        renderCartItems(cart.items);
    }
}

// Render cart items
function renderCartItems(items) {
    const container = document.querySelector('.cart-items');
    if (!container) return;

    container.innerHTML = items.map(item => `
    <div class="cart-item" data-key="${item.key}">
      <div class="cart-item__image">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      <div class="cart-item__details">
        <h3 class="cart-item__title">${item.product_title}</h3>
        ${item.variant_title ? `<p class="cart-item__variant">${item.variant_title}</p>` : ''}
        <p class="cart-item__price">${formatMoney(item.final_line_price)}</p>
      </div>
      <div class="cart-item__quantity">
        <div class="quantity-selector">
          <button class="quantity-selector__decrease" data-key="${item.key}" aria-label="Decrease quantity">-</button>
          <input 
            type="number" 
            class="quantity-selector__input" 
            value="${item.quantity}" 
            min="0"
            data-key="${item.key}"
            aria-label="Quantity"
          >
          <button class="quantity-selector__increase" data-key="${item.key}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="cart-item__remove" data-key="${item.key}" aria-label="Remove item">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  `).join('');

    // Re-attach event listeners
    initCartUpdates();
    initCartRemove();
}

// Initialize cart quantity updates
function initCartUpdates() {
    const decreaseButtons = document.querySelectorAll('.quantity-selector__decrease');
    const increaseButtons = document.querySelectorAll('.quantity-selector__increase');
    const quantityInputs = document.querySelectorAll('.quantity-selector__input');

    decreaseButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const key = btn.dataset.key;
            const input = document.querySelector(`.quantity-selector__input[data-key="${key}"]`);
            const currentQty = parseInt(input.value);

            if (currentQty > 1) {
                await updateCartItem(key, currentQty - 1);
            }
        });
    });

    increaseButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const key = btn.dataset.key;
            const input = document.querySelector(`.quantity-selector__input[data-key="${key}"]`);
            const currentQty = parseInt(input.value);

            await updateCartItem(key, currentQty + 1);
        });
    });

    quantityInputs.forEach(input => {
        input.addEventListener('change', async () => {
            const key = input.dataset.key;
            const newQty = parseInt(input.value);

            if (newQty >= 0) {
                await updateCartItem(key, newQty);
            }
        });
    });
}

// Initialize cart item removal
function initCartRemove() {
    const removeButtons = document.querySelectorAll('.cart-item__remove');

    removeButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const key = btn.dataset.key;
            await updateCartItem(key, 0);
        });
    });
}

// Update cart item quantity
async function updateCartItem(key, quantity) {
    try {
        const response = await fetch('/cart/change.js', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: key,
                quantity: quantity
            })
        });

        if (response.ok) {
            const cart = await response.json();
            updateCartUI(cart);
            document.dispatchEvent(new CustomEvent('cart:updated'));

            if (quantity === 0) {
                window.theme?.showNotification('Item removed from cart', 'success');
            } else {
                window.theme?.showNotification('Cart updated', 'success');
            }
        } else {
            throw new Error('Failed to update cart');
        }
    } catch (error) {
        console.error('Error updating cart:', error);
        window.theme?.showNotification('Error updating cart', 'error');
        loadCartData();
    }
}

// Format money
function formatMoney(cents) {
    const amount = cents / 100;
    return `$${amount.toFixed(2)}`;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCart);
} else {
    initCart();
}

// Listen for cart updates
document.addEventListener('cart:updated', loadCartData);
