import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import type { RootState } from "../store";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <nav className="bg-brand-700 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold tracking-tight hover:opacity-90 flex items-center gap-2">
          ⚡ ShortURL
        </Link>
        {user && (
          <div className="flex items-center gap-4">
            <span className="text-brand-100 text-sm hidden sm:block">
              👤 {user.username}
              {user.role.includes("ADMIN") && (
                <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                  ADMIN
                </span>
              )}
            </span>
            <button onClick={handleLogout} className="btn-secondary text-sm !py-1.5 !px-3">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
