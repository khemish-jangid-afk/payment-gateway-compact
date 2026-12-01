export default function AmountInput({ value, onChange, accent = "#0f172a", placeholder = "0.00" }) {
  return (
    <div className="amount-box">
      <span className="amount-prefix" style={{ color: accent }}>₹</span>
      <input
        type="number"
        min="0"
        step="0.01"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
