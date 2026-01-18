/* ============================================
   PRODUCT PAGE JAVASCRIPT
   ============================================ */

function initProductPage() {
    initImageGallery();
    initVariantSelector();
    initQuantitySelector();
    initAddToCart();
    initImageZoom();
}

// Product image gallery
function initImageGallery() {
    const thumbnails = document.querySelectorAll('.product-gallery__thumbnail');
    const mainImage = document.querySelector('.product-gallery__main-image');

    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', () => {
            thumbnails.forEach(t => t.classList.remove('active'));
            thumbnail.classList.add('active');

            if (mainImage) {
                mainImage.src = thumbnail.dataset.image;
                mainImage.srcset = thumbnail.dataset.srcset || '';
            }
        });
    });
}

// Variant selector
function initVariantSelector() {
    const variantSelectors = document.querySelectorAll('[name^="options"]');
    const form = document.querySelector('.product-form');

    if (!form) return;

    variantSelectors.forEach(selector => {
        selector.addEventListener('change', () => {
            updateVariant();
        });
    });

    // Color swatches
    const swatches = document.querySelectorAll('.color-swatch');
    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');

            const select = document.querySelector(`[name="${swatch.dataset.optionName}"]`);
            if (select) {
                select.value = swatch.dataset.value;
                updateVariant();
            }
        });
    });
}

// Update product variant
function updateVariant() {
    const form = document.querySelector('.product-form');
    if (!form) return;

    const formData = new FormData(form);
    const selectedOptions = [];

    for (let i = 1; i <= 3; i++) {
        const option = formData.get(`options[${i}]`);
        if (option) selectedOptions.push(option);
    }

    // Find matching variant
    const variants = JSON.parse(document.getElementById('product-variants')?.textContent || '[]');
    const selectedVariant = variants.find(variant => {
        return variant.options.every((option, index) => option === selectedOptions[index]);
    });

    if (selectedVariant) {
        updatePrice(selectedVariant);
        updateAvailability(selectedVariant);
        updateVariantInput(selectedVariant.id);
        updateProductImage(selectedVariant);
    }
}

// Update price display
function updatePrice(variant) {
    const priceElement = document.querySelector('.product-price__current');
    const comparePriceElement = document.querySelector('.product-price__compare');

    if (priceElement) {
        priceElement.textContent = formatMoney(variant.price);
    }

    if (comparePriceElement && variant.compare_at_price) {
        comparePriceElement.textContent = formatMoney(variant.compare_at_price);
        comparePriceElement.style.display = 'inline';
    } else if (comparePriceElement) {
        comparePriceElement.style.display = 'none';
    }
}

// Update availability
function updateAvailability(variant) {
    const addToCartButton = document.querySelector('.product-form__submit');
    const availabilityText = document.querySelector('.product-availability');

    if (!addToCartButton) return;

    if (variant.available) {
        addToCartButton.disabled = false;
        addToCartButton.textContent = addToCartButton.dataset.addText || 'Add to cart';
        if (availabilityText) {
            availabilityText.textContent = 'In stock';
            availabilityText.className = 'product-availability product-availability--in-stock';
        }
    } else {
        addToCartButton.disabled = true;
        addToCartButton.textContent = addToCartButton.dataset.soldOutText || 'Sold out';
        if (availabilityText) {
            availabilityText.textContent = 'Out of stock';
            availabilityText.className = 'product-availability product-availability--out-of-stock';
        }
    }
}

// Update hidden variant input
function updateVariantInput(variantId) {
    const variantInput = document.querySelector('[name="id"]');
    if (variantInput) {
        variantInput.value = variantId;
    }
}

// Update product image
function updateProductImage(variant) {
    if (variant.featured_image) {
        const mainImage = document.querySelector('.product-gallery__main-image');
        if (mainImage) {
            mainImage.src = variant.featured_image.src;
        }
    }
}

// Quantity selector
function initQuantitySelector() {
    const quantityInputs = document.querySelectorAll('.quantity-selector__input');

    quantityInputs.forEach(input => {
        const decreaseBtn = input.parentElement.querySelector('.quantity-selector__decrease');
        const increaseBtn = input.parentElement.querySelector('.quantity-selector__increase');

        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => {
                const currentValue = parseInt(input.value) || 1;
                if (currentValue > 1) {
                    input.value = currentValue - 1;
                    input.dispatchEvent(new Event('change'));
                }
            });
        }

        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => {
                const currentValue = parseInt(input.value) || 1;
                input.value = currentValue + 1;
                input.dispatchEvent(new Event('change'));
            });
        }
    });
}

// Add to cart
function initAddToCart() {
    const forms = document.querySelectorAll('.product-form');

    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitButton = form.querySelector('[type="submit"]');
            const originalText = submitButton.textContent;

            submitButton.disabled = true;
            submitButton.innerHTML = '<span class="spinner"></span>';

            try {
                const formData = new FormData(form);
                const response = await fetch('/cart/add.js', {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    const data = await response.json();

                    // Update cart count
                    updateCartCount();

                    // Show success notification
                    window.theme.showNotification('Product added to cart!', 'success');

                    // Trigger cart updated event
                    document.dispatchEvent(new CustomEvent('cart:updated'));
                } else {
                    throw new Error('Failed to add to cart');
                }
            } catch (error) {
                console.error('Error:', error);
                window.theme.showNotification('Error adding to cart', 'error');
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }
        });
    });
}

// Update cart count
async function updateCartCount() {
    try {
        const response = await fetch('/cart.js');
        const cart = await response.json();

        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(element => {
            element.textContent = cart.item_count;
            if (cart.item_count > 0) {
                element.style.display = 'flex';
            }
        });
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Image zoom on hover
function initImageZoom() {
    const mainImage = document.querySelector('.product-gallery__main-image');
    if (!mainImage || !mainImage.dataset.enableZoom) return;

    mainImage.addEventListener('mousemove', (e) => {
        const rect = mainImage.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        mainImage.style.transformOrigin = `${x}% ${y}%`;
        mainImage.style.transform = 'scale(1.5)';
    });

    mainImage.addEventListener('mouseleave', () => {
        mainImage.style.transform = 'scale(1)';
    });
}

// Format money
function formatMoney(cents) {
    const amount = cents / 100;
    return `$${amount.toFixed(2)}`;
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductPage);
} else {
    initProductPage();
}

// Export for quick view
window.initProductPage = initProductPage;
