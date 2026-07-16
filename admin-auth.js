/* ===================================================================
   HopeBridge — Admin authentication (localStorage based demo)
   NOTE: Demo only. A real deployment must authenticate admins against
   a server with hashed credentials, not a hardcoded pair in JS.
=================================================================== */
const HBAdmin = (function () {
  const ADMIN_SESSION_KEY = "hb_admin_session";

  // Demo credentials — change these before using this anywhere real.
  const DEFAULT_ADMIN = { name: "Site Admin", email: "admin@hopebridge.org", password: "Admin@123" };

  function login(email, password) {
    if (
      email.trim().toLowerCase() === DEFAULT_ADMIN.email &&
      password === DEFAULT_ADMIN.password
    ) {
      localStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ name: DEFAULT_ADMIN.name, email: DEFAULT_ADMIN.email })
      );
      return { ok: true };
    }
    return { ok: false, message: "Incorrect admin email or password." };
  }

  function currentAdmin() {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function logout() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }

  function requireAdminAuth(redirectTo = "admin-login.html") {
    if (!currentAdmin()) {
      window.location.href = redirectTo;
      return null;
    }
    return currentAdmin();
  }

  return { login, logout, currentAdmin, requireAdminAuth, DEFAULT_ADMIN };
})();
