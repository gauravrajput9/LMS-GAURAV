import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BookOpen, LayoutDashboard, LogOut, User } from "lucide-react";
import DarkMode from "../DarkMode";
import MobileNavbar from "./MobileNav";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "@/api/authApi";
import { toast } from "sonner";
import { getInitials } from "@/lib/utils";
import { clearClientSession, isInstructorRole } from "@/lib/session";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const canManageCourses = isInstructorRole(user?.role);

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: async () => {
      await clearClientSession({ dispatch, queryClient, navigate });
      toast.success("Logged out successfully");
    },
    onError: async (error) => {
      await clearClientSession({ dispatch, queryClient, navigate });
      toast.error(error?.message || "Session ended");
    },
  });

  const handleUserLogout = () => {
    logoutMutation.mutate();
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-primary"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="hidden md:flex w-full items-center justify-between gap-8">
          {/* Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img
                src="/logo.jpg"
                alt="LMS-Gaurav"
                className="h-8 w-8 rounded-md object-cover border"
              />
              <span className="text-base font-semibold tracking-tight text-foreground">
                LMS-Gaurav
              </span>
            </Link>

            {/* Primary Navigation */}
            <nav className="flex items-center gap-6">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/course/search-courses" className={navLinkClass}>
                Courses
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/my-learning" className={navLinkClass}>
                  My Learning
                </NavLink>
              )}
              {isAuthenticated && canManageCourses && (
                <NavLink to="/admin/dashboard" className={navLinkClass}>
                  Instructor
                </NavLink>
              )}
            </nav>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <DarkMode />

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-9 px-2 gap-2.5 rounded-full hover:bg-muted"
                  >
                    <Avatar className="h-7 w-7 border">
                      <AvatarImage
                        src={user.photoUrl || undefined}
                        alt={user.name || "User avatar"}
                        className="object-cover"
                      />
                      <AvatarFallback className="text-xs font-medium bg-accent text-accent-foreground">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium max-w-[140px] truncate text-foreground">
                      {user.name}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 mt-1">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none truncate">
                        {user.name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {user.email}
                      </p>
                      <span className="inline-block w-fit mt-1 text-[11px] font-medium capitalize px-2 py-0.5 rounded bg-accent text-accent-foreground">
                        {user.role || "student"}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/my-learning")} className="cursor-pointer">
                    <BookOpen className="mr-2 h-4 w-4 text-muted-foreground" />
                    My Learning
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4 text-muted-foreground" />
                    Edit Profile
                  </DropdownMenuItem>
                  {canManageCourses && (
                    <DropdownMenuItem
                      onClick={() => navigate("/admin/dashboard")}
                      className="cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" />
                      Instructor Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleUserLogout}
                    disabled={logoutMutation.isPending}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {logoutMutation.isPending ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login?tab=login">Log in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/login?tab=signup">Sign up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="md:hidden w-full">
          <MobileNavbar />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
