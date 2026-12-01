import { isValidApiKey } from "../utils/validators";
import { getDashboard as fetchDashboard, getPayinHistory as fetchPayinHistory, getPayoutHistory as fetchPayoutHistory, getApiCredentials, getSettlements, getWallet, verifyPayoutKey, appRequest } from "./apiClient";
import { getSession } from "../pages/LoginPage";

const delay = (ms) => new Promise((res) => setTimeout(res, ms));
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
  const response = await fetchDashboard(session?.token);
  const dashboard = response.dashboard || {};
  const wallet = dashboard.wallet || {};
  const comparison = dashboard.comparison || {};
  return {
    summary: { availableFunds: wallet.availableBalance ?? 0, lockedFunds: wallet.lockedBalance ?? 0, payoutLimit: session?.client?.payoutSettings?.payoutLimit ?? 0, onHold: dashboard.settlementWallet?.lockedBalance ?? 0, todayPayIn: comparison.today?.payin ?? 0, todayPayout: comparison.today?.payout ?? 0 },
    activity: dashboard.graphs?.payinLast7Days || [],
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
  const response = await fetchPayinHistory(getSession()?.token, { page: 1, limit: 20 });
  const source = response.payments || response.transactions || response.data || response.history || [];
  return (Array.isArray(source) ? source : source.items || source.rows || []).map((item, index) => ({
    ...item, id: item.id || item._id || `payin-${index}`, createdAt: item.createdAt || item.created_at || item.date || item.transactionDate,
    orderId: item.orderId || item.orderID || item.order_id || item.order || item._id || "—",
    amount: Number(item.amount ?? item.payinAmount ?? item.paymentAmount ?? item.grossAmount ?? 0),
    netCredit: Number(item.netCredit ?? item.netAmount ?? item.creditAmount ?? item.settledAmount ?? item.amount ?? 0),
    utr: item.utr || item.utrNumber || item.utrReference || item.transactionId || item.reference,
    status: item.status || item.paymentStatus || item.transactionStatus || "pending",
  }));
};

export const getPayoutLogs = async () => {
  const response = await fetchPayoutHistory(getSession()?.token);
  const source = response.payments || response.payouts || response.data || response.history || [];
  return (Array.isArray(source) ? source : source.items || source.rows || []).map((item, index) => {
    const bank = item.bankAccount || item.bankDetails || item.bank || item.beneficiaryDetails || item.beneficiary || item.account || {};
    return { ...item, id: item.id || item._id || `payout-${index}`, createdAt: item.createdAt || item.created_at || item.date || item.transactionDate,
      orderId: item.orderId || item.orderID || item.order_id || item.payoutId || item.reference || item._id || "—",
      beneficiaryName: item.beneficiaryName || item.beneficiary_name || item.accountHolderName || item.name || bank.accountHolderName || bank.name || "—",
      bankName: item.bankName || item.beneficiaryBankName || item.institution || bank.bankName || bank.institution || bank.name || "—",
      accountNumber: item.accountNumber || item.accountNo || item.bankAccountNumber || item.beneficiaryAccountNumber || bank.accountNumber || bank.accountNo || bank.number || "",
      ifsc: item.ifsc || item.ifscCode || item.bankCode || item.routingCode || bank.ifsc || bank.ifscCode || bank.bankCode || "",
      debitAmount: Number(item.debitAmount ?? item.amount ?? item.payoutAmount ?? item.requestedAmount ?? item.totalAmount ?? item.transferAmount ?? item.debit ?? 0),
      fee: Number(item.fee ?? item.fees ?? item.feeAmount ?? item.charges ?? item.commission ?? 0), status: item.status || item.payoutStatus || item.transactionStatus || "pending" };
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
