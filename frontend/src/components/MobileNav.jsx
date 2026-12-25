import React from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { BookOpen, Compass, Home, LayoutDashboard, LogOut, Menu, User } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import DarkMode from "../DarkMode";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "@/api/authApi";
import { toast } from "sonner";
import { getInitials } from "@/lib/utils";
import { clearClientSession, isInstructorRole } from "@/lib/session";

const MobileNavbar = () => {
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

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? "bg-accent text-accent-foreground"
        : "text-foreground hover:bg-muted"
    }`;

  return (
    <div className="md:hidden flex items-center justify-between w-full">
      <Link to="/" className="flex items-center gap-2">
        <img
          src="/logo.jpg"
          alt="LMS-Gaurav"
          className="h-8 w-8 rounded-md object-cover border"
        />
        <span className="text-base font-semibold tracking-tight text-foreground">
          LMS-Gaurav
        </span>
      </Link>

      <div className="flex items-center gap-2">
        <DarkMode />
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="w-72 flex flex-col p-6">
            <SheetTitle className="text-base font-semibold">Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Site navigation and account options
            </SheetDescription>

            {isAuthenticated && user && (
              <div className="flex items-center gap-3 pb-4 mt-4 border-b">
                <Avatar className="h-10 w-10 border">
                  <AvatarImage
                    src={user.photoUrl || undefined}
                    alt={user.name || "User avatar"}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-sm font-medium bg-accent text-accent-foreground">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                  <span className="inline-block mt-1 text-[10px] font-medium capitalize px-1.5 py-0.5 rounded bg-accent text-accent-foreground">
                    {user.role || "student"}
                  </span>
                </div>
              </div>
            )}

            <nav className="flex flex-col gap-1 mt-4">
              <SheetClose asChild>
                <NavLink to="/" end className={navLinkClass}>
                  <Home className="h-4 w-4 text-muted-foreground" />
                  Home
                </NavLink>
              </SheetClose>
              <SheetClose asChild>
                <NavLink to="/course/search-courses" className={navLinkClass}>
                  <Compass className="h-4 w-4 text-muted-foreground" />
                  Explore Courses
                </NavLink>
              </SheetClose>
              {isAuthenticated && (
                <>
                  <SheetClose asChild>
                    <NavLink to="/my-learning" className={navLinkClass}>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      My Learning
                    </NavLink>
                  </SheetClose>
                  <SheetClose asChild>
                    <NavLink to="/profile" className={navLinkClass}>
                      <User className="h-4 w-4 text-muted-foreground" />
                      Edit Profile
                    </NavLink>
                  </SheetClose>
                  {canManageCourses && (
                    <SheetClose asChild>
                      <NavLink to="/admin/dashboard" className={navLinkClass}>
                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                        Instructor Dashboard
                      </NavLink>
                    </SheetClose>
                  )}
                </>
              )}
            </nav>

            <div className="mt-auto pt-4 border-t flex flex-col gap-2">
              {isAuthenticated && user ? (
                <SheetClose asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {logoutMutation.isPending ? "Logging out..." : "Log out"}
                  </Button>
                </SheetClose>
              ) : (
                <>
                  <SheetClose asChild>
                    <Button variant="outline" className="w-full" asChild>
                      <Link to="/login?tab=login">Log in</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button className="w-full" asChild>
                      <Link to="/login?tab=signup">Sign up</Link>
                    </Button>
                  </SheetClose>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
};

export default MobileNavbar;
