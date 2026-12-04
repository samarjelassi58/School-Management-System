import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../icons/Icon';

const AppSidebar = ({ isOpen, onClose, isMobile }) => {
  const location = useLocation();
  const sidebarRef = useRef(null);

  const menuSections = [
    {
      title: 'Administration',
      items: [
        { name: 'Tableau de bord', icon: 'dashboard', path: '/' },
        { name: 'Annonces', icon: 'notification', path: '/annonces' },
        { name: 'Messages', icon: 'message', path: '/messages' },
        { name: 'Rendez-vous', icon: 'calendar', path: '/rendez-vous' },
        { name: 'Code (tests)', icon: 'code', path: '/code' },
      ],
    },
    {
      title: 'Scolarité',
      items: [
        { name: 'Élèves', icon: 'students', path: '/eleves' },
        { name: 'Parents', icon: 'group', path: '/parents' },
        { name: 'Classes', icon: 'folder', path: '/classes' },
        { name: 'Matières', icon: 'book', path: '/matieres' },
        { name: 'Emplois du temps', icon: 'calendar', path: '/emplois' },
        { name: 'Résultats', icon: 'pieChart', path: '/resultats' },
        { name: 'Absences', icon: 'alert', path: '/absences' },
      ],
    },
  ];

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen && isMobile) {
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = '';
    };
  }, [isOpen, isMobile, onClose]);

  return (
    <aside
      ref={sidebarRef}
      aria-label="Navigation principale"
      aria-hidden={isMobile && !isOpen}
      inert={isMobile && !isOpen}
      className={`
        flex flex-col h-full w-72 bg-brand border-r border-gray-200 shadow-[var(--shadow-sidebar)]
        transition-all duration-300 ease-out
        ${isMobile
          ? 'fixed inset-y-0 left-0 z-[var(--z-sidebar)] transform ' +
            (isOpen ? 'translate-x-0' : '-translate-x-full')
          : 'lg:flex shrink-0'}
      `}
    >
      <div className="flex flex-col h-full overflow-y-auto">
        {/* Mobile header with close button */}
        <div className="flex items-center justify-between border-b border-gray-800 px-6 py-6 lg:hidden">
          <Link to="/" className="flex items-center gap-3" aria-label="Mon Lycée - Accueil">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Icon name="home" size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white font-display">Mon Lycée</span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
              aria-label="Fermer le menu"
            >
              <Icon name="close" size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 px-4 py-6">
          {menuSections.map((section, index) => (
            <div key={index}>
              <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                {section.title}
              </h3>
              <ul className="mt-2 space-y-1" role="list">
                {section.items.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.path}
                      className={`flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-all duration-150 ${
                        isActive(item.path)
                          ? 'bg-primary/10 text-primary'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                      aria-current={isActive(item.path) ? 'page' : undefined}
                      onClick={onClose}
                    >
                      <Icon name={item.icon} size={20} className="mr-3 shrink-0" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout - mobile */}
        <div className="border-t border-gray-800 p-4 lg:hidden">
          <Link
            to="/login"
            className="flex items-center rounded-xl px-3 py-3 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            onClick={onClose}
          >
            <Icon name="logout" size={20} className="mr-3 shrink-0" />
            Se déconnecter
            <Icon name="arrowRightCircle" size={20} className="ml-auto shrink-0" />
          </Link>
        </div>

        {/* Logout - desktop */}
        <div className="hidden lg:block border-t border-gray-800 p-4">
          <Link
            to="/login"
            className="flex items-center rounded-xl px-3 py-3 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <Icon name="logout" size={20} className="mr-3 shrink-0" />
            Se déconnecter
            <Icon name="arrowRightCircle" size={20} className="ml-auto shrink-0" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;