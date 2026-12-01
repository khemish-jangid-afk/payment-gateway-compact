import { RefreshCw } from "lucide-react";
import useAsync from "../hooks/useAsync";
import { getDeveloper, regenerateApiKey } from "../services/paymentService";
import { ApiKeyCard } from "../components/developer/DeveloperCards";

export default function DeveloperPage() {
  const { data, setData, loading, refresh } = useAsync(getDeveloper);
  if (loading || !data) return <div className="loading">Loading...</div>;
  return (
    <div className="developer">
      <div className="dev-header">
        <div><h1>DEVELOPER PORTAL</h1><p className="dev-subtitle">API AUTHENTICATION</p></div>
        <button className="icon-btn" onClick={refresh} aria-label="Refresh"><RefreshCw size={18} /></button>
      </div>
      <div className="dev-grid"><div className="dev-main"><ApiKeyCard apiKey={data.apiKey} onRegenerate={async () => setData(await regenerateApiKey())} /></div></div>
    </div>
  );
}
