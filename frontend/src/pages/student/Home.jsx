import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getPublishedCourses } from "@/api/courseApi";
import { isInstructorRole } from "@/lib/session";
import { Button } from "@/components/ui/button";
import HeroSection from "./HeroSection";
import Courses from "./Courses";

const Home = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const canManageCourses = isInstructorRole(user?.role);

  const { data, isLoading, isError, refetch } = useQuery({
    queryFn: getPublishedCourses,
    queryKey: ["publishedCourses"],
    refetchOnWindowFocus: false,
  });

  const publishedCourses = useMemo(
    () => (Array.isArray(data?.courses) ? data.courses : []),
    [data?.courses]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map();
    publishedCourses.forEach((course) => {
      if (!course.category) return;
      map.set(course.category, (map.get(course.category) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [publishedCourses]);

  return (
    <div>
      <HeroSection />

      <Courses
        courses={publishedCourses}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />

      {/* Categories Directory (rendered only from real published courses) */}
      {categoryCounts.length > 0 && (
        <section className="border-t bg-secondary/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Browse by topic
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Topics currently available in the catalog.
                </p>
              </div>
              <Link
                to="/course/search-courses"
                className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 w-fit"
              >
                Explore catalog
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categoryCounts.map(({ name, count }) => (
                <Link
                  key={name}
                  to={`/course/search-courses?category=${encodeURIComponent(name)}`}
                  className="group flex items-center justify-between px-4 py-3.5 rounded-md border bg-card hover:border-primary/50 transition-colors"
                >
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                    {name}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0 ml-3">
                    {count} course{count === 1 ? "" : "s"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Role-aware closing section */}
      <section className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl space-y-1.5">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {canManageCourses
                  ? "Ready to publish your next course?"
                  : isAuthenticated
                    ? "Pick up where you left off"
                    : "Start building real-world skills"}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {canManageCourses
                  ? "Manage your curriculum, upload lecture videos, and track enrolled students from Instructor Studio."
                  : isAuthenticated
                    ? "Return to your enrolled courses, review completed lectures, and keep your learning moving forward."
                    : "Create an account to enroll in courses, watch lessons anytime, and track your lecture progress."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {canManageCourses ? (
                <>
                  <Button asChild>
                    <Link to="/admin/courses/create-course">Create course</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/admin/dashboard">Instructor studio</Link>
                  </Button>
                </>
              ) : isAuthenticated ? (
                <>
                  <Button asChild>
                    <Link to="/my-learning">My learning</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/course/search-courses">Browse courses</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild>
                    <Link to="/login?tab=signup">Create account</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/course/search-courses">Browse catalog</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
