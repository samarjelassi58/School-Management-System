import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import AppSidebar from './AppSidebar';
import { colors, layout } from '../../styles/designTokens';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ backgroundColor: colors.bg }}
        >
          <div
            className="w-full max-w-md p-8 text-center rounded-xl"
            style={{
              backgroundColor: colors.bgCard,
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            }}
          >
            <div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
              style={{ backgroundColor: `${colors.danger}20` }}
            >
              <svg
                className="text-red-600"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1
              className="text-xl font-bold mb-2"
              style={{ color: colors.text.primary }}
            >
              Une erreur est survenue
            </h1>
            <p style={{ color: colors.text.secondary }} className="mb-6">
              L'application a rencontré un problème inattendu.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReload}
                className="px-5 py-3 font-medium rounded-lg transition-colors text-white"
                style={{ backgroundColor: colors.primary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.primaryDark;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.primary;
                }}
              >
                Recharger la page
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-5 py-3 font-medium rounded-lg transition-colors"
                style={{
                  borderColor: colors.border.default,
                  borderWidth: '1px',
                  color: colors.text.primary,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.gray50;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Retour à l'accueil
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left text-xs" style={{ color: colors.text.secondary }}>
                <summary className="cursor-pointer mb-2">
                  Détails de l'erreur (dev)
                </summary>
                <pre
                  className="p-3 rounded overflow-auto max-h-64"
                  style={{
                    backgroundColor: colors.gray100,
                    color: colors.text.secondary,
                  }}
                >
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSidebarToggle = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen"
        style={{ backgroundColor: colors.bg }}
      >
        {/* Mobile backdrop */}
        {isMobile && isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 lg:hidden"
            onClick={handleSidebarClose}
            style={{ zIndex: layout.zIndex.fixed - 1 }}
            aria-hidden="true"
          />
        )}

        <div className="flex min-h-screen">
          {/* Sidebar - always fixed on desktop/mobile */}
          <AppSidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} isMobile={isMobile} />

          {/* Main content area - offset by sidebar width on desktop */}
          <div
            className="flex-1 flex flex-col min-w-0"
            style={{
              marginLeft: isMobile ? 0 : layout.sidebarWidth,
            }}
          >
            <Header onMenuClick={handleSidebarToggle} isMobile={isMobile} />
            <main
              className="flex-1 mx-auto w-full max-w-7xl px-4 lg:px-6 py-8"
              style={{ paddingBottom: '2rem' }}
            >
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default AppLayout;