let isLoginMode = true;

const authTitle = document.getElementById('auth-title');
const authForm = document.getElementById('auth-form');
const authSwitch = document.getElementById('auth-switch');

if (authSwitch) {
    authSwitch.addEventListener('click', () => {
        isLoginMode = !isLoginMode;
        if (isLoginMode) {
            authTitle.textContent = 'Вход в аккаунт';
            authForm.querySelector('button[type="submit"]').textContent = 'Войти';
            authSwitch.textContent = 'Нет аккаунта? Зарегистрироваться';
        } else {
            authTitle.textContent = 'Регистрация';
            authForm.querySelector('button[type="submit"]').textContent = 'Зарегистрироваться';
            authSwitch.textContent = 'Уже есть аккаунт? Войти';
        }
    });
}

if (authForm) {
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            let response;
            if (isLoginMode) {
                response = await window.API.login(email, password);
            } else {
                response = await window.API.register(email, password);
            }

            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));

            window.location.href = 'main.html';
            
        } catch (error) {
            alert('Ошибка: ' + error.message);
        }
    });
}