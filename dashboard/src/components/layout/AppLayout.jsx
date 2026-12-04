import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import AppSidebar from './AppSidebar';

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
        <div className="min-h-screen bg-bg flex items-center justify-center p-6">
          <div className="surface-card w-full max-w-md p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10">
              <svg className="text-danger" size={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-brand mb-2">Une erreur est survenue</h1>
            <p className="text-gray-500 mb-6">L'application a rencontré un problème inattendu.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReload}
                className="button-primary px-5 py-3"
              >
                Recharger la page
              </button>
              <button
                onClick={this.handleGoHome}
                className="rounded-2xl border border-gray-200 px-5 py-3 text-brand hover:bg-gray-50"
              >
                Retour à l'accueil
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left text-xs text-gray-500">
                <summary className="cursor-pointer mb-2">Détails de l'erreur (dev)</summary>
                <pre className="bg-gray-100 p-3 rounded overflow-auto max-h-64 text-left">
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
      <div className="min-h-screen bg-bg">
        {/* Mobile backdrop */}
        {isMobile && isSidebarOpen && (
          <div
            className="fixed inset-0 z-[var(--z-sidebar)] bg-black/50 lg:hidden"
            onClick={handleSidebarClose}
            aria-hidden="true"
          />
        )}

        <div className="flex min-h-screen">
          {/* Sidebar - always rendered, positioning handled by AppSidebar */}
          <AppSidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} isMobile={isMobile} />

          {/* Main content area */}
          <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
            <Header onMenuClick={handleSidebarToggle} isMobile={isMobile} />
            <main className="flex-1 container-main py-8 pt-20">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default AppLayout;