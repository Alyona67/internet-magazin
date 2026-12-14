const urlParams = new URLSearchParams(window.location.search);
const category = urlParams.get('category');

const categoryDisplayNames = {
    'AUDIO': 'Audio',
    'COMPUTERS': 'Computers',
    'WEARABLES': 'Wearables',
    'PHOTOGRAPHY': 'Photography',
    'TABLETS': 'Tablets'
};

function starRating(rating) {
    const percent = (rating / 5) * 100;
    return `
        <div class="stars-container">
            <div class="stars-old">★★★★★</div>
            <div class="stars-new" style="width: ${percent}%">★★★★★</div>
        </div>
    `;
}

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
            cartCountElement.textContent = totalItems > 99 ? '99+' : totalItems;
            cartCountElement.classList.add('active');
        } else {
            cartCountElement.classList.remove('active');
        }
    } catch (error) {
        console.error("Ошибка загрузки корзины:", error);
    }
}

async function displayCategoryProducts() {
    const container = document.getElementById('common-category');
    if (!container) return;

    if (!category) {
        window.location.href = 'categories.html';
        return;
    }

    const displayName = categoryDisplayNames[category] || category;

    try {
        container.innerHTML = '<p style="text-align:center; padding: 20px;">Загрузка товаров...</p>';
        
        const response = await window.API.getProducts(`?category=${category}`);
        const categoryProducts = response.items;

        let html = `
            <div class = "category-name-top">
                <h3>Category: ${displayName}</h3>
                <p>Here you can find the products of your chosen category</p>
            </div>
        `;
        
        if (categoryProducts.length > 0) {
            html += `<div class = "similar-one-card">`;
            
            categoryProducts.forEach(product => {
                html += `
                    <div class = "similar-card">
                        <a href = "card.html?id=${product.id}" class="similar-card-link">
                            <div class = "similar-card-product">
                                <div class = "similar-img">
                                    <img src = "${product.image}" alt = "${product.title}" class = "similar-image">
                                </div>

                                <h4>${product.title}</h4>

                                <div class = "similar-stars-rating">
                                    <div class = "similar-stars">${starRating(product.rating)}</div>
                                    <div class = "similar-rating">(${product.rating})</div>
                                </div>

                                <div class = "similar-price-categories">
                                    <div class = "similar-price">$${product.price}</div>
                                    <div class = "similar-categories">${product.categories}</div>
                                </div>
                            </div>
                        </a>
                    </div>
                `;
            });
            
            html += `</div>`; 
        } else {
            html += `<p style="text-align:center; padding: 20px;">В этой категории пока нет товаров.</p>`;
        }

        container.innerHTML = html;
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p style="color: red; text-align: center;">Ошибка загрузки товаров.</p>';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    displayCategoryProducts();
    updateCartCount();
});