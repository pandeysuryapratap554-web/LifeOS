(() => {
  const loginForm = document.querySelector('#login-form');
  const emailInput = document.querySelector('#login-email');
  const passwordInput = document.querySelector('#login-password');
  const messageElement = document.querySelector('#login-form-message');
  const submitButton = document.querySelector('#login-submit-button');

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
    submitButton.textContent = isSubmitting ? 'Logging in…' : 'Log in';
  }

  function showSessionMessage() {
    const reason = new URLSearchParams(window.location.search).get('reason');

    if (reason === 'session-expired') {
      showMessage('Your session has expired. Please log in again.', 'error');
    } else if (reason === 'login-required') {
      showMessage('Log in to access your dashboard.', 'error');
    }
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessage();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email) {
      showMessage('Enter your email address.', 'error');
      return;
    }

    if (!emailInput.validity.valid) {
      showMessage('Enter a valid email address.', 'error');
      return;
    }

    if (!password) {
      showMessage('Enter your password.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const data = await window.LifeOSAuth.requestJson('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      window.LifeOSAuth.saveToken(data.token);
      window.location.assign('/dashboard.html');
    } catch (error) {
      showMessage(
        window.LifeOSAuth.getErrorMessage(
          error,
          'Unable to log in. Check your connection and try again.'
        ),
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  });

  showSessionMessage();
})();
