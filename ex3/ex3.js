const form = document.querySelector('#login-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const rememberInput = document.querySelector('#remember-me');
const togglePassword = document.querySelector('#toggle-password');
const message = document.querySelector('#login-message');
const rememberKey = 'ex3LoginSession';
const sessionKey = 'ex3CurrentUser';
const homePage = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

// Với tài khoản và mật khẩu cho trước

const demoEmail = 'demo@example.com';
const demoPassword = 'password123';

function getActiveRememberedUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(rememberKey) || 'null');
    if (saved && saved.expiresAt > Date.now()) return saved.email;
    localStorage.removeItem(rememberKey);
  } catch {
    localStorage.removeItem(rememberKey);
  }
  return null;
}

const rememberedUser = getActiveRememberedUser();
if (rememberedUser) {
  sessionStorage.setItem(sessionKey, rememberedUser);
  window.location.replace(homePage);
}

togglePassword.addEventListener('click', () => {
  const showPassword = passwordInput.type === 'password';
  passwordInput.type = showPassword ? 'text' : 'password';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  message.textContent = '';

  const email = emailInput.value.trim().toLowerCase();
  if (!email) {
    message.textContent = 'Please enter your email.';
    emailInput.focus();
    return;
  }

  if (email !== demoEmail || passwordInput.value !== demoPassword) {
    message.textContent = 'Email or password is incorrect.';
    return;
  }

  sessionStorage.setItem(sessionKey, email);
  if (rememberInput.checked) {
    localStorage.setItem(rememberKey, JSON.stringify({
      email,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    }));
  } else {
    localStorage.removeItem(rememberKey);
  }

  window.location.href = homePage;
});

form.addEventListener('input', () => {
  message.textContent = '';
});



