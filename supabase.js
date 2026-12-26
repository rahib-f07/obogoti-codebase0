// OBOGOTI Supabase Auth & Primary Database Client
(function (global) {
  "use strict";

  const SUPABASE_URL = "https://yxzhnkmlypkqsbnhvhbg.supabase.co";
  const SUPABASE_API_KEY = "sb_publishable_waoWhNqmWpCcZqviU7lhpw_RUlYPyEW";
  const AUTH_STORAGE_KEY = "obogoti_sb_auth_v1";

  function loadAuthSession() {
    try {
      const raw = sessionStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveAuthSession(sess) {
    if (!sess) {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    const serialized = JSON.stringify(sess);
    sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
    localStorage.setItem(AUTH_STORAGE_KEY, serialized);
  }

  function getAccessToken() {
    const sess = loadAuthSession();
    return sess && sess.access_token ? sess.access_token : null;
  }

  async function request(path, { method = "GET", body, headers = {}, useBearer = true } = {}) {
    const reqHeaders = {
      apikey: SUPABASE_API_KEY,
      "Content-Type": "application/json",
      ...headers
    };
    const token = getAccessToken();
    if (useBearer) {
      reqHeaders.Authorization = `Bearer ${token || SUPABASE_API_KEY}`;
    }

    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      data = { message: text };
    }

    if (!res.ok) {
      const errMsg = data?.msg || data?.error_description || data?.message || data?.error || `Supabase request failed (${res.status})`;
      const err = new Error(errMsg);
      err.status = res.status;
      err.payload = data;
      throw err;
    }
    return data;
  }

  const SupabaseClient = {
    url: SUPABASE_URL,

    getSession() {
      return loadAuthSession();
    },

    clearSession() {
      saveAuthSession(null);
    },

    async sendPhoneOtp(phoneE164, metadata) {
      return request("/auth/v1/otp", {
        method: "POST",
        body: {
          phone: phoneE164,
          create_user: true,
          data: metadata || {}
        }
      });
    },

    async verifyPhoneOtp(phoneE164, token) {
      const data = await request("/auth/v1/verify", {
        method: "POST",
        body: {
          phone: phoneE164,
          token: String(token),
          type: "sms"
        }
      });
      if (data && data.access_token) {
        saveAuthSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
          user: data.user
        });
      }
      return data;
    },

    async signInWithPassword(email, password) {
      const data = await request("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: { email, password }
      });
      if (data && data.access_token) {
        saveAuthSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
          user: data.user
        });
      }
      return data;
    },

    async signOut() {
      try {
        if (getAccessToken()) {
          await request("/auth/v1/logout", { method: "POST" });
        }
      } catch (e) {
        // Ignore network/expired token errors on logout
      } finally {
        saveAuthSession(null);
      }
    },

    async refreshSessionIfNeeded() {
      const sess = loadAuthSession();
      if (!sess || !sess.refresh_token) return null;
      const nowSec = Math.floor(Date.now() / 1000);
      if (sess.expires_at && sess.expires_at - 60 > nowSec) return sess;

      try {
        const data = await request("/auth/v1/token?grant_type=refresh_token", {
          method: "POST",
          body: { refresh_token: sess.refresh_token },
          useBearer: false
        });
        if (data && data.access_token) {
          const next = {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
            user: data.user
          };
          saveAuthSession(next);
          return next;
        }
      } catch (e) {
        saveAuthSession(null);
      }
      return null;
    },

    async rpc(fnName, params) {
      await this.refreshSessionIfNeeded();
      return request(`/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
        method: "POST",
        body: params || {}
      });
    },

    async select(table, queryStr = "select=*") {
      await this.refreshSessionIfNeeded();
      return request(`/rest/v1/${encodeURIComponent(table)}?${queryStr}`, {
        method: "GET"
      });
    },

    async insert(table, payload, prefer = "return=representation") {
      await this.refreshSessionIfNeeded();
      return request(`/rest/v1/${encodeURIComponent(table)}`, {
        method: "POST",
        headers: { Prefer: prefer },
        body: payload
      });
    },

    async upsert(table, payload, onConflict = "id") {
      await this.refreshSessionIfNeeded();
      return request(`/rest/v1/${encodeURIComponent(table)}?on_conflict=${encodeURIComponent(onConflict)}`, {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: payload
      });
    },

    async update(table, matchQuery, payload) {
      await this.refreshSessionIfNeeded();
      return request(`/rest/v1/${encodeURIComponent(table)}?${matchQuery}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: payload
      });
    }
  };

  global.SupabaseClient = SupabaseClient;
})(window);
