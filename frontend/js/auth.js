(() => {
  const TOKEN_STORAGE_KEY = 'lifeos.authToken';

  async function requestJson(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...options.headers,
      },
    });
    const data = await response.json().catch(() => null);

    if (!response.ok || !data || data.success !== true) {
      const error = new Error(data?.message || 'The request could not be completed.');
      error.status = response.status;
      throw error;
    }

    return data;
  }

  function saveToken(token) {
    if (typeof token !== 'string' || !token) {
      throw new Error('The server did not return a valid session token.');
    }

    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  }

  function clearToken() {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  function getErrorMessage(error, fallbackMessage) {
    if (error && typeof error.status === 'number' && error.message) {
      return error.message;
    }

    return fallbackMessage;
  }

  window.LifeOSAuth = Object.freeze({
    requestJson,
    saveToken,
    getToken,
    clearToken,
    getErrorMessage,
  });
})();
