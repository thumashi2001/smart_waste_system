/**
 * PaymentPage (SOLID edition)
 * - SRP/OCP/LSP/DIP/ISP as in your current file
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";           // ✅ add this
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import "../styles/PaymentPage.css";

/* ============== PORT + MOCK SERVICE (kept local) ============== */
class MockPaymentService {
  async createIntent(payload) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      status: "ok",
      gateway: "mock",
      id: "pay_" + Math.random().toString(36).slice(2),
      ...payload,
    };
  }
}

/* =================== VALIDATION HELPERS =================== */
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");
const isCardNumber = (v) =>
  /^\d{12,19}$/.test(String(v || "").replace(/\s+/g, ""));
const isExpiry = (v) => /^\d{2}\/\d{2}$/.test(v || "");
const isCVV = (v) => /^\d{3,4}$/.test(v || "");
const isUPI = (v) => /^[\w.\-]+@[\w\-]+$/.test(v || "");

/* ====================== INITIAL STATE ====================== */
const initialBilling = {
  fullName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postal: "",
  country: "",
};
const initialCard = { number: "", expiry: "", cvv: "", nameOnCard: "" };

/* ========================== HOOK ========================== */
function usePayment(service, initialAmount = 1250.0) {
  const [method, setMethod] = useState("card");
  const [amount] = useState(initialAmount);

  const [billing, setBilling] = useState(initialBilling);
  const [card, setCard] = useState(initialCard);
  const [upi, setUpi] = useState({ vpa: "" });
  const [wallet, setWallet] = useState({ provider: "", id: "" });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const setBillingField = (k) => (v) => setBilling((p) => ({ ...p, [k]: v }));
  const setCardField = (k) => (v) => setCard((p) => ({ ...p, [k]: v }));
  const setUpiField = (k) => (v) => setUpi((p) => ({ ...p, [k]: v }));
  const setWalletField = (k) => (v) => setWallet((p) => ({ ...p, [k]: v }));

  function validate() {
    const e = {};
    if (!billing.fullName.trim()) e.fullName = "Full name is required.";
    if (!isEmail(billing.email)) e.email = "Valid email is required.";
    if (!billing.phone.trim()) e.phone = "Phone is required.";
    if (!billing.address1.trim()) e.address1 = "Address line 1 is required.";
    if (!billing.city.trim()) e.city = "City is required.";
    if (!billing.state.trim()) e.state = "State is required.";
    if (!billing.postal.trim()) e.postal = "Postal code is required.";
    if (!billing.country.trim()) e.country = "Country is required.";

    if (method === "card") {
      if (!isCardNumber(card.number))
        e.cardNumber = "Enter a valid card number (12–19 digits).";
      if (!isExpiry(card.expiry)) e.expiry = "Use MM/YY format.";
      if (!isCVV(card.cvv)) e.cvv = "CVV must be 3–4 digits.";
      if (!card.nameOnCard.trim())
        e.nameOnCard = "Name on card is required.";
    } else if (method === "upi") {
      if (!isUPI(upi.vpa)) e.vpa = "Enter a valid UPI ID (e.g., name@bank).";
    } else if (method === "wallet") {
      if (!wallet.provider.trim()) e.provider = "Select a wallet provider.";
      if (!wallet.id.trim()) e.walletId = "Enter your wallet ID/phone.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) return { ok: false, errors };
    const payload = {
      amount,
      method,
      billing,
      details: method === "card" ? card : method === "upi" ? upi : wallet,
    };
    setSubmitting(true);
    try {
      const res = await service.createIntent(payload);
      return { ok: true, data: res };
    } finally {
      setSubmitting(false);
    }
  }

  return {
    method,
    amount,
    billing,
    card,
    upi,
    wallet,
    errors,
    submitting,
    setMethod,
    setBillingField,
    setCardField,
    setUpiField,
    setWalletField,
    submit,
  };
}

/* ==================== PRESENTATIONAL BITS ==================== */
function MethodSelector({ method, onChange }) {
  return (
    <Card title="Select Payment Method">
      <div className="methods">
        {[
          { key: "card", label: "Credit/Debit Card", icon: "💳" },
          { key: "upi", label: "UPI", icon: "📱" },
          { key: "wallet", label: "Wallet", icon: "👛" },
        ].map((m) => (
          <label
            key={m.key}
            className={`method ${method === m.key ? "active" : ""}`}
          >
            <input
              type="radio"
              name="pm"
              value={m.key}
              checked={method === m.key}
              onChange={(e) => onChange(e.target.value)}
            />
            <span className="m-ico">{m.icon}</span>
            <span>{m.label}</span>
          </label>
        ))}
      </div>
    </Card>
  );
}

function FormField({ label, type = "text", value, onChange, error, placeholder, full = false }) {
  return (
    <div className={`ff ${full ? "ff-full" : ""}`}>
      <label className="ff-label">{label}</label>
      <input
        className={`ff-input ${error ? "ff-input-error" : ""}`}
        type={type}
        value={value}
        placeholder={placeholder || label}
        onChange={(e) => onChange(e.target.value)}
      />
      {error ? <div className="ff-msg">{error}</div> : null}
    </div>
  );
}

function BillingForm({ billing, setField, errors }) {
  return (
    <Card title="Billing Details">
      <div className="grid-2 gap-12">
        <FormField label="Full Name" value={billing.fullName} onChange={setField("fullName")} error={errors.fullName} />
        <FormField label="Email" type="email" value={billing.email} onChange={setField("email")} error={errors.email} />
        <FormField label="Phone" type="tel" value={billing.phone} onChange={setField("phone")} error={errors.phone} />
        <FormField label="Country" value={billing.country} onChange={setField("country")} error={errors.country} />
        <FormField label="Address Line 1" value={billing.address1} onChange={setField("address1")} error={errors.address1} full />
        <FormField label="Address Line 2 (optional)" value={billing.address2} onChange={setField("address2")} full />
        <FormField label="City" value={billing.city} onChange={setField("city")} error={errors.city} />
        <FormField label="State/Province" value={billing.state} onChange={setField("state")} error={errors.state} />
        <FormField label="Postal Code" value={billing.postal} onChange={setField("postal")} error={errors.postal} />
      </div>
    </Card>
  );
}

function CardForm({ card, setField, errors }) {
  return (
    <Card title="Card Details">
      <div className="grid-2 gap-12">
        <FormField label="Card Number" value={card.number} onChange={setField("number")} error={errors.cardNumber} placeholder="16-digit number" full />
        <FormField label="Name on Card" value={card.nameOnCard} onChange={setField("nameOnCard")} error={errors.nameOnCard} />
        <FormField label="Expiry (MM/YY)" value={card.expiry} onChange={setField("expiry")} error={errors.expiry} />
        <FormField label="CVV" value={card.cvv} onChange={setField("cvv")} error={errors.cvv} />
      </div>
    </Card>
  );
}

function UPIForm({ upi, setField, errors }) {
  return (
    <Card title="UPI Details">
      <FormField label="UPI ID (VPA)" value={upi.vpa} onChange={setField("vpa")} error={errors.vpa} placeholder="e.g., name@bank" />
    </Card>
  );
}

function WalletForm({ wallet, setField, errors }) {
  return (
    <Card title="Wallet Details">
      <div className="grid-2 gap-12">
        <FormField label="Wallet Provider" value={wallet.provider} onChange={setField("provider")} error={errors.provider} placeholder="e.g., Paytm, PhonePe" />
        <FormField label="Wallet ID / Phone" value={wallet.id} onChange={setField("id")} error={errors.walletId} />
      </div>
    </Card>
  );
}

/* ========================= PAGE ========================= */
const defaultPaymentService = new MockPaymentService();

export default function PaymentPage({ service = defaultPaymentService }) {
  const navigate = useNavigate();                                   // ✅ useNavigate

  const {
    method, amount, billing, card, upi, wallet, errors, submitting,
    setMethod, setBillingField, setCardField, setUpiField, setWalletField,
    submit,
  } = usePayment(service, 1250.0);

  async function handlePay() {
    const res = await submit();
    if (!res.ok) return;

    // ✅ Navigate to success page with details
    navigate("/payment-success", {
      state: {
        id: res.data.id,
        amount: res.data.amount,
        method: res.data.method,
      },
    });
  }

  return (
    <div className="payment-wrap">
      <div className="payment-topbar">
        <div className="tb-left">▭</div>
        <div className="tb-right" />
      </div>

      <div className="payment-page">
        <h2 className="pg-title">Payment Gateway</h2>

        <Card>
          <div className="amount-box">
            <div className="muted">Payable Amount</div>
            <div className="amount">
              ₹{amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </Card>

        <MethodSelector method={method} onChange={setMethod} />
        <BillingForm billing={billing} setField={setBillingField} errors={errors} />

        {method === "card" && <CardForm card={card} setField={setCardField} errors={errors} />}
        {method === "upi" && <UPIForm upi={upi} setField={setUpiField} errors={errors} />}
        {method === "wallet" && <WalletForm wallet={wallet} setField={setWalletField} errors={errors} />}

        <Button variant="primary" full onClick={handlePay} style={{ marginTop: 12 }} disabled={submitting}>
          {submitting ? "Processing..." : "Proceed to Pay"}
        </Button>
      </div>
    </div>
  );
}
