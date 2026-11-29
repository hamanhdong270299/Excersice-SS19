const form = document.querySelector('#register-form');
const password = document.querySelector('#password');
const confirmPassword = document.querySelector('#confirm-password');
const email = document.querySelector('#email');
const message = document.querySelector('#form-message');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  message.classList.remove('success');

  if (password.value !== confirmPassword.value) {
    message.textContent = 'Passwords do not match. Please try again.';
    confirmPassword.focus();
    return;
  }

  const newEmail = email.value.trim().toLowerCase();
  const savedEmails = JSON.parse(localStorage.getItem('registeredEmails') || '[]');

  if (savedEmails.includes(newEmail)) {
    message.textContent = 'This email has already been registered.';
    email.focus();
    return;
  }

  savedEmails.push(newEmail);
  localStorage.setItem('registeredEmails', JSON.stringify(savedEmails));
  message.classList.add('success');
  message.textContent = 'Registered successfully!';
});

form.addEventListener('input', () => {
  message.textContent = '';
  message.classList.remove('success');
});
