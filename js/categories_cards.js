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
        console.error("Ошибка при загрузке корзины:", error);
    }
}

async function displayCategories() {
    const categoryCard = document.getElementById('categories-cards');
    if (!categoryCard) return;

    try {
        categoryCard.innerHTML = '<p style="text-align:center; grid-column: 1/-1; padding: 20px;">Загрузка категорий...</p>';

        const categories = await window.API.getCategories();

        let html = '';
        categories.forEach(category => {
            html += `
                <div class = "category-card" onclick = "goToCategory('${category.slug}')">
                    <div class = "category-image">
                        <img src = "${category.image}" alt = "${category.name}" class = "category-img">
                    </div>

                    <div class = "category-card-info">
                        <h3>${category.name}</h3>
                        <p>${category.productCount} product${category.productCount !== 1 ? 's' : ''}</p>
                    </div>
                </div>
            `;
        });

        categoryCard.innerHTML = html;
    } catch (error) {
        console.error(error);
        categoryCard.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: red;">Ошибка загрузки категорий. Сервер запущен?</p>';
    }
}

function goToCategory(categorySlug) {
    window.location.href = `category-products.html?category=${encodeURIComponent(categorySlug)}`;
}

document.addEventListener('DOMContentLoaded', () => {
    displayCategories();
    updateCartCount();
});