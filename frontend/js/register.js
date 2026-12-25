(() => {
  const registerForm = document.querySelector('#register-form');
  const nameInput = document.querySelector('#register-name');
  const emailInput = document.querySelector('#register-email');
  const passwordInput = document.querySelector('#register-password');
  const passwordConfirmationInput = document.querySelector(
    '#register-password-confirmation'
  );
  const messageElement = document.querySelector('#register-form-message');
  const submitButton = document.querySelector('#register-submit-button');

  function showMessage(message, type) {
    messageElement.className = `form-message is-${type}`;
    messageElement.textContent = message;
  }

  function clearMessage() {
    messageElement.className = 'form-message';
    messageElement.textContent = '';
  }

  function setSubmitting(isSubmitting) {
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? 'Creating account…' : 'Create account';
  }

  function validateForm(name, email, password, passwordConfirmation) {
    if (!name) {
      return 'Enter your name.';
    }

    if (name.length > 100) {
      return 'Name must be 100 characters or fewer.';
    }

    if (!email) {
      return 'Enter your email address.';
    }

    if (!emailInput.validity.valid) {
      return 'Enter a valid email address.';
    }

    if (!password) {
      return 'Enter a password.';
    }

    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }

    if (password !== passwordConfirmation) {
      return 'Passwords do not match.';
    }

    return '';
  }

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessage();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const passwordConfirmation = passwordConfirmationInput.value;
    const validationMessage = validateForm(
      name,
      email,
      password,
      passwordConfirmation
    );

    if (validationMessage) {
      showMessage(validationMessage, 'error');
      return;
    }

    setSubmitting(true);

    try {
      await window.LifeOSAuth.requestJson('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      registerForm.reset();
      showMessage('Account created. You can now log in.', 'success');
    } catch (error) {
      showMessage(
        window.LifeOSAuth.getErrorMessage(
          error,
          'Unable to create your account. Please try again.'
        ),
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  });
})();
