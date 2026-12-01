import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";

const AppSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const sidebarRef = useRef(null);

  const menuSections = [
    {
      title: "Administration",
      items: [
        { name: "Tableau de bord", icon: "📊", path: "/" },
        { name: "Élèves", icon: "👨‍🎓", path: "/eleves" },
        { name: "Parents", icon: "👩‍🏫", path: "/parents" },
        { name: "Classes", icon: "🏫", path: "/classes" },
      ],
    },
    {
      title: "Scolarité",
      items: [
        { name: "Matières", icon: "📚", path: "/matieres" },
        { name: "Emplois du temps", icon: "📅", path: "/emplois" },
        { name: "Résultats", icon: "📝", path: "/resultats" },
        { name: "Absences", icon: "❌", path: "/absences" },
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

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  return (
    <aside
    ref={sidebarRef}
    aria-label="Navigation principale"
    aria-hidden={!isOpen}
    inert={!isOpen}
    className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-[#e4eee7] bg-white shadow-xl transition-transform duration-300
      ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="flex flex-col h-full overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#e4eee7] px-6 py-6">
          <span className="text-lg font-bold text-[#233d39]">Mon Lycée</span>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-[#526a64] hover:bg-[#e2f4eb]"
              aria-label="Fermer le menu"
            >
              ✖
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-7 px-4 py-6">
          {menuSections.map((section, index) => (
            <div key={index}>
              <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-[#526a64]">
                {section.title}
              </h3>
              <ul className="mt-2 space-y-1">
                {section.items.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.path}
                      className={`flex items-center rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                        isActive(item.path)
                          ? "bg-[#e2f4eb] text-[#195344]"
                          : "text-[#526a64] hover:bg-[#f4f9f5]"
                      }`}
                      aria-current={isActive(item.path) ? "page" : undefined}
                      onClick={onClose}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
