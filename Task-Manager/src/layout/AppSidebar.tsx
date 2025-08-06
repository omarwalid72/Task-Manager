import { useCallback } from "react";
import { Link, useLocation } from "react-router";

// Assume these icons are imported from an icon library
import { GridIcon } from "../icons";
import { useSidebar } from "../context/SidebarContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Task Dashboard",
    path: "/dashboard",
  },
];

const AppSidebar: React.FC = () => {
  const { isMobileOpen } = useSidebar();
  const location = useLocation();

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 left-0 bg-gradient-to-b from-white to-gray-50 dark:from-slate-900 dark:to-slate-800 text-gray-900 dark:text-white h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 dark:border-slate-700/50 shadow-xl w-[280px]
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
    >
      {/* Logo Section */}
      <div className="py-6 px-4 flex justify-start border-b border-gray-200 dark:border-slate-700/30">
        <Link to="/" className="group">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-blue-500/25 transition-shadow">
              <GridIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
              TaskFlow
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 px-4 py-6">
        <nav>
          {/* Menu Label */}
          <div className="mb-6">
            <h2 className="text-xs uppercase tracking-wider text-gray-500 dark:text-slate-400 font-semibold px-3">
              Navigation
            </h2>
          </div>
          
          {/* Menu Items */}
          <ul className="space-y-2">
            {navItems.map((nav) => (
              <li key={nav.name}>
                <Link
                  to={nav.path || "#"}
                  className={`group flex items-center px-3 py-3 rounded-xl transition-all duration-200 justify-start ${
                    isActive(nav.path || "")
                      ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-gray-900 dark:text-white border border-blue-500/30 shadow-lg shadow-blue-500/10"
                      : "text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700/50"
                  }`}
                >
                  <div className={`flex-shrink-0 w-6 h-6 flex items-center justify-center ${
                    isActive(nav.path || "") ? "text-blue-500 dark:text-blue-400" : "text-gray-500 dark:text-slate-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  }`}>
                    {nav.icon}
                  </div>
                  
                  <span className="ml-3 font-medium text-sm truncate">
                    {nav.name}
                  </span>
                  
                  {/* Active indicator */}
                  {isActive(nav.path || "") && (
                    <div className="ml-auto w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-pulse"></div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Footer Section */}
      <div className="px-4 py-4 border-t border-gray-200 dark:border-slate-700/30">
        <div className="bg-gray-100 dark:bg-slate-800/50 rounded-xl p-3 border border-gray-200 dark:border-slate-700/30">
          <div className="text-xs text-gray-500 dark:text-slate-400 mb-1">Status</div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-700 dark:text-slate-300 font-medium">All Systems Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
