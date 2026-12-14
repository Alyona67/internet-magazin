// Функция для отрисовки звездочек
function starRating(rating) {
    const percent = (rating / 5) * 100;
    return `
        <div class = "stars-container">
            <div class = "stars-old">★★★★★</div>
            <div class = "stars-new" style = "width: ${percent}%">★★★★★</div>
        </div>
    `;
}

// Функция для отрисовки одной карточки товара
function renderProductCard(product) {
    const stars = starRating(product.rating);
    
    return `
        <div class = "filter-product-card">
            <a href="card.html?id=${product.id}" class = "filter-product-card-link">
                <div class = "filter-product-img">
                    <img src = "${product.image}" alt = "${product.title}" class = "filter-product-image">
                </div>

                <h3>${product.title}</h3>

                <div class = "filter-product-rating">
                    ${stars}
                    <p>(${product.rating})</p>
                </div>

                <div class = "filter-product-price-category">
                    <p class = "filter-new-price">$${product.price}</p>
                    <p class = "filter-product-category">${product.categories}</p>
                </div>
            </a>
        </div>
    `;
}

// Главная функция загрузки и фильтрации (теперь она асинхронная)
async function filterAndSortProducts() {
    const allProduct = document.getElementById('filters-all-products');
    const productCountElement = document.getElementById('product-count');
    
    // 1. Собираем параметры фильтров
    const selectedRatings = Array.from(document.querySelectorAll('input[name="rating"]:checked')).map(cb => parseInt(cb.value));
    const minRating = selectedRatings.length > 0 ? Math.min(...selectedRatings) : 0;
    
    const minVal = parseInt(sliderMin.value);
    const maxVal = parseInt(sliderMax.value);
    const sortValue = document.getElementById('panel').value;
    
    // Собираем поиск, если он есть
    const searchInput = document.getElementById('search-input');
    const searchValue = searchInput ? searchInput.value : '';
    
    // 2. Переводим сортировку фронта в формат бэкенда
    let sortBy = 'createdAt';
    let order = 'desc';
    if (sortValue === 'name-a-z') { sortBy = 'title'; order = 'asc'; }
    if (sortValue === 'name-z-a') { sortBy = 'title'; order = 'desc'; }
    if (sortValue === 'price-low-high') { sortBy = 'price'; order = 'asc'; }
    if (sortValue === 'price-high-low') { sortBy = 'price'; order = 'desc'; }

    // 3. Формируем URL
    const query = `?min_price=${minVal}&max_price=${maxVal}&min_rating=${minRating}&sort_by=${sortBy}&order=${order}&search=${searchValue}`;

    try {
        // Показываем загрузку
        allProduct.innerHTML = '<p style="text-align:center; grid-column: 1/-1; padding: 20px;">Загрузка...</p>';
        
        // 4. ДЕЛАЕМ ЗАПРОС К БЭКЕНДУ
        const response = await window.API.getProducts(query);
        
        // 5. Обновляем счетчик
        if (productCountElement) {
            productCountElement.textContent = `${response.meta.total_items} products`;
        }

        if (response.items.length === 0) {
            allProduct.innerHTML = `
                <div class = "no-products-found">
                    <h3>No products found</h3>
                    <p>Try adjusting your filters</p>
                </div>
            `;
            return;
        }
        
        // 6. Отрисовываем товары
        let html = '';
        response.items.forEach(product => {
            html += renderProductCard(product);
        });
        
        allProduct.innerHTML = html;

    } catch (error) {
        console.error(error);
        allProduct.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: red;">Ошибка загрузки. Сервер запущен?</p>';
    }
}

// --- Логика работы ползунков и фильтров ---

const sliderMin = document.getElementById('sliderMin');
const sliderMax = document.getElementById('sliderMax');
const minPrice = document.getElementById('minPrice');
const maxPrice = document.getElementById('maxPrice');
const sliderTrack = document.querySelector('.slider-track');

function updateSliderColor(minVal, maxVal) {
    if (!sliderTrack) return;
    const minPercent = (minVal / 3000) * 100;
    const maxPercent = (maxVal / 3000) * 100;
    sliderTrack.style.background = `linear-gradient(to right, 
        #f9f9f9 0%, 
        #f9f9f9 ${minPercent}%, 
        #252525 ${minPercent}%, 
        #252525 ${maxPercent}%, 
        #f9f9f9 ${maxPercent}%, 
        #f9f9f9 100%)`;
}

function updatePriceRange() {
    let minValue = parseInt(sliderMin.value);
    let maxValue = parseInt(sliderMax.value);
    
    if (minValue > maxValue) {
        sliderMin.value = maxValue;
        sliderMax.value = minValue;
        minPrice.textContent = maxValue;
        maxPrice.textContent = minValue;
        minValue = maxValue;
        maxValue = minValue;
    } else {
        minPrice.textContent = minValue;
        maxPrice.textContent = maxValue;
    }
    
    updateSliderColor(minValue, maxValue);
    filterAndSortProducts();  
}

function initSlider() {
    updateSliderColor(0, 3000);
}

function handleTrackClick(event) {
    const track = document.querySelector('.slider-track');
    const priceSlider = document.querySelector('.price-slider');
    if (!track || !priceSlider) return;
    
    const rect = track.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const trackWidth = rect.width;
    const clickValue = Math.round((clickX / trackWidth) * 3000);
    
    let minVal = parseInt(sliderMin.value);
    let maxVal = parseInt(sliderMax.value);
    const distToMin = Math.abs(clickValue - minVal);
    const distToMax = Math.abs(clickValue - maxVal);
    
    if (distToMin <= distToMax) {
        if (clickValue < maxVal) { sliderMin.value = clickValue; } 
        else { sliderMin.value = maxVal - 1; }
    } else {
        if (clickValue > minVal) { sliderMax.value = clickValue; } 
        else { sliderMax.value = minVal + 1; }
    }
    
    minPrice.textContent = sliderMin.value;
    maxPrice.textContent = sliderMax.value;
    updateSliderColor(parseInt(sliderMin.value), parseInt(sliderMax.value));
    filterAndSortProducts();
}

function clearFilters() {
    document.querySelectorAll('input[name="rating"]').forEach(cb => cb.checked = false);
    sliderMin.value = 0;
    sliderMax.value = 3000;
    minPrice.textContent = 0;
    maxPrice.textContent = 3000;
    updateSliderColor(0, 3000);
    filterAndSortProducts();
}

function init() {
    if (sliderMin) sliderMin.addEventListener('input', updatePriceRange);
    if (sliderMax) sliderMax.addEventListener('input', updatePriceRange);
    
    document.querySelectorAll('input[name="rating"]').forEach(cb => {
        cb.addEventListener('change', filterAndSortProducts);
    });
    
    const sortSelect = document.getElementById('panel');
    if (sortSelect) sortSelect.addEventListener('change', filterAndSortProducts);

    // Добавляем поиск по нажатию на лупу
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            filterAndSortProducts();
        });
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                filterAndSortProducts();
            }
        });
    }
    
    // Первый запуск
    filterAndSortProducts();
}

document.addEventListener('DOMContentLoaded', () => {
    init();
    initSlider();
    if (sliderTrack) sliderTrack.addEventListener('click', handleTrackClick);
});