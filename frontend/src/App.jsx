// src/App.jsx
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuthContext } from "./context/AuthContext";
import ProtectedRoute from "./component/ProtectedRoutes";
import Home        from "./pages/Home";
import Login       from "./pages/Login";
import Register    from "./pages/Register";
import Upload      from "./pages/Upload";
import Subscribe   from "./pages/Subscribe";
import VideoPlayer from "./pages/VideoPlayer";
import useAuth     from "./hooks/useAuth";
import Edit from "./pages/Edit";
import  './App.css'

const Navbar = () => {
  const { user, isAdmin, isLoggedIn, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = async () => { await logout(); navigate("/login"); };

  const isActive = (path) => location.pathname === path;

  return (
    <>
     

      <nav className="navbar">
        <Link to="/" className="navbar__brand">
          <div className="navbar__brand-mark">▶</div>
          <span className="navbar__brand-name">StreamApp</span>
        </Link>

        <div className="navbar__links">
          <Link to="/" className={`navbar__link ${isActive("/") ? "navbar__link--active" : ""}`}>
            Home
          </Link>
          {isLoggedIn && !isAdmin && (
            <Link to="/subscribe" className={`navbar__link ${isActive("/subscribe") ? "navbar__link--active" : ""}`}>
              Subscribe
            </Link>
          )}
          {isAdmin && (
            <Link to="/upload" className={`navbar__link ${isActive("/upload") ? "navbar__link--active" : ""}`}>
              Upload
            </Link>
          )}
        </div>

        <div className="navbar__right">
          {isLoggedIn ? (
            <>
              <div className="navbar__avatar">
                {user.name?.slice(0, 2).toUpperCase()}
              </div>
              <span className="navbar__username">{user.name}</span>
              <div className="navbar__separator" />
              <button className="navbar__btn navbar__btn--ghost" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar__btn navbar__btn--ghost">
                Sign in
              </Link>
              <Link to="/register" className="navbar__btn navbar__btn--primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<Register />} />
        <Route path="/watch/:id" element={<VideoPlayer />} />
        <Route path="/subscribe" element={
          <ProtectedRoute><Subscribe /></ProtectedRoute>
        }/>
        <Route path="/upload" element={
          <ProtectedRoute adminOnly><Upload /></ProtectedRoute>
        }/>
        <Route path="/videos/:id/edit" element={
         <ProtectedRoute adminOnly><Edit /></ProtectedRoute>
        }/>
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;