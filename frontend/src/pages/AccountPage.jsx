// frontend/src/pages/AccountPage.jsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import "../styles/AccountPage.css";
import LocalStorageProfileService from "../services/LocalStorageProfileService.js";

/* ========= Hooks ========= */
function useProfile(service) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const data = await service.getProfile();
        if (alive) setProfile(data);
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load profile");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [service]);

  const save = async (patch) => {
    try {
      setSaving(true);
      const updated = await service.updateProfile(patch);
      setProfile(updated);
      return updated;
    } catch (e) {
      setError(e?.message || "Failed to save");
      throw e;
    } finally {
      setSaving(false);
    }
  };

  return { profile, loading, saving, error, save };
}

function useSubscription(service) {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const data = await service.getSubscription();
        if (alive) setSub(data);
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load subscription");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [service]);

  const save = async (patch) => {
    try {
      setSaving(true);
      const updated = await service.updateSubscription(patch);
      setSub(updated);
      return updated;
    } catch (e) {
      setError(e?.message || "Failed to save subscription");
      throw e;
    } finally {
      setSaving(false);
    }
  };

  return { sub, loading, saving, error, save };
}

/* ========= Small UI ========= */
function Field({ label, type = "text", value, onChange, placeholder, readOnly }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="field-input"
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        autoComplete="off"
      />
    </label>
  );
}
function FieldRow({ children }) { return <div className="field-row">{children}</div>; }
function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ========= Formatters ========= */
function fmtMoney(n) {
  if (n === "" || n === null || n === undefined) return "—";
  const num = Number(n);
  if (Number.isNaN(num)) return String(n);
  return `$${num.toFixed(2)}/month`;
}
function fmtDateISOToPretty(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "2-digit" });
  } catch { return iso; }
}

/* ========= Presentational ========= */
function ProfileSummary({ name, email, phone, address, isEditing, onStart, onCancel, onSave }) {
  return (
    <Card
      className="mb-20"
      action={
        !isEditing ? (
          <Button type="button" variant="primary" onClick={onStart}>Edit Profile</Button>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <Button type="button" onClick={onCancel}>Cancel</Button>
            <Button type="button" variant="primary" onClick={onSave}>Save</Button>
          </div>
        )
      }
    >
      <div className="profile-summary">
        <div className="avatar lg" />
        <div className="info">
          <div className="name">{name || "Name not set"}</div>
          <div className="muted">Member</div>
        </div>
      </div>

      <div className="quick-grid">
        <div className="quick-box"><div className="quick-label">Email</div><div className="quick-value">{email || "—"}</div></div>
        <div className="quick-box"><div className="quick-label">Phone</div><div className="quick-value">{phone || "—"}</div></div>
        <div className="quick-box"><div className="quick-label">Address</div><div className="quick-value">{address || "—"}</div></div>
      </div>
    </Card>
  );
}

function AccountDetailsForm({ draft, setField, isEditing, onSubmit, onStartEdit, onCancelEdit }) {
  return (
    <Card title="Account Details">
      <form onSubmit={onSubmit}>
        <FieldRow>
          <Field label="Full Name" type="text" value={draft.name} placeholder="Your full name" onChange={setField("name")} readOnly={!isEditing} />
          <Field label="Email Address" type="email" value={draft.email} placeholder="you@example.com" onChange={setField("email")} readOnly={!isEditing} />
        </FieldRow>
        <FieldRow>
          <Field label="Phone Number" type="tel" value={draft.phone} placeholder="+1 555 123 4567" onChange={setField("phone")} readOnly={!isEditing} />
          <Field label="Address" type="text" value={draft.address} placeholder="123 Green Street, Eco City" onChange={setField("address")} readOnly={!isEditing} />
        </FieldRow>
        <FieldRow>
          <Field label="City" type="text" value={draft.city} placeholder="Your city" onChange={setField("city")} readOnly={!isEditing} />
          <Field label="Postal Code" type="text" value={draft.postal} placeholder="12345" onChange={setField("postal")} readOnly={!isEditing} />
        </FieldRow>

        <div className="actions">
          {isEditing ? (
            <>
              <Button type="button" onClick={onCancelEdit}>Cancel</Button>
              <Button type="submit" variant="primary">Save Changes</Button>
            </>
          ) : (
            <Button type="button" onClick={onStartEdit}>Edit</Button>
          )}
        </div>
      </form>
    </Card>
  );
}

function SubscriptionCard({ sub, onOpenChangePlan }) {
  return (
    <Card title="Subscription" action={<span className="pill">{sub.status}</span>}>
      <div className="kv"><div>Plan</div><div className="muted">{sub.plan}</div></div>
      <div className="kv"><div>Next billing date</div><div>{fmtDateISOToPretty(sub.nextBilling)}</div></div>
      <div className="kv"><div>Amount</div><div>{fmtMoney(sub.amount)}</div></div>
      <Button type="button" variant="outline" className="mt-12" onClick={onOpenChangePlan}>Change Plan</Button>
    </Card>
  );
}

function PreferencesCard() {
  return (
    <Card title="Preferences">
      <div className="vstack-8">
        <label className="toggle"><input type="checkbox" defaultChecked /><span className="track" /><span className="toggle-label">Notifications — Receive alerts about collections</span></label>
        <label className="toggle"><input type="checkbox" defaultChecked /><span className="track" /><span className="toggle-label">Collection Reminders — Get reminders before pickup</span></label>
        <label className="toggle"><input type="checkbox" /><span className="track" /><span className="toggle-label">Monthly Reports — Receive detailed usage reports</span></label>
      </div>
    </Card>
  );
}

function SecurityCard({ onChangePassword, onViewSessions }) {
  return (
    <Card title="Security" className="mt-20">
      <div className="security-grid">
        <div className="security-item">
          <div className="si-title">Password</div>
          <div className="muted">Last changed recently</div>
          <button className="link" type="button" onClick={onChangePassword}>Change</button>
        </div>
        <div className="security-item">
          <div className="si-title">Two-Factor Authentication</div>
          <div className="muted">Add an extra layer of security</div>
          <label className="toggle"><input type="checkbox" /><span className="track" /><span className="toggle-label">Enable 2FA</span></label>
        </div>
        <div className="security-item">
          <div className="si-title">Active Sessions</div>
          <div className="muted">Manage devices that are logged in</div>
          <button className="link" type="button" onClick={onViewSessions}>View</button>
        </div>
      </div>
    </Card>
  );
}

function ChangePasswordModal({ onClose }) {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!form.currentPassword.trim()) return setErr("Current password is required");
    if (form.newPassword.length < 6) return setErr("New password must be at least 6 characters");
    if (form.newPassword !== form.confirm) return setErr("Passwords do not match");

    try {
      setSaving(true);
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      alert("Password changed successfully");
      onClose();
    } catch (e2) {
      setErr(e2?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Change Password</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">
          {err && <div className="ff-msg" style={{ marginBottom: 8 }}>{err}</div>}
          <form onSubmit={submit} className="vstack-12">
            <label className="field">
              <span className="field-label">Current password</span>
              <input className="field-input" type="password" value={form.currentPassword} onChange={(e) => set("currentPassword")(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">New password</span>
              <input className="field-input" type="password" value={form.newPassword} onChange={(e) => set("newPassword")(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Confirm new password</span>
              <input className="field-input" type="password" value={form.confirm} onChange={(e) => set("confirm")(e.target.value)} />
            </label>
            <div className="actions" style={{ marginTop: 8 }}>
              <Button type="button" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? "Saving..." : "Change Password"}</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function ChangePlanModal({ draft, onChange, onCancel, onSave }) {
  return (
    <Modal title="Change Plan" onClose={onCancel}>
      <div className="field">
        <span className="field-label">Plan</span>
        <select className="field-input" value={draft.plan} onChange={(e) => onChange({ plan: e.target.value })}>
          <option value="Free">Free</option>
          <option value="Standard">Standard</option>
          <option value="Premium">Premium</option>
        </select>
      </div>
      <div className="field">
        <span className="field-label">Status</span>
        <select className="field-input" value={draft.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option>Active</option><option>Paused</option><option>Cancelled</option>
        </select>
      </div>
      <div className="field">
        <span className="field-label">Next billing date</span>
        <input className="field-input" type="date" value={draft.nextBilling} onChange={(e) => onChange({ nextBilling: e.target.value })} />
      </div>
      <div className="field">
        <span className="field-label">Amount (per month)</span>
        <input className="field-input" type="number" step="0.01" min="0" value={draft.amount} onChange={(e) => onChange({ amount: e.target.value })} />
      </div>
      <div className="actions" style={{ marginTop: 8 }}>
        <Button type="button" onClick={onCancel}>Cancel</Button>
        <Button type="button" variant="primary" onClick={onSave}>Save</Button>
      </div>
    </Modal>
  );
}

/* ========= Page ========= */
export default function AccountPage() {
  const { user } = useAuth();

  // Build a user-scoped service so each user sees their own data
  const service = useMemo(
    () => new LocalStorageProfileService({
      userKey: user?.id || user?.email || "guest",
      seed: { name: user?.name, email: user?.email },
    }),
    [user?.id, user?.email, user?.name]
  );

  const { profile, loading: pLoading, error: pError, save: saveProfile } = useProfile(service);
  const { sub, loading: sLoading, error: sError, save: saveSub } = useSubscription(service);

  const [draft, setDraft] = useState({ name: "", email: "", phone: "", address: "", city: "", postal: "" });
  const [isEditing, setIsEditing] = useState(false);

  // Always compute safe fallbacks
  const safeProfile = profile ?? { name:"", email:"", phone:"", address:"", city:"", postal:"" };
  const safeSub = sub ?? { plan:"Free", status:"Active", nextBilling:"", amount:0 };

  useEffect(() => {
    setDraft(safeProfile);
    const isEmpty = !safeProfile.name && !safeProfile.phone && !safeProfile.address && !safeProfile.city && !safeProfile.postal;
    if (isEmpty) setIsEditing(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeProfile.name, safeProfile.phone, safeProfile.address, safeProfile.city, safeProfile.postal]);

  const setField = (key) => (val) => setDraft((p) => ({ ...p, [key]: val }));
  const startEdit = () => setIsEditing(true);
  const cancelEdit = () => { setDraft(safeProfile); setIsEditing(false); };
  const saveEdit = async (e) => { e?.preventDefault?.(); await saveProfile(draft); setIsEditing(false); };

  const [planOpen, setPlanOpen] = useState(false);
  const [subDraft, setSubDraft] = useState(safeSub);
  useEffect(() => { setSubDraft(safeSub); }, [safeSub.plan, safeSub.status, safeSub.nextBilling, safeSub.amount]);
  const mergeSubDraft = (patch) => setSubDraft((p) => ({ ...p, ...patch }));
  const openPlan = () => setPlanOpen(true);
  const closePlan = () => { setSubDraft(safeSub); setPlanOpen(false); };
  const savePlan = async () => { await saveSub(subDraft); setPlanOpen(false); };

  const [pwOpen, setPwOpen] = useState(false);

  if (pLoading || sLoading) return <div className="account-page"><p>Loading…</p></div>;
  if (pError) return <div className="account-page"><p className="error">{pError}</p></div>;

  return (
    <div className="account-page">
      <h2 className="page-title">Account Settings</h2>
      <p className="page-sub">Manage your profile information and preferences</p>

      <ProfileSummary
        name={safeProfile.name}
        email={safeProfile.email}
        phone={safeProfile.phone}
        address={safeProfile.address}
        isEditing={isEditing}
        onStart={startEdit}
        onCancel={cancelEdit}
        onSave={saveEdit}
      />

      <AccountDetailsForm
        draft={draft}
        setField={setField}
        isEditing={isEditing}
        onSubmit={saveEdit}
        onStartEdit={startEdit}
        onCancelEdit={cancelEdit}
      />

      <div className="grid-2">
        <SubscriptionCard sub={safeSub} onOpenChangePlan={openPlan} />
        <PreferencesCard />
      </div>

      <SecurityCard
        onChangePassword={() => setPwOpen(true)}
        onViewSessions={() => alert("Open sessions list (demo)")}
      />

      {planOpen && (
        <ChangePlanModal
          draft={subDraft}
          onChange={mergeSubDraft}
          onCancel={closePlan}
          onSave={savePlan}
        />
      )}

      {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
    </div>
  );
}