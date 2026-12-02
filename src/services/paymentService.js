import { isValidApiKey } from "../utils/validators";
import { getDashboard as fetchDashboard, getPayinHistory as fetchPayinHistory, getPayoutHistory as fetchPayoutHistory, getApiCredentials, getSettlements, getWallet, verifyPayoutKey, appRequest } from "./apiClient";
import { getSession } from "../pages/LoginPage";

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

const asNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const responseRows = (response, keys) => {
  for (const key of keys) {
    const value = response?.[key];
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.items)) return value.items;
    if (value && Array.isArray(value.rows)) return value.rows;
  }
  return [];
};

// DivinePay history responses are paginated. Keep the server-provided totals,
// but retrieve every page before deriving client-side summaries or exports.
const getAllPages = async (fetchPage, initial = { page: 1, limit: 100 }) => {
  const first = await fetchPage(initial);
  const rows = [...responseRows(first, ["payments", "payouts", "transactions", "data", "history"])]
    .filter((row) => row && typeof row === "object");
  const reportedTotal = Number(first.total ?? first.pagination?.total ?? NaN);
  const reportedLimit = Number(first.limit || first.pagination?.limit || initial.limit || 100);
  const derivedPages = Number.isFinite(reportedTotal) && reportedLimit > 0 ? Math.ceil(reportedTotal / reportedLimit) : 1;
  const reportedPages = Number(first.totalPages || first.pagination?.totalPages || 1);
  const totalPages = Math.max(1, reportedPages, derivedPages);
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchPage({ ...initial, page });
    rows.push(...responseRows(next, ["payments", "payouts", "transactions", "data", "history"]));
  }
  const unique = new Map();
  rows.forEach((row, index) => unique.set(row._id || row.id || row.orderId || `${initial.page}-${index}`, row));
  return { ...first, rows: [...unique.values()], fetchedPages: totalPages, reportedTotal: Number.isFinite(reportedTotal) ? reportedTotal : null };
};

const normalizeStatus = (value) => String(value || "pending").toLowerCase();
const transactionDate = (item) => item.createdAt || item.created_at || item.date || item.transactionDate || item.requestedAt || null;
const dayKey = (value, timeZone = "Asia/Calcutta") => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
};
const buildActivity = (payins, payouts) => {
  const grouped = new Map();
  const add = (rows, type) => rows.forEach((item) => {
    if (normalizeStatus(item.status) !== "success") return;
    const date = dayKey(transactionDate(item));
    if (!date) return;
    const entry = grouped.get(date) || { date, payin: 0, payout: 0 };
    const amount = asNumber(type === "payin" ? item.amount : (item.amount ?? item.requestedAmount));
    if (amount !== null) entry[type] += amount;
    grouped.set(date, entry);
  });
  add(payins, "payin"); add(payouts, "payout");
  return [...grouped.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
};
// ----- Developer (in-memory store) -----
const developerStore = {
  apiKey: "",
  webhookSecret: "",
  webhookUrl: "",
  ips: [],
};

const developerSnapshot = () => ({
  apiKey: developerStore.apiKey,
  webhookSecret: developerStore.webhookSecret,
  webhookUrl: developerStore.webhookUrl,
  ips: [...developerStore.ips],
  endpoints: [
    { id: "payin", label: "COLLECT FUNDS (PAY-IN)", url: "/api/payin/payin/create" },
    { id: "payout", label: "DISBURSE FUNDS (PAYOUT)", url: "/api/payout/create" },
  ],
  status: { uptime: null, latency: null },
});

export const getDashboard = async () => {
  const session = getSession();
  const [response, walletResponse, payinResponse, payoutResponse] = await Promise.all([
    fetchDashboard(session?.token),
    getWallet(session?.token),
    getAllPages((params) => fetchPayinHistory(session?.token, params)),
    getAllPages((params) => fetchPayoutHistory(session?.token, params)),
  ]);
  const dashboard = response.dashboard || {};
  const wallet = walletResponse.wallet || dashboard.wallet || walletResponse || {};
  const comparison = dashboard.comparison || {};
  const today = comparison.today || dashboard.today || {};
  const client = response.client || dashboard.client || session?.client || {};
  const number = (...values) => {
    const value = values.find((item) => item !== undefined && item !== null && item !== "");
    return Number(value || 0);
  };
  const nullableNumber = (...values) => {
    const value = values.find((item) => item !== undefined && item !== null && item !== "");
    return value === undefined ? null : asNumber(value);
  };
  const findField = (object, names) => {
    if (!object || typeof object !== "object") return undefined;
    for (const [key, value] of Object.entries(object)) {
      if (names.includes(key.toLowerCase()) && value !== null && value !== undefined && value !== "") return value;
      if (value && typeof value === "object") { const nested = findField(value, names); if (nested !== undefined) return nested; }
    }
    return undefined;
  };
  const payinRows = payinResponse.rows;
  const payoutRows = payoutResponse.rows;
  const todayKey = dayKey(new Date().toISOString());
  const payinsToday = payinRows.filter((item) => dayKey(transactionDate(item)) === todayKey && normalizeStatus(item.status) === "success").reduce((sum, item) => sum + (asNumber(item.amount) || 0), 0);
  const payoutsToday = payoutRows.filter((item) => dayKey(transactionDate(item)) === todayKey && normalizeStatus(item.status) === "success").reduce((sum, item) => sum + (asNumber(item.amount ?? item.requestedAmount) || 0), 0);
  // The inspected DivinePay dashboard and wallet responses do not expose a
  // payout-limit field. Do not use login/session settings as a substitute.
  const payoutLimit = nullableNumber(
    findField(response, ["payoutlimit", "payout_limit", "payoutlimitamount"]),
    findField(walletResponse, ["payoutlimit", "payout_limit", "payoutlimitamount"]),
  );
  const normalizePoint = (point, index, type) => ({
    date: point.date || point.day || point.label || point.createdAt || point.created_at || `Day ${index + 1}`,
    payin: number(point.payin, point.payIn, point.payinAmount, point.payInAmount, type === "payin" ? point.amount : undefined),
    payout: number(point.payout, point.payOut, point.payoutAmount, point.payOutAmount, type === "payout" ? point.amount : undefined),
  });
  const payinPoints = dashboard.graphs?.payinLast7Days || dashboard.graphs?.payInLast7Days || dashboard.graphs?.payin || [];
  const payoutPoints = dashboard.graphs?.payoutLast7Days || dashboard.graphs?.payOutLast7Days || dashboard.graphs?.payout || [];
  const graphPayins = Array.isArray(dashboard.graphs?.payinLast7Days) ? dashboard.graphs.payinLast7Days : [];
  const graphPayouts = Array.isArray(dashboard.graphs?.payoutLast7Days) ? dashboard.graphs.payoutLast7Days : [];
  const graphDates = [...new Set([...graphPayins, ...graphPayouts].map((point) => point._id || point.date).filter(Boolean))];
  const byDate = (rows, date) => rows.find((point) => (point._id || point.date) === date);
  const activity = graphDates.map((date) => ({ date, payin: asNumber(byDate(graphPayins, date)?.amount) || 0, payout: asNumber(byDate(graphPayouts, date)?.amount) || 0 }));
  return {
    summary: { availableFunds: number(wallet.availableBalance, wallet.available, wallet.availableFunds, wallet.balance), lockedFunds: number(wallet.lockedBalance, wallet.locked, wallet.lockedFunds), payoutLimit, onHold: number(dashboard.settlementWallet?.lockedBalance, dashboard.settlementWallet?.locked, dashboard.onHold, findField(walletResponse, ["onhold", "holdbalance", "lockedbalance"])), todayPayIn: payinRows.length ? payinsToday : number(today.payin, today.payIn, today.payinAmount, today.payInAmount, comparison.payinToday), todayPayout: payoutRows.length ? payoutsToday : number(today.payout, today.payOut, today.payoutAmount, today.payOutAmount, comparison.payoutToday) },
    activity,
    transactions: (dashboard.recentTransactions || []).map((transaction) => ({ ref: transaction.orderId || transaction._id, type: transaction.type, amount: transaction.amount, status: transaction.status, date: transaction.createdAt })),
  };
};

export const getDeveloper = async () => {
  const data = await getApiCredentials(getSession()?.token);
  return { ...data, apiKey: data.apiKey || data.key || data.clientApiKey || "", webhookSecret: data.webhookSecret || "", webhookUrl: data.webhookUrl || "", ips: data.ips || [], endpoints: data.endpoints || [], status: data.status || { uptime: null, latency: null } };
};

export const regenerateApiKey = async () => {
  return getApiCredentials(getSession()?.token);
};

export const saveWebhookUrl = async (url) => {
  return appRequest("/developer", getSession()?.token, { method: "PATCH", body: JSON.stringify({ webhookUrl: url }) });
};

export const addIp = async (ip) => {
  return appRequest("/developer", getSession()?.token, { method: "PATCH", body: JSON.stringify({ ip }) });
};

export const removeIp = async (ip) => {
  return appRequest(`/developer/ip/${encodeURIComponent(ip)}`, getSession()?.token, { method: "DELETE" });
};

// ----- Logs -----
export const getPayinLogs = async () => {
  const response = await getAllPages((params) => fetchPayinHistory(getSession()?.token, params), { page: 1, limit: 100 });
  return response.rows.map((item, index) => ({
    ...item, id: item._id || item.id || item.orderId || `payin-${index}`, createdAt: transactionDate(item),
    orderId: item.orderId || item.orderID || item.order_id || item.order || item._id || "—",
    amount: asNumber(item.amount),
    charge: asNumber(item.charge),
    commission: asNumber(item.agentCommission),
    netCredit: asNumber(item.netAmount),
    utr: item.utr,
    status: normalizeStatus(item.status),
  }));
};

export const getPayoutLogs = async () => {
  const response = await getAllPages((params) => fetchPayoutHistory(getSession()?.token, params), { page: 1, limit: 100 });
  return response.rows.map((item, index) => {
    const bank = item.bankAccount || item.bankDetails || item.bank || item.beneficiaryDetails || item.beneficiary || item.account || {};
    return { ...item, id: item._id || item.id || item.orderId || `payout-${index}`, createdAt: transactionDate(item),
      orderId: item.orderId || item.orderID || item.order_id || item.payoutId || item.reference || item._id || "—",
      beneficiaryName: item.beneficiaryName || item.beneficiary_name || item.accountHolderName || item.name || bank.accountHolderName || bank.name || "—",
      bankName: item.bankName || item.beneficiaryBankName || item.institution || bank.bankName || bank.institution || bank.name || "—",
      accountNumber: item.accountNumber || item.accountNo || item.bankAccountNumber || item.beneficiaryAccountNumber || bank.accountNumber || bank.accountNo || bank.number || "",
      ifsc: item.ifsc || item.ifscCode || item.bankCode || item.routingCode || bank.ifsc || bank.ifscCode || bank.bankCode || "",
      debitAmount: asNumber(item.amount ?? item.requestedAmount),
      fee: asNumber(item.charge ?? item.fee), status: normalizeStatus(item.status) };
  });
};

export const getSettlementLogs = async () => {
  const [settlementResponse, walletResponse] = await Promise.all([getSettlements(getSession()?.token), getWallet(getSession()?.token)]);
  const wallet = walletResponse.wallet || walletResponse;
  const source = settlementResponse.settlements || settlementResponse.data || settlementResponse.history || settlementResponse;
  const rows = (Array.isArray(source) ? source : source.items || source.rows || []).map((item, index) => ({
    ...item,
    id: item.id || item._id || item.settlementId || `settlement-${index}`,
    createdAt: item.createdAt || item.created_at || item.requestedAt || item.approvedAt || item.date,
    requestAmount: Number(item.requestAmount ?? item.amount ?? item.requestedAmount ?? 0),
    settledAmount: Number(item.settledAmount ?? item.usedAmount ?? item.paidAmount ?? item.settlementAmount ?? 0),
    status: item.status || item.settlementStatus || item.approvalStatus || "pending",
  }));
  return { summary: { walletBalance: wallet.totalBalance ?? wallet.balance ?? 0, availableForSettlement: wallet.availableBalance ?? 0, pendingClearance: wallet.lockedBalance ?? 0 }, rows };
};

// ----- Manual Pay-In -----
export const getManualApiKey = async () => {
  await delay(200);
  return "";
};

export const createPaymentLink = async (amount) => {
  return appRequest("/payment-links", getSession()?.token, { method: "POST", body: JSON.stringify({ amount }) });
};

// ----- Manual Pay-Out -----
export const verifyPayoutApiKey = async (apiKey) => {
  const normalizedKey = apiKey.trim();
  if (!isValidApiKey(normalizedKey)) return null;
  const response = await verifyPayoutKey(getSession()?.token, normalizedKey);
  const wallet = response.wallet || response;
  const rawAccounts = response.accounts || response.bankAccounts || wallet.accounts || [];
  return {
    available: Number(wallet.availableBalance ?? wallet.available ?? wallet.availableFunds ?? wallet.balance ?? 0),
    locked: Number(wallet.lockedBalance ?? wallet.locked ?? wallet.lockedFunds ?? 0),
    accounts: rawAccounts.map((account, index) => ({
      id: account.id || account._id || account.accountId || `account-${index}`,
      beneficiaryName: account.beneficiaryName || account.accountHolderName || account.name || account.holderName || "",
      accountNumber: account.accountNumber || account.accountNo || account.bankAccountNumber || "",
      ifsc: account.ifsc || account.ifscCode || account.bankCode || "",
      institution: account.institution || account.bankName || account.bank || "Bank account",
    })),
  };
};

export const initiatePayout = async (payload) => {
  return appRequest("/payouts", getSession()?.token, { method: "POST", body: JSON.stringify(payload) });
};
