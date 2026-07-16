/* ===================================================================
   HopeBridge — Mock authentication layer (localStorage based)
   NOTE: This is a client-side demo only. A real app must verify
   credentials and hash passwords on a server.
=================================================================== */
const HB = (function () {
  const USERS_KEY = "hb_users";
  const SESSION_KEY = "hb_session";

  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function findUser(email) {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  function register({ name, email, phone, password, role }) {
    if (findUser(email)) {
      return { ok: false, message: "An account with that email already exists." };
    }
    const users = getUsers();
    const user = {
      id: "u_" + Date.now(),
      name, email, phone, password, role,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    saveUsers(users);
    setSession(user);
    return { ok: true, user };
  }

  function login(email, password) {
    const user = findUser(email);
    if (!user || user.password !== password) {
      return { ok: false, message: "Incorrect email or password." };
    }
    if (user.status === "suspended") {
      return { ok: false, message: "This account has been suspended. Please contact support." };
    }
    setSession(user);
    return { ok: true, user };
  }

  /* ---- Admin-facing helpers: read all users, update a user's status ---- */
  function getAllUsers() {
    // Never expose raw passwords beyond this module's own use
    return getUsers().map(({ password, ...safe }) => safe);
  }

  function setUserStatus(email, status) {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return false;
    user.status = status;
    saveUsers(users);
    return true;
  }

  function setSession(user) {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role })
    );
  }

  function currentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function initials(name) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(n => n[0].toUpperCase())
      .join("");
  }

  function requireAuth(redirectTo = "login.html") {
    if (!currentUser()) {
      window.location.href = redirectTo;
      return null;
    }
    return currentUser();
  }

  return {
    register, login, logout, currentUser, initials, requireAuth,
    getAllUsers, setUserStatus,
  };
})();
