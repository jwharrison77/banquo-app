/**
 * Cloud sign in for staff (Supabase email codes).
 *
 * Step 1 of cloud saving: sign in only. Nothing here reads or writes
 * Banquo's saved data, and no existing localStorage key is touched.
 * The session is kept under banquo_cloud_session.
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'banquo_cloud_session';
  const PREVIEW_KEY = 'banquo_cloud_preview';

  let client = null;

  function getConfig() {
    const config = global.BANQUO_CLOUD_CONFIG || {};
    return {
      url: String(config.url || '').trim(),
      key: String(config.publishableKey || '').trim()
    };
  }

  function isConfigured() {
    const { url, key } = getConfig();
    return /^https:\/\/\S+$/.test(url) && key.length > 0;
  }

  function isLibraryLoaded() {
    return !!(global.supabase && typeof global.supabase.createClient === 'function');
  }

  function getClient() {
    if (client) return client;
    if (!isConfigured() || !isLibraryLoaded()) return null;
    try {
      const { url, key } = getConfig();
      client = global.supabase.createClient(url, key, {
        auth: {
          storageKey: SESSION_KEY,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
    } catch (error) {
      console.error('cloudAuthService: could not start the sign in service:', error);
      client = null;
    }
    return client;
  }

  function isPreviewOn() {
    try {
      return localStorage.getItem(PREVIEW_KEY) === 'on';
    } catch (error) {
      return false;
    }
  }

  function turnPreviewOn() {
    try {
      localStorage.setItem(PREVIEW_KEY, 'on');
    } catch (error) {
      console.error('cloudAuthService: could not save the preview setting:', error);
    }
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
  }

  function isValidCode(code) {
    return /^\d{6,10}$/.test(String(code || '').trim());
  }

  function friendlyError(error, context) {
    const message = String((error && error.message) || '').toLowerCase();
    const status = error && error.status;
    if (status === 429 || message.includes('rate limit') || message.includes('security purposes')) {
      return 'Too many codes asked for. Wait a minute, then send a new code.';
    }
    if (message.includes('not authorized')) {
      return "This email can't get sign in codes yet. During the preview, only the Banquo team can sign in.";
    }
    if (context === 'verify' && (message.includes('expired') || message.includes('invalid') || message.includes('otp') || message.includes('token'))) {
      return "That code didn't work. Check the numbers, or send a new code.";
    }
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
      return "Banquo couldn't reach the sign in service. Check your internet connection, then try again.";
    }
    return "Sign in didn't work. Wait a minute, then try again.";
  }

  function requireClient() {
    const c = getClient();
    if (!c) throw new Error("Cloud sign in isn't set up for this copy of Banquo.");
    return c;
  }

  async function sendCode(email) {
    const c = requireClient();
    let result;
    try {
      result = await c.auth.signInWithOtp({
        email: normalizeEmail(email),
        options: { shouldCreateUser: true }
      });
    } catch (error) {
      throw new Error(friendlyError(error));
    }
    if (result && result.error) throw new Error(friendlyError(result.error));
  }

  async function verifyCode(email, code) {
    const c = requireClient();
    let result;
    try {
      result = await c.auth.verifyOtp({
        email: normalizeEmail(email),
        token: String(code || '').trim(),
        type: 'email'
      });
    } catch (error) {
      throw new Error(friendlyError(error, 'verify'));
    }
    if (result && result.error) throw new Error(friendlyError(result.error, 'verify'));
    return (result && result.data && result.data.user) || null;
  }

  async function getUser() {
    const c = getClient();
    if (!c) return null;
    try {
      const { data } = await c.auth.getSession();
      return (data && data.session && data.session.user) || null;
    } catch (error) {
      console.error('cloudAuthService: could not read the sign in session:', error);
      return null;
    }
  }

  async function signOut() {
    const c = getClient();
    try {
      if (c) {
        const { error } = await c.auth.signOut({ scope: 'local' });
        if (error) throw error;
      }
    } catch (error) {
      console.error('cloudAuthService: sign out failed, clearing the local session:', error);
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ }
    }
  }

  function onChange(callback) {
    const c = getClient();
    if (!c) return function () {};
    try {
      const { data } = c.auth.onAuthStateChange(function (event, session) {
        callback((session && session.user) || null, event);
      });
      return function () {
        try { data && data.subscription && data.subscription.unsubscribe(); } catch (e) { /* ignore */ }
      };
    } catch (error) {
      console.error('cloudAuthService: could not watch sign in changes:', error);
      return function () {};
    }
  }

  global.cloudAuthService = {
    getClient,
    isConfigured,
    isLibraryLoaded,
    isPreviewOn,
    turnPreviewOn,
    isValidEmail,
    isValidCode,
    normalizeEmail,
    friendlyError,
    sendCode,
    verifyCode,
    getUser,
    signOut,
    onChange
  };
})(window);
