/**
 * Behlam Frontend API Client + Auth Session Manager
 */
(function (global) {
  const TOKEN_KEY = 'behlam_auth_token';
  const USER_KEY = 'behlam_auth_user';

  const config = Object.assign(
    {
      API_BASE_URL: '/api',
      TIMEOUT_MS: 8000
    },
    global.BEHLAM_CONFIG || {}
  );

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignore
    }
  }

  async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.TIMEOUT_MS);
    const token = getToken();

    try {
      const response = await fetch(`${config.API_BASE_URL}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {})
        },
        signal: controller.signal,
        ...options
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json()
        : null;

      if (!response.ok) {
        const err = new Error(
          (data && (data.message || data.error)) || `Request failed (${response.status})`
        );
        err.status = response.status;
        throw err;
      }

      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  global.BehlamAPI = {
    getBaseUrl: () => config.API_BASE_URL,
    getToken,
    getUser,
    setSession,
    clearSession,

    fetchAuthConfig() {
      return request('/auth/config', { method: 'GET' });
    },

    async register(name, email, password) {
      const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      setSession(data.token, data.user);
      return data;
    },

    async login(email, password) {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setSession(data.token, data.user);
      return data;
    },

    async googleLogin(payload) {
      const data = await request('/auth/google', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setSession(data.token, data.user);
      return data;
    },

    fetchMe() {
      return request('/auth/me', { method: 'GET' });
    },

    fetchMenu() {
      return request('/menu', { method: 'GET' });
    },

    fetchTestimonials() {
      return request('/testimonials', { method: 'GET' });
    },

    submitOrder(payload) {
      return request('/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },

    subscribeNewsletter(email) {
      return request('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
    }
  };
})(window);
