import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import DashboardPage from "./pages/DashboardPage";
import DeveloperPage from "./pages/DeveloperPage";
import PayinPage from "./pages/PayinPage";
import PayoutPage from "./pages/PayoutPage";
import TransferLogsPage from "./pages/TransferLogsPage";
import FundSettlementPage from "./pages/FundSettlementPage";
import ManualPayinPage from "./pages/ManualPayinPage";
import ManualPayoutPage from "./pages/ManualPayoutPage";
import BankAccountsPage from "./pages/BankAccountsPage";
import ConnectBankPage from "./pages/ConnectBankPage";
import ProfilePage from "./pages/ProfilePage";
import ComingSoonPage from "./pages/ComingSoonPage";
import LoginPage, { RegisterPage, isAuthenticated, signOut } from "./pages/LoginPage";

function ProtectedLayout() {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return <MainLayout />;
}

function LogoutPage() {
  signOut();
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="logout" element={<LogoutPage />} />
      <Route element={<ProtectedLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="developer" element={<DeveloperPage />} />
        <Route path="payin" element={<PayinPage />} />
        <Route path="payout" element={<PayoutPage />} />
        <Route path="transfer2w-logs" element={<TransferLogsPage />} />
        <Route path="add-transfer2w" element={<FundSettlementPage />} />
        <Route path="manual-payin" element={<ManualPayinPage />} />
        <Route path="manual-payout" element={<ManualPayoutPage />} />
        <Route path="my-accounts" element={<BankAccountsPage />} />
        <Route path="add-new-bank" element={<ConnectBankPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}
