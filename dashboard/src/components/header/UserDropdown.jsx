import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { logout } from "../../redux/actions/auth.actions"; // adjust path if needed

const UserDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await dispatch(logout());
      navigate("/login", { replace: true });
    } catch (error) {
      console.error(error.message);
      if (error.localSessionCleared) {
        navigate("/login", { replace: true });
      } else {
        setLogoutError(error.message);
      }
    }
  };

  return (
    <div className="relative ml-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex max-w-xs items-center rounded-2xl bg-[#f4f9f5] px-3 py-2 text-sm"
        aria-label="Menu du compte"
        aria-expanded={isOpen}
      >
        <img
          className="w-8 h-8 rounded-full"
          src={user?.avatar || "/images/user.png"} // fallback image
          alt="User profile"
        />
        <span className="ml-2 text-sm font-semibold text-[#233d39]">
          {user?.nom }
        </span>

        <svg
          className={`ml-1 w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="surface-card absolute right-0 z-50 mt-2 w-48 overflow-hidden py-1">
          {logoutError && <p className="state-error mx-2 my-2 p-2 text-sm" role="alert">{logoutError}</p>}
          <Link
            to="/profile"
            className="block px-4 py-3 text-sm text-[#233d39] hover:bg-[#e2f4eb]"
          >
            Mon profil
          </Link>
          <button
            onClick={handleLogout}
            disabled={loading}
            className="block w-full px-4 py-3 text-left text-sm text-[#8d3026] hover:bg-[#ffebe5]"
          >
            {loading ? "Déconnexion..." : "Se déconnecter"}
          </button>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
