export const isValidIPv4 = (ip) => {
  const parts = ip.trim().split(".");
  return parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255);
};

export const isValidApiKey = (key = "") => /^sk_live_[A-Za-z0-9]{16,}$/.test(key.trim());

export const validatePayinAmount = (amount) =>
  !amount || amount <= 0 ? "Amount must be greater than INR 0" : "";

export const validateSettlementAmount = (amount, available) => {
  if (!amount || amount <= 0) return "Amount must be greater than INR 0";
  if (amount > available) return "Amount cannot exceed the available balance";
  return "";
};

export const validatePayoutForm = (form, available) => {
  if (!form.beneficiaryName.trim()) return "Please enter the beneficiary name";
  if (!/^\d{6,20}$/.test(form.accountNumber.trim())) return "Enter a valid account number (6-20 digits)";
  if (!/^[A-Za-z0-9]{6,15}$/.test(form.ifsc.trim())) return "Enter a valid IFSC / bank code";
  const amt = Number(form.amount) || 0;
  if (amt <= 0) return "Amount must be greater than INR 0";
  if (amt > available) return "Amount cannot exceed the available funds";
  return "";
};

export const validateBankForm = (f) => {
  if (!f.beneficiaryName.trim()) return "Please enter the beneficiary name";
  if (!f.institution.trim()) return "Please enter the institution name";
  if (!/^\d{6,20}$/.test(f.accountNumber)) return "Enter a valid account number (6-20 digits)";
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifsc.trim())) return "Enter a valid IFSC (e.g. ABCD0123456)";
  return "";
};

export const validatePasswordChange = ({ currentPassword, newPassword, confirmPassword }) => {
  if (!currentPassword || !newPassword || !confirmPassword) return "Please complete all fields";
  if (newPassword.length < 8) return "New password must be at least 8 characters long";
  if (newPassword !== confirmPassword) return "The new password and confirmation do not match";
  if (newPassword === currentPassword) return "New password must be different from the current password";
  return "";
};

export const isValidOtp = (code = "") => /^\d{6}$/.test(code.trim());
