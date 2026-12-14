const categoryDisplayNames = {
    'AUDIO': 'Audio',
    'PHOTOGRAPHY': 'Photography',
    'COMPUTERS': 'Computers',
    'WEARABLES': 'Wearables',
    'TABLETS': 'Tablets'
};

let appliedPromoCode = null;
let currentCart = null;

// Функция для обновления счетчика корзины
async function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (!cartCountElement) return;

    if (!localStorage.getItem('token')) {
        cartCountElement.classList.remove('active');
        return;
    }

    try {
        const cart = await window.API.getCart();
        const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        
        if (totalItems > 0) {
            const displayText = totalItems > 99 ? '99+' : totalItems;
            cartCountElement.textContent = displayText;
            cartCountElement.classList.add('active');
        } else {
            cartCountElement.classList.remove('active');
        }
    } catch (error) {
        console.error("Ошибка обновления счетчика:", error);
    }
}

// Удаление товара из корзины (через API)
async function removeFromCart(cartItemId) {
    try {
        await window.API.removeFromCart(cartItemId);
        await displayCart();
    } catch (error) {
        alert('Ошибка при удалении товара: ' + error.message);
    }
}

// Изменение количества (через API)
async function updateQuantity(cartItemId, change) {
    try {
        const item = currentCart.items.find(i => i.id === cartItemId);
        if (!item) return;

        let newQuantity = item.quantity + change;
        if (newQuantity < 1) return; // Не меньше 1

        await window.API.request(`/cart/items/${cartItemId}`, {
            method: 'PATCH',
            body: JSON.stringify({ quantity: newQuantity })
        });
        
        await displayCart();
    } catch (error) {
        alert('Ошибка при обновлении количества: ' + error.message);
    }
}

// Применение промокода (логика расчета сохранена!)
async function applyPromo() {
    const promoInput = document.getElementById('promoInput');
    const code = promoInput.value.trim().toUpperCase();
    const errorElement = document.getElementById('promoError');
    
    if (code === 'SAVE10') {
        // Проверяем на бэкенде (чтобы убедиться, что промокод активен)
        try {
            await window.API.applyPromo(code);
            appliedPromoCode = 'SAVE10';
            displayCart();  // Перерисовываем с учетом скидки
        } catch (error) {
            if (errorElement) errorElement.textContent = 'Ошибка при применении промокода';
        }
    } else if (code !== '') {
        if (errorElement) {
            const hint = document.querySelector('.promo-hint');
            if (hint) hint.style.display = 'none';
            
            errorElement.textContent = 'Invalid code. Try "SAVE10"';
            errorElement.style.display = 'block';
        }
    }
}

// Главная функция отрисовки корзины
async function displayCart() {
    const cartContainer = document.getElementById('cart-container');
    if (!cartContainer) return;

    if (!localStorage.getItem('token')) {
        cartContainer.innerHTML = `
            <main class = "empty-cart">
                <div class = "empty-cart-top">
                    <h1>Your Cart is Empty</h1>
                    <p>Please log in to see your cart.</p>
                </div>
                <div class = "empty-cart-btn">
                    <button class = "button" onclick = "location.href = 'login.html'">Login</button>
                </div>
            </main>
        `;
        return;
    }

    try {
        cartContainer.innerHTML = '<p style="text-align:center; padding: 50px;">Загрузка корзины...</p>';
        
        const cart = await window.API.getCart();
        currentCart = cart;

        if (cart.items.length === 0) {
            cartContainer.innerHTML = `
                <main class = "empty-cart">
                    <div class = "empty-cart-top">
                        <h1>Your Cart is Empty</h1>
                        <p>Add some amazing products to get started!</p>
                    </div>
                    <div class = "empty-cart-btn">
                        <button class = "button" onclick = "location.href = 'main.html'">Continue Shopping</button>
                    </div>
                </main>
            `;
            updateCartCount();
            return;
        }

        // --- ЛОГИКА РАСЧЕТА (сохранена как в оригинале) ---
        const total = cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        const promoCode = appliedPromoCode; 

        let discount = 0;
        let tax = 0;
        let finalTotal = 0;

        if (promoCode === 'SAVE10') {
            discount = total * 0.1;
            tax = (total - discount) * 0.08;
            finalTotal = total - discount + tax;
        } else {
            tax = total * 0.08;
            finalTotal = total + tax;
        }

        // Генерируем HTML для товаров
        let itemsHtml = '';
        cart.items.forEach(item => {
            const fullProduct = item.product;
            const categoryName = categoryDisplayNames[fullProduct.category.slug] || fullProduct.category.slug;
            const mainImage = JSON.parse(fullProduct.images)[0];
            
            itemsHtml += `
                <div class = "main-cart-item">
                    <div class = "cart-item-column-one">
                        <img src = "${mainImage}" class = "main-cart-item-img">
                    </div>

                    <div class = "cart-item-two">
                        <div class = "cart-item-column-two">
                            <div class = "name-and-category">
                                <a href = "card.html?id=${fullProduct.id}" class = "cart-product-name-link">
                                    <h6>${fullProduct.title}</h6>
                                </a>
                                <p>${categoryName}</p>
                            </div>

                            <div class = "main-cart-item-quantity">
                                <button class = "cart-qty-btn" onclick = "updateQuantity(${item.id}, -1)" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                                <span>${item.quantity}</span>
                                <button class = "cart-qty-btn" onclick = "updateQuantity(${item.id}, 1)">+</button>
                            </div>
                        </div>

                        <div class = "cart-item-column-three">
                            <img src = "images/delete.png" class = "cart-item-delete" onclick = "removeFromCart(${item.id})">
                            <div class = "cart-item-product-price">
                                <div class = "cart-item-total">$${(fullProduct.price * item.quantity).toFixed(2)}</div>
                                <div class = "main-cart-item-price">$${fullProduct.price} each</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        // Собираем всю страницу
        cartContainer.innerHTML = `
            <main class = "cart-with-product">
                <h2>Shopping Cart</h2>
                <div class = "cart-two-columns">
                    <div class = "main-cart-all-products">
                        <div class = "main-cart-header"></div>
                        ${itemsHtml}
                    </div>

                    <div class = "summary-information">
                        <div class = "order-summary">
                            <h2>Order Summary</h2>

                            <div class = "summ">
                                <div class = "subtotal">
                                    <p>Subtotal</p>
                                    <span>$${total.toFixed(2)}</span>
                                </div>

                                ${promoCode === 'SAVE10' ? `
                                    <div class = "sale-ten">
                                        <p class = "succ-promo">Discount (SAVE10)</p>
                                        <span>-$${discount.toFixed(2)}</span>
                                    </div>
                                ` : ''}

                                <div class = "tax">
                                    <p>Tax (8%)</p>
                                    <span>$${tax.toFixed(2)}</span>
                                </div>
                            </div>

                            <div class = "all-total">
                                <h6>Total</h6>
                                <span>$${finalTotal.toFixed(2)}</span>
                            </div>

                            <div class = "promo-code">
                                <h6>Promo Code</h6>
                                <div class = "promo-input">
                                    <input type = "text" placeholder = "Enter code" id = "promoInput" ${promoCode === 'SAVE10' ? 'disabled' : ''}>
                                    <button class = "apply-btn" onclick = "applyPromo()" ${promoCode === 'SAVE10' ? 'disabled' : ''}>Apply</button>
                                </div>
                                ${promoCode === 'SAVE10' ? `
                                    <p class = "promo-success-message">Promo code applied successfully!</p>
                                ` : `
                                    <p class = "promo-hint">Try code "SAVE10" for 10% off</p>
                                `}
                                <p id = "promoError" class = "promo-error"></p>
                            </div>

                            <div class = "proceed-btn">
                                <button class = "proceed-button" onclick = "checkout()">Proceed to Checkout</button>
                            </div>
                        </div>

                        <div class = "shipping-information">
                            <div class = "shipping-information-top">
                                <img src = "images/car.png" alt = "Delivery" class = "delivery">
                                <h3>Shipping Information</h3>
                            </div>

                            <div class = "shipping-information-middle">
                                <img src = "images/geo.png" alt = "GeoShop" class = "geo-shop">

                                <div class = "address-shop">
                                    <h6>Delivery Address</h6>
                                    <p>123 Tech Street</p>
                                    <p>San Francisco, CA 94105</p>
                                </div>
                            </div>

                            <div class = "shipping-information-buttom">
                                <h5>Estimated Delivery</h5>
                                <p>3-5 business days</p>
                                <h6>Free shipping on orders over $50</h6>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        `;

        updateCartCount();
        
    } catch (error) {
        console.error(error);
        cartContainer.innerHTML = '<p style="text-align: center; color: red; padding: 50px;">Ошибка загрузки корзины. Сервер запущен?</p>';
    }
}

// Экспортируем функции глобально
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.applyPromo = applyPromo;

document.addEventListener('DOMContentLoaded', displayCart);