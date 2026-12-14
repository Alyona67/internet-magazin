const API_URL = 'http://localhost:3000/api';

function getToken() {
    return localStorage.getItem('token');
}

async function request(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Что-то пошло не так');
    }
    return data;
}

window.API = {
    getProducts: (params = '') => request(`/products${params}`),
    getCategories: () => request('/categories'),
    
    login: (email, password) => request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    }),
    register: (email, password) => request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    }),

    getCart: () => request('/cart'),
    addToCart: (productId, quantity) => request('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity })
    }),
    removeFromCart: (id) => request(`/cart/items/${id}`, { method: 'DELETE' }),
    applyPromo: (code) => request('/cart/apply-promo', {
        method: 'POST',
        body: JSON.stringify({ code })
    }),
    request: request 
    
};

function updateAuthLink() {
    const loginLink = document.getElementById('login-link');
    const adminLink = document.getElementById('admin-link');
    
    if (loginLink) {
        const token = localStorage.getItem('token');
        if (token) {
            loginLink.textContent = 'Выйти';
            loginLink.href = '#';
            loginLink.onclick = (e) => {
                e.preventDefault();
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'main.html';
            };
        } else {
            loginLink.textContent = 'Войти';
            loginLink.href = 'login.html';
            loginLink.onclick = null;
        }
    }

    if (adminLink) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.role === 'admin') {
            adminLink.style.display = 'inline';
        } else {
            adminLink.style.display = 'none';
        }
    }
}

async function updateGlobalCartCount() {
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
        console.error("Ошибка обновления счетчика:", error);
    }
}

// Скрываем ссылку Admin для обычных пользователей
function updateAdminLink() {
    const adminLink = document.querySelector('a[href="admin.html"]');
    if (!adminLink) return;

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'admin') {
        adminLink.style.display = 'none';
    } else {
        adminLink.style.display = 'inline';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateGlobalCartCount();
    updateAuthLink();
    updateAdminLink();
});

