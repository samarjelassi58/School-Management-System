import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../../redux/actions/auth.actions';
import Icon from '\.\./\.\./icons/Icon';

const UserDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await dispatch(logout());
      navigate('/login', { replace: true });
    } catch (error) {
      console.error(error.message);
      if (error.localSessionCleared) {
        navigate('/login', { replace: true });
      } else {
        setLogoutError(error.message);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const userInitials = user?.nom
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'AD';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 rounded-full p-1 bg-gray-100 hover:bg-gray-200 transition-colors"
        aria-label="Menu du compte"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full text-white font-medium text-sm" style={{ backgroundColor: '#5B3EEB' }}>
          {userInitials}
        </div>
        <span className="hidden sm:block text-sm font-semibold text-brand">{user?.nom}</span>
        <Icon name="chevronDown" size={16} className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="dropdown-menu w-56" role="menu">
          <Link
            to="/profile"
            className="dropdown-item"
            role="menuitem"
            onClick={() => setIsOpen(false)}
          >
            <Icon name="user" size={18} />
            Mon profil
          </Link>
          <div className="dropdown-divider" role="separator" />
          <button
            onClick={handleLogout}
            disabled={loading}
            className="dropdown-item dropdown-item-danger"
            role="menuitem"
          >
            <Icon name="logout" size={18} />
            {loading ? 'Déconnexion...' : 'Se déconnecter'}
          </button>
          {logoutError && (
            <div className="px-4 py-2 text-sm text-danger" role="alert">
              {logoutError}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
