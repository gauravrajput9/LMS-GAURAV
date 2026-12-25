import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full border-t bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="LMS-Gaurav"
              className="h-7 w-7 rounded-md object-cover border"
            />
            <div>
              <p className="text-sm font-semibold text-foreground leading-none">
                LMS-Gaurav
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Structured online learning for students and instructors.
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link
              to="/course/search-courses"
              className="hover:text-foreground transition-colors"
            >
              Courses
            </Link>
            <Link
              to="/my-learning"
              className="hover:text-foreground transition-colors"
            >
              My Learning
            </Link>
            <Link
              to="/events"
              className="hover:text-foreground transition-colors"
            >
              Events
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} LMS-Gaurav. All rights reserved.</p>
          <p>Built with MERN Stack</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
