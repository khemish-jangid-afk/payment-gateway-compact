import { appRequest } from "./apiClient";
import { getProfile as fetchProfile, getBankHistory } from "./apiClient";
import { getSession } from "../pages/LoginPage";
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const token = () => getSession()?.token;

// ----- Fund Settlement -----
export const getAvailableToSettle = async () => {
  await delay(300);
  return null;
};

export const requestSettlement = async (amount) => {
  return appRequest("/settlements", token(), { method: "POST", body: JSON.stringify({ amount }) });
};

// ----- Bank accounts (in-memory store) -----
const bankStore = { accounts: [] };

export const getBankAccounts = async () => {
  const response = await getBankHistory(token());
  const source = response.data || response.accounts || response.banks || response.history || response;
  return (Array.isArray(source) ? source : source.items || source.rows || []).map((account, index) => ({
    ...account,
    id: account.id || account._id || `bank-${index}`,
    beneficiaryName: account.beneficiaryName || account.accountHolderName || account.holderName || account.name || "",
    accountNumber: account.accountNumber || account.accountNo || account.bankAccountNumber || "",
    institution: account.institution || account.bankName || account.bank || "",
    ifsc: account.ifsc || account.ifscCode || account.bankCode || "",
    createdAt: account.createdAt || account.created_at || account.date,
  }));
};

export const addBankAccount = async (data) => {
  return appRequest("/banks", token(), { method: "POST", body: JSON.stringify(data) });
};

// ----- Profile (in-memory store) -----
const profileStore = {
  merchantName: "",
  email: "",
  phone: "00",
  terminalStatus: "",
  verificationStatus: "",
  applicationName: "HIDDEN",
  onboardingDate: "",
  twoFactorEnabled: false,
};

export const getProfile = async () => {
  const response = await fetchProfile(token());
  const profile = response.data || response.profile || response.client || response;
  const kyc = profile.kyc || {};
  return {
    merchantName: profile.companyName || profile.merchantName || profile.name || "",
    email: profile.email || "",
    phone: profile.mobileNumber || profile.phone || "",
    terminalStatus: profile.status || profile.terminalStatus || "",
    verificationStatus: profile.kycStatus || profile.verificationStatus || kyc.status || "",
    applicationName: profile.gameName || profile.applicationName || "UNSET",
    onboardingDate: profile.createdAt || profile.onboardingDate || "",
    twoFactorEnabled: Boolean(profile.twoFactorEnabled || profile.twoFactor?.enabled),
    payinBalance: profile.payinBalance ?? 0,
    payoutBalance: profile.payoutBalance ?? 0,
    paymentCommission: profile.paymentCommission ?? 0,
    paymentCommissionType: profile.paymentCommissionType || "",
    payoutCommission: profile.payoutCommission ?? 0,
    payoutCommissionType: profile.payoutCommissionType || "",
    allowedIps: profile.allowedIps || [],
    agentName: profile.agent?.name || "",
    agentEmail: profile.agent?.email || "",
    rawProfile: profile,
  };
};

export const changePassword = async () => {
  await delay(500);
  return true;
};

export const beginTwoFactorSetup = async () => {
  return { secret: "" };
};

export const verifyTwoFactor = async (code) => {
  return appRequest("/profile/2fa/verify", token(), { method: "POST", body: JSON.stringify({ code }) });
};
