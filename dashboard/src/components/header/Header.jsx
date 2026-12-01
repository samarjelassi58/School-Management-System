import { useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import UserDropdown from "./UserDropdown";

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleSidebarToggle = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-[#e4eee7] bg-white px-4 sm:px-8">
        <div className="flex items-center">
          <button
            onClick={handleSidebarToggle}
            className="mr-3 rounded-xl p-2 text-[#216b58] hover:bg-[#e2f4eb]"
            aria-label="Ouvrir le menu"
            aria-expanded={isSidebarOpen}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <Link to="/" className="flex items-center gap-3 text-lg font-bold text-[#233d39]">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e2f4eb] text-[#216b58]">M</span>
            Mon Lycée
          </Link>
        </div>

        <div className="flex items-center space-x-4">
          <UserDropdown />
        </div>
      </header>

      {/* Sidebar */}
      <AppSidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />

    </>
  );
};

export default Header;
