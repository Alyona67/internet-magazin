function starRating(rating) {
    const percent = (rating / 5) * 100;
    return `
        <div class = "stars-container">
            <div class = "stars-old">★★★★★</div>
            <div class = "stars-new" style = "width: ${percent}%">★★★★★</div>
        </div>
    `;
}

async function displayDeals() {
    const dealsGrid = document.getElementById("deals-cards");
    if (!dealsGrid) return;

    try {
        dealsGrid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; padding: 20px;">Загрузка акций...</p>';
        
        const response = await window.API.getProducts('?on_sale=true');
        const dealsProducts = response.items;

        if (dealsProducts.length === 0) {
            dealsGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center;'>Нет товаров со скидкой</p>";
            return;
        }

        let html = "";

        dealsProducts.forEach(product => {
            const stars = starRating(product.rating);

            const discountPercent = product.oldPrice 
                ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) 
                : 0;

            html += `
                <a href ="card.html?id=${product.id}" class = "deal-card-link">
                    <div class = "deal-card">
                        <div class = "deal-img">
                            <img src = "${product.image}" alt = "${product.title}" class = "deal-image">
                        </div>

                        <h1>${product.title}</h1>

                        <div class = "deal-stars-rating">
                            <div class = "deal-stars">${stars}</div>
                            <div class = "deal-rating">(${product.rating})</div>
                        </div>

                        <div class = "deal-price-categories">
                            <div class = "deal-price">$${product.price}</div>
                            <div class = "deal-categories">${product.categories}</div>
                        </div>
                        
                        ${discountPercent > 0 ? `<div class = "deal-sale">Save ${discountPercent}%</div>` : ''}
                    </div>
                </a>
            `;
        });

        dealsGrid.innerHTML = html;
    } catch (error) {
        console.error(error);
        dealsGrid.innerHTML = '<p style="color: red; text-align: center; grid-column: 1/-1;">Ошибка загрузки акций. Сервер запущен?</p>';
    }
}

document.addEventListener("DOMContentLoaded", displayDeals);