import { Info, CheckCircle2, AlertCircle } from "lucide-react";

const icons = { info: Info, success: CheckCircle2, error: AlertCircle };

export default function AlertBox({ tone = "info", title, children }) {
  const Icon = icons[tone];
  return (
    <div className={`alert-box ${tone}`}>
      <Icon size={18} />
      <div>
        {title && <strong>{title} </strong>}
        <span>{children}</span>
      </div>
    </div>
  );
}
