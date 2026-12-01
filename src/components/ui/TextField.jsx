export default function TextField({ label, icon: Icon, hint, ...inputProps }) {
  return (
    <div className="form-field">
      {label && <label className="form-label">{label}</label>}
      <div className="field-box">
        {Icon && <Icon size={16} className="field-icon" />}
        <input {...inputProps} />
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
