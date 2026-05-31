// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import './css/login.css' 

const Login = () => {
  const navigate                      = useNavigate();
  const { login, loading, error }     = useAuth();
  const [form, setForm]               = useState({ email: "", password: "" });
  const [focused, setFocused]         = useState("");
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await login(form.email, form.password);
    if (data) navigate("/");
  };
 
  return (
    <div className="auth-page">
      
 
      <div className="auth-card">
        <div className="auth-card__logo">
          <div className="auth-card__logo-mark">▶</div>
          <span className="auth-card__logo-name">StreamApp</span>
        </div>
 
        <h2 className="auth-card__heading">Welcome back</h2>
        <p className="auth-card__subheading">Sign in to continue watching</p>
 
        {error && <div className="auth-card__error">{error}</div>}
 
        <div className="auth-card__fields">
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
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="auth-card__input"
              required
            />
          </div>
        </div>
 
        <button
          className="auth-card__submit"
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
 
        <div className="auth-card__divider">
          <div className="auth-card__divider-line" />
          <span className="auth-card__divider-text">new here?</span>
          <div className="auth-card__divider-line" />
        </div>
 
        <p className="auth-card__footer">
          <Link to="/register" className="auth-card__link">Create an account</Link>
        </p>
      </div>
    </div>
  );
};
 
export default Login;