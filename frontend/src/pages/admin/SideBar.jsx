import { BookOpen, LayoutDashboard } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const SideBar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:text-foreground hover:bg-muted"
    }`;

  return (
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row min-h-[calc(100vh-4rem)]">
      {/* Sidebar / Mobile Nav */}
      <aside className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r bg-card/50 px-4 py-4 md:py-8">
        <p className="hidden md:block px-3 mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Instructor Studio
        </p>
        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          <NavLink to="dashboard" className={linkClass}>
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            Overview
          </NavLink>
          <NavLink to="courses" className={linkClass}>
            <BookOpen className="h-4 w-4 shrink-0" />
            Courses
          </NavLink>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default SideBar;
