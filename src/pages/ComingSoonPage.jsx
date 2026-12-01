import { useLocation } from "react-router-dom";
import AlertBox from "../components/ui/AlertBox";

export default function ComingSoonPage() {
  const { pathname } = useLocation();
  return (
    <div className="form-page">
      <h1 className="form-title">Coming Soon</h1>
      <p className="form-subtitle">{pathname}</p>
      <div style={{ marginTop: 28 }}>
        <AlertBox tone="info">This page is not available yet. Content will be added soon.</AlertBox>
      </div>
    </div>
  );
}
