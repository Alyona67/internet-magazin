async function loadProducts() {
    const container = document.getElementById('admin-products-list');
    if (!container) return;

    try {
        container.innerHTML = '<p style="text-align:center; padding: 20px;">Загрузка товаров...</p>';
        
        const response = await window.API.getProducts('?limit=100'); 
        const products = response.items;

        if (products.length === 0) {
            container.innerHTML = '<p style="text-align:center; padding: 20px;">Товаров пока нет.</p>';
            return;
        }

        let html = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Picture</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Category</th>
                        <th>Remaining</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        products.forEach(product => {
            html += `
                <tr>
                    <td>${product.id}</td>
                    <td><img src="${product.image}" alt="${product.title}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                    <td>${product.title}</td>
                    <td>$${product.price}</td>
                    <td>${product.categories}</td>
                    <td>${product.stockQuantity}</td>
                    <td>
                        <button class="admin-btn-edit" onclick="editProduct(${product.id})" style="border: 1px solid #2445ff; color: #2445ff; background: none; padding: 5px 12px; border-radius: 5px; cursor: pointer; font-size: 0.8rem; font-family: 'Noto Sans', sans-serif;">Edit</button>
                        <button class="admin-btn-delete" onclick="deleteProduct(${product.id})" style="border: 1px solid #ed1313; color: #ed1313; background: none; padding: 5px 12px; border-radius: 5px; cursor: pointer; font-size: 0.8rem; font-family: 'Noto Sans', sans-serif; margin-left: 5px;">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;

    } catch (error) {
        console.error(error);
        container.innerHTML = '<p style="color: red; text-align: center;">Ошибка загрузки товаров.</p>';
    }
}

async function loadCategories() {
    try {
        const categories = await window.API.getCategories();
        const select = document.getElementById('categoryId');
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id; 
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
    }
}

function showNotification(title, message) {
    const modal = document.getElementById('notificationModal');
    if (!modal) return;
    
    document.getElementById('notificationTitle').textContent = title;
    document.getElementById('notificationMessage').textContent = message;
    modal.style.display = 'flex';
    
    const closeModal = () => modal.style.display = 'none';
    document.getElementById('closeNotificationModal').onclick = closeModal;
    document.getElementById('notificationOkBtn').onclick = closeModal;
}

document.getElementById('addProductBtn').addEventListener('click', () => {
    document.getElementById('modalTitle').textContent = 'Add item';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').style.display = 'flex';
});

document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('productModal').style.display = 'none';
});

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId = document.getElementById('productId').value;
    
    const data = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        oldPrice: document.getElementById('oldPrice').value ? parseFloat(document.getElementById('oldPrice').value) : null,
        stockQuantity: parseInt(document.getElementById('stockQuantity').value),
        categoryId: parseInt(document.getElementById('categoryId').value),
        images: document.getElementById('images').value.split(',').map(s => s.trim()),
        keyHighlights: document.getElementById('keyHighlights').value ? JSON.parse(document.getElementById('keyHighlights').value) : {},
        specifications: document.getElementById('specifications').value ? JSON.parse(document.getElementById('specifications').value) : {},
    };

    try {
        if (productId) {
            await window.API.request(`/products/${productId}`, {
                method: 'PATCH',
                body: JSON.stringify(data)
            });
            showNotification('Успех', 'Товар успешно обновлен!');
        } else {
            await window.API.request('/products', {
                method: 'POST',
                body: JSON.stringify(data)
            });
            showNotification('Успех', 'Товар успешно создан!');
        }

        document.getElementById('productModal').style.display = 'none';
        loadProducts(); 
    } catch (error) {
        showNotification('Ошибка', error.message);
    }
});

async function editProduct(id) {
    try {
        const product = await window.API.getProducts('/' + id);
        
        document.getElementById('modalTitle').textContent = 'Edit product';
        document.getElementById('productId').value = product.id;
        document.getElementById('title').value = product.title;
        document.getElementById('description').value = product.description;
        document.getElementById('price').value = product.price;
        document.getElementById('oldPrice').value = product.oldPrice || '';
        document.getElementById('stockQuantity').value = product.stockQuantity;
        document.getElementById('images').value = product.images.join(', ');
        document.getElementById('keyHighlights').value = JSON.stringify(product.keyHighlights);
        document.getElementById('specifications').value = JSON.stringify(product.specifications);

        const categories = await window.API.getCategories();
        const cat = categories.find(c => c.slug === product.categories);
        if (cat) document.getElementById('categoryId').value = cat.id;

        document.getElementById('productModal').style.display = 'flex';
    } catch (error) {
        showNotification('Ошибка', 'Не удалось загрузить товар: ' + error.message);
    }
}

function deleteProduct(id) {
    const modal = document.getElementById('confirmDeleteModal');
    if (!modal) {
        if (!confirm('Вы уверены, что хотите удалить товар?')) return;
        performDelete(id);
        return;
    }

    modal.style.display = 'flex';

    const closeModal = () => modal.style.display = 'none';

    document.getElementById('closeConfirmModal').onclick = closeModal;
    document.getElementById('cancelDeleteBtn').onclick = closeModal;

    document.getElementById('confirmDeleteBtn').onclick = async () => {
        closeModal();
        await performDelete(id);
    };
}

async function performDelete(id) {
    try {
        await window.API.request(`/products/${id}`, {
            method: 'DELETE'
        });
        showNotification('Успех', 'Товар успешно удален!');
        loadProducts();
    } catch (error) {
        showNotification('Ошибка', error.message);
    }
}

window.editProduct = editProduct;
window.deleteProduct = deleteProduct;

document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProducts();
});