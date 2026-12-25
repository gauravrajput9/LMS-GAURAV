import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import CoursesCards from "./CoursesCards";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice, getInitials } from "@/lib/utils";

const Courses = ({
  courses = [],
  isLoading = false,
  isError = false,
  onRetry,
}) => {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(courses.map((c) => c.category).filter(Boolean))
    );
    return unique.length > 1 ? ["All", ...unique] : [];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (activeCategory === "All") return courses;
    return courses.filter((c) => c.category === activeCategory);
  }, [courses, activeCategory]);

  const gridClass =
    filteredCourses.length === 2
      ? "grid grid-cols-1 md:grid-cols-2 gap-6"
      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6";

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
            Featured courses
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isLoading
              ? "Loading published courses..."
              : `${filteredCourses.length} published course${
                  filteredCourses.length === 1 ? "" : "s"
                } available to explore.`}
          </p>
        </div>

        <Link
          to="/course/search-courses"
          className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 w-fit shrink-0"
        >
          View full catalog
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-5 border-b mb-8 -mt-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
                activeCategory === category
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <CoursesSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div className="border rounded-lg bg-card p-10 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            Unable to load courses right now.
          </p>
          <p className="text-sm text-muted-foreground">
            Please check your connection and try again.
          </p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={() => onRetry()}>
              Retry
            </Button>
          )}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="border rounded-lg bg-card p-12 text-center space-y-2">
          <BookOpen className="h-7 w-7 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-medium text-foreground">
            No courses published yet
          </p>
          <p className="text-sm text-muted-foreground">
            Check back soon for new courses from our instructors.
          </p>
        </div>
      ) : filteredCourses.length === 1 ? (
        <FeaturedCourseSpotlight course={filteredCourses[0]} />
      ) : (
        <div className={gridClass}>
          {filteredCourses.map((course) => (
            <CoursesCards key={course._id} course={course} />
          ))}
        </div>
      )}
    </section>
  );
};

const FeaturedCourseSpotlight = ({ course }) => {
  const lectureCount = course.lectures?.length || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border bg-card overflow-hidden">
      <Link
        to={`/course-details/${course._id}`}
        className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-muted overflow-hidden block"
      >
        {course.courseImage ? (
          <img
            src={course.courseImage}
            alt={course.courseTitle}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full min-h-[240px] flex items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}
      </Link>

      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {course.category && (
              <span className="font-medium text-primary">{course.category}</span>
            )}
            {course.courseLevel && <span>{course.courseLevel}</span>}
            {lectureCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <PlayCircle className="h-3.5 w-3.5" />
                {lectureCount} lecture{lectureCount === 1 ? "" : "s"}
              </span>
            )}
          </div>

          <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-snug">
            <Link
              to={`/course-details/${course._id}`}
              className="hover:text-primary transition-colors"
            >
              {course.courseTitle}
            </Link>
          </h3>

          {(course.subtitle || course.description) && (
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {course.subtitle || course.description}
            </p>
          )}
        </div>

        <div className="pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar className="h-8 w-8 border shrink-0">
              <AvatarImage
                src={course.creator?.photoUrl || undefined}
                alt={course.creator?.name || "Instructor"}
                className="object-cover"
              />
              <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                {getInitials(course.creator?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {course.creator?.name || "Instructor"}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatPrice(course.coursePrice)}
              </p>
            </div>
          </div>

          <Button size="sm" asChild className="w-full sm:w-auto shrink-0">
            <Link to={`/course-details/${course._id}`}>
              View course
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export const CoursesSkeleton = () => {
  return (
    <div className="flex flex-col rounded-lg border bg-card overflow-hidden">
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <div className="pt-3 border-t flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    </div>
  );
};

export default Courses;
