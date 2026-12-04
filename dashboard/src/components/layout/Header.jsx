import { Link } from 'react-router-dom';
import UserDropdown from './UserDropdown';
import Icon from '../../icons/Icon';

const Header = ({ onMenuClick, isMobile }) => {
  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between gap-2 border-b border-gray-200 bg-white/90 backdrop-blur-sm px-4 sm:px-6 lg:px-8 shadow-[var(--shadow-header)]">
      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-gray-600 hover:bg-gray-100 hover:text-primary transition-colors lg:hidden"
          aria-label={isMobile ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={isMobile}
        >
          <Icon name={isMobile ? 'close' : 'menu'} size={24} />
        </button>
        <Link
          to="/"
          className="hidden items-center gap-3 text-lg font-bold text-brand font-display sm:flex"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Icon name="home" size={20} />
          </div>
          Mon Lycée
        </Link>
      </div>

      <div className="mx-auto min-w-0 flex-1 max-w-xl">
        <div className="relative w-full">
          <Icon
            name="search"
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Rechercher..."
            className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-brand placeholder-gray-400
              transition-all duration-150
              focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Rechercher"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-primary transition-colors"
          aria-label="Notifications"
        >
          <Icon name="bell" size={22} />
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-danger text-[10px] font-medium text-white">
            3
          </span>
        </button>

        <button
          className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-primary transition-colors"
          aria-label="Messages"
        >
          <Icon name="messageSquareDots" size={22} />
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-white">
            5
          </span>
        </button>

        <button
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-primary transition-colors"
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