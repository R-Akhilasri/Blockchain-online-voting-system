import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../assets/logo.png";
import ProfileModal from "./ProfileModal";

export default function Navbar() {

  const navigate = useNavigate();

  // ✅ use STATE instead of direct localStorage
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // ✅ Load auth state
  // useEffect(() => {
  //   const storedToken = localStorage.getItem("token");
  //   const storedRole = localStorage.getItem("role");

  //   setToken(storedToken);
  //   setRole(storedRole);
  // }, []);
  useEffect(() => {

  const updateAuth = () => {
    setToken(localStorage.getItem("token"));
    setRole(localStorage.getItem("role"));
  };

  updateAuth();

  window.addEventListener("storage", updateAuth);

  return () => window.removeEventListener("storage", updateAuth);

}, []);

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    setToken(null);
    setRole(null);

    navigate("/login");
  };

  // ✅ Elections navigation
  const handleElectionClick = () => {
    if (role === "admin") {
      navigate("/admin");
    } else {
      navigate("/elections");
    }
  };

  return (
    <>
      <nav className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* LEFT */}
          <div className="flex items-center gap-3">
            <img src={logo} alt="Logo" className="h-10 w-10" />
            <h1 className="text-xl font-bold">Secure Vote</h1>
          </div>

          {/* CENTER */}
          <div className="flex space-x-8 text-lg font-medium">
            <Link to="/">Home</Link>

            <button
              onClick={handleElectionClick}
              className="hover:text-blue-600"
            >
              Elections
            </button>

            <Link to="/results">Results</Link>
          </div>

          {/* RIGHT */}
          <div className="flex space-x-6 text-lg">

            {!token ? (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            ) : (
              <>
                <button onClick={() => setShowProfile(true)}>
                  Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="text-red-600 font-semibold"
                >
                  Logout
                </button>
              </>
            )}

          </div>

        </div>
      </nav>

      {showProfile && (
        <ProfileModal onClose={() => setShowProfile(false)} />
      )}
    </>
  );
}