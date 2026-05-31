// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import './css/register.css'
 
const Register = () => {
  const navigate                          = useNavigate();
  const { register, loading, error }      = useAuth();
  const [form, setForm]                   = useState({ name: "", email: "", password: "" });
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await register(form.name, form.email, form.password);
    if (data) navigate("/");
  };
 
  return (
    <div className="auth-page">
      
 
      <div className="auth-card">
        <div className="auth-card__logo">
          <div className="auth-card__logo-mark">▶</div>
          <span className="auth-card__logo-name">StreamApp</span>
        </div>
 
        <h2 className="auth-card__heading">Create account</h2>
        <p className="auth-card__subheading">Start watching in seconds</p>
 
        {error && <div className="auth-card__error">{error}</div>}
 
        <div className="auth-card__fields">
          <div className="auth-card__field">
            <label className="auth-card__label">Full name</label>
            <input
              type="text"
              placeholder="Jane Smith"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="auth-card__input"
              required
            />
          </div>
          <div className="auth-card__field">
            <label className="auth-card__label">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="auth-card__input"
              required
            />
          </div>
          <div className="auth-card__field">
            <label className="auth-card__label">Password</label>
            <input
              type="password"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="auth-card__input"
              required
            />
          </div>
        </div>
 
        <div className="auth-card__perks">
          {["Access all free videos instantly", "Unlock premium content", "Watch on any device"].map(perk => (
            <div key={perk} className="auth-card__perk">
              <div className="auth-card__perk-dot" />
              {perk}
            </div>
          ))}
        </div>
 
        <button
          className="auth-card__submit"
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? "Creating account…" : "Get started"}
        </button>
 
        <p className="auth-card__footer">
          Already have an account?{" "}
          <Link to="/login" className="auth-card__link">Sign in</Link>
        </p>
      </div>
    </div>
  );
};
 
export default Register;