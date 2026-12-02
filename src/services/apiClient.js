// Use same-origin requests in development. Vite proxies /api to the MVC backend,
// which also makes the app work when the frontend is opened through a DevTunnel.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store", ...options, headers: { Accept: "application/json", "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Request failed"); error.details = data; error.status = response.status;
    if (response.status === 401 && !path.includes("/auth/login") && !path.includes("/payout-wallet")) {
      localStorage.removeItem("payment_gateway_session");
      window.location.replace("/login");
    }
    throw error;
  }
  return data;
}
export const login = (email, password) => request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }), credentials: "include" });
export const logout = (token) => request("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` }, credentials: "include" });
const auth = (token) => ({ Authorization: `Bearer ${token}` });
export const getDashboard = (token) => request("/api/divinepay/dashboard", { headers: auth(token) });
export const getPayinHistory = (token, params = {}) => { const query = new URLSearchParams(params).toString(); return request(`/api/divinepay/payin/history${query ? `?${query}` : ""}`, { headers: auth(token) }); };
export const getPayoutHistory = (token, params = {}) => { const query = new URLSearchParams(params).toString(); return request(`/api/divinepay/payout/history${query ? `?${query}` : ""}`, { headers: auth(token) }); };
export const getApiCredentials = (token) => request("/api/divinepay/api-credentials", { headers: auth(token) });
export const getProfile = (token) => request("/api/divinepay/profile", { headers: auth(token) });
export const getBankHistory = (token) => request("/api/divinepay/bank/history", { headers: auth(token) });
export const getWallet = (token) => request("/api/divinepay/wallet", { headers: auth(token) });
export const getSettlements = (token) => request("/api/divinepay/settlements", { headers: auth(token) });
export const verifyPayoutKey = (token, apiKey) => request("/api/divinepay/payout-wallet", { headers: { ...auth(token), "X-API-Key": apiKey, "x-api-key": apiKey } });
const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });
export const appRequest = (path, token, options = {}) => request(`/api/app${path}`, { ...options, headers: { ...authHeaders(token), ...(options.headers || {}) } });
