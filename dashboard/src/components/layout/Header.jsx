import { Link } from 'react-router-dom';
import UserDropdown from './UserDropdown';
import Icon from '../../icons/Icon';
import { colors, layout } from '../../styles/designTokens';

const Header = ({ onMenuClick, isMobile }) => {
  return (
    <header
      className="sticky top-0 flex w-full items-center justify-between gap-4 border-b px-4 lg:px-6"
      style={{
        height: layout.headerHeight,
        backgroundColor: colors.white,
        borderColor: colors.border.default,
        boxShadow: `0 1px 3px 0 rgba(0, 0, 0, 0.1)`,
        zIndex: layout.zIndex.fixed,
      }}
    >
      {/* Left: Mobile menu toggle + Logo */}
      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-primary"
          aria-label={isMobile ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMobile}
        >
          <Icon name={isMobile ? 'close' : 'menu'} size={24} />
        </button>
        
        <Link
          to="/"
          className="hidden items-center gap-2 font-bold sm:flex"
          style={{ color: colors.text.primary, fontSize: '1.125rem' }}
          aria-label="Mon Lycée - Accueil"
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
          >
            <Icon name="home" size={20} />
          </div>
          <span className="hidden sm:inline">Mon Lycée</span>
        </Link>
      </div>

      {/* Center: Search Bar */}
      <div className="mx-auto min-w-0 flex-1 max-w-2xl px-2">
        <div className="relative w-full">
          <Icon
            name="search"
            size={20}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: colors.gray400 }}
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Rechercher..."
            className="h-10 w-full rounded-full border px-10 py-2 text-sm transition-all duration-150 focus:outline-none"
            style={{
              borderColor: colors.border.default,
              backgroundColor: colors.gray50,
              color: colors.text.primary,
            }}
            onFocus={(e) => {
              e.target.style.borderColor = colors.border.focus;
              e.target.style.boxShadow = `0 0 0 3px ${colors.primaryLight}`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = colors.border.default;
              e.target.style.boxShadow = 'none';
            }}
            aria-label="Rechercher"
          />
        </div>
      </div>

      {/* Right: Notifications, Messages, Settings, User Menu */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          className="relative rounded-full p-2 text-gray-500 transition-colors"
          style={{
            color: colors.gray500,
            ':hover': { backgroundColor: colors.gray100, color: colors.primary },
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colors.gray100;
            e.currentTarget.style.color = colors.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = colors.gray500;
          }}
          aria-label="Notifications"
        >
          <Icon name="bell" size={22} />
          <span
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: colors.danger }}
          >
            3
          </span>
        </button>

        <button
          className="relative rounded-full p-2 text-gray-500 transition-colors"
          style={{
            color: colors.gray500,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colors.gray100;
            e.currentTarget.style.color = colors.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = colors.gray500;
          }}
          aria-label="Messages"
        >
          <Icon name="messageSquareDots" size={22} />
          <span
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: colors.primary }}
          >
            5
          </span>
        </button>

        <button
          className="rounded-full p-2 text-gray-500 transition-colors"
          style={{
            color: colors.gray500,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colors.gray100;
            e.currentTarget.style.color = colors.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = colors.gray500;
          }}
          aria-label="Paramètres"
        >
          <Icon name="setting2" size={22} />
        </button>

        <UserDropdown />
      </div>
    </header>
  );
};

export default Header;