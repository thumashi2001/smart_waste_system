import { NavLink, useLocation } from "react-router-dom";
import "./PaymentSuccessPage.css";

export default function PaymentSuccessPage() {
  const { state } = useLocation() || {};
  const amount = state?.amount ?? 0;
  const method = (state?.method || "Card").toUpperCase?.() || "CARD";
  const id = state?.id ?? "—";

  return (
    <div className="success-wrap">
      <NavLink className="success-close" to="/payment" aria-label="Close">×</NavLink>

      <div className="success-card" role="status" aria-live="polite">
        <div className="success-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="40" height="40">
            <circle cx="12" cy="12" r="11" fill="currentColor" opacity="0.15"/>
            <path d="M7 12.5l3 3 7-7"
              stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h1 className="success-title">Payment Successful 🎉</h1>
        <p className="success-sub">Your payment has been processed. Thank you!</p>

        <div className="success-details">
          <div><span>Payment ID</span><strong>{id}</strong></div>
          <div><span>Method</span><strong>{method}</strong></div>
          <div>
            <span>Amount</span>
            <strong>₹{Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
          </div>
        </div>

        <div className="success-actions">
          <NavLink to="/" className="success-btn success-btn--primary">Continue</NavLink>
          <NavLink to="/payment" className="success-btn success-btn--ghost">Make another payment</NavLink>
        </div>
      </div>
    </div>
  );
}
