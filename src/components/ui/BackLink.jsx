import { ArrowLeft } from "lucide-react";

export default function BackLink({ label = "Back", onClick }) {
  return (
    <button className="back-link" onClick={onClick}>
      <ArrowLeft size={16} /> {label}
    </button>
  );
}
