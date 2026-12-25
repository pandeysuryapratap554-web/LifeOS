(() => {
  const loadingElement = document.querySelector('#dashboard-loading');
  const contentElement = document.querySelector('#dashboard-content');
  const messageElement = document.querySelector('#dashboard-message');
  const nameElement = document.querySelector('#dashboard-name');
  const profileNameElement = document.querySelector('#profile-name');
  const profileEmailElement = document.querySelector('#profile-email');
  const logoutButton = document.querySelector('#logout-button');

  function showMessage(message) {
    messageElement.className = 'form-message is-error';
    messageElement.textContent = message;
  }

  function redirectToLogin(reason) {
    window.LifeOSAuth.clearToken();
    window.location.replace(`/login.html?reason=${reason}`);
  }

  function displayProfile(user) {
    nameElement.textContent = user.name;
    profileNameElement.textContent = user.name;
    profileEmailElement.textContent = user.email;
    loadingElement.hidden = true;
    contentElement.hidden = false;
  }

  async function loadDashboard() {
    const token = window.LifeOSAuth.getToken();

    if (!token) {
      redirectToLogin('login-required');
      return;
    }

    try {
      const data = await window.LifeOSAuth.requestJson('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      displayProfile(data.user);
    } catch (error) {
      if (error.status === 401) {
        redirectToLogin('session-expired');
        return;
      }

      loadingElement.hidden = true;
      showMessage(
        'We could not verify your session right now. Please refresh the page and try again.'
      );
    }
  }

  logoutButton.addEventListener('click', () => {
    window.LifeOSAuth.clearToken();
    window.location.assign('/login.html');
  });

  loadDashboard();
})();
