import { Search } from "lucide-react";

export default function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="input-box">
      <Search size={16} className="input-icon" />
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
