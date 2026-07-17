/* ================= DEPRECATED - Use scriptlogin-api.js Instead ================= */
/* This file uses demo/hardcoded data and is no longer maintained. */
/* All login functionality has been moved to scriptlogin-api.js which uses the API */

console.warn("WARNING: scriptlogin.js is deprecated. Please use scriptlogin-api.js instead.");

// Empty stub for backward compatibility
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}
