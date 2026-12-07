import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../icons/Icon';
import { colors, layout, typography } from '../../styles/designTokens';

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
      className="flex flex-col h-screen transition-all duration-300 ease-out"
      style={{
        width: layout.sidebarWidth,
        backgroundColor: colors.black,
        borderRight: `1px solid ${colors.gray800}`,
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        transform: isMobile && !isOpen ? `translateX(-${layout.sidebarWidth}px)` : 'translateX(0)',
        zIndex: isMobile && isOpen ? layout.zIndex.fixed : layout.zIndex.sidebar,
      }}
    >
      <div className="flex flex-col h-full overflow-y-auto">
        {/* Logo and branding */}
        <div
          className="flex items-center justify-between px-6 py-6"
          style={{
            borderBottom: `1px solid ${colors.gray700}`,
          }}
        >
          <Link
            to="/"
            className="flex items-center gap-3 no-underline"
            style={{
              fontWeight: typography.weights.bold,
              fontSize: '1.125rem',
            }}
            aria-label="Mon Lycée - Accueil"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{
                background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark})`,
              }}
            >
              <Icon name="home" size={20} style={{ color: colors.white }} />
            </div>
            <span style={{ color: colors.white }}>Mon Lycée</span>
          </Link>
          {isMobile && onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 transition-colors lg:hidden"
              style={{
                color: colors.gray400,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = colors.gray900;
                e.currentTarget.style.color = colors.white;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = colors.gray400;
              }}
              aria-label="Fermer le menu"
            >
              <Icon name="close" size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 px-4 py-6">
          {menuSections.map((section, index) => (
            <div key={index}>
              <h3
                className="px-3 text-xs font-semibold uppercase tracking-widest"
                style={{ color: colors.gray500 }}
              >
                {section.title}
              </h3>
              <ul className="mt-3 space-y-1" role="list">
                {section.items.map((item, idx) => {
                  const active = isActive(item.path);
                  return (
                    <li key={idx}>
                      <Link
                        to={item.path}
                        className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 no-underline"
                        style={{
                          color: active ? colors.primary : colors.gray400,
                          backgroundColor: active ? `${colors.primaryLight}` : 'transparent',
                          borderLeft: active ? `3px solid ${colors.primary}` : 'none',
                          paddingLeft: active ? '12px' : '12px',
                        }}
                        onMouseEnter={(e) => {
                          if (!active) {
                            e.currentTarget.style.backgroundColor = colors.gray900;
                            e.currentTarget.style.color = colors.gray200;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!active) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = colors.gray400;
                          }
                        }}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => isMobile && onClose()}
                      >
                        <Icon name={item.icon} size={18} className="mr-3 shrink-0" />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Button */}
        <div
          className="p-4"
          style={{
            borderTop: `1px solid ${colors.gray700}`,
          }}
        >
          <Link
            to="/login"
            className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors no-underline"
            style={{
              color: colors.gray400,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${colors.danger}20`;
              e.currentTarget.style.color = colors.danger;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = colors.gray400;
            }}
            onClick={() => isMobile && onClose()}
          >
            <Icon name="logout" size={18} className="mr-3 shrink-0" />
            Se déconnecter
            <Icon name="arrowRightCircle" size={18} className="ml-auto shrink-0" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;