import React from "react";
import { Link } from "react-router-dom";

const ProfileCourseCard = ({ course }) => {
  if (!course?._id) return null;

  return (
    <Link
      to={`/course-details/${course._id}`}
      className="group flex flex-col h-full rounded-lg border bg-card overflow-hidden transition-shadow duration-200 hover:shadow-md"
    >
      <div className="aspect-video w-full overflow-hidden bg-muted shrink-0">
        {course.courseImage ? (
          <img
            src={course.courseImage}
            alt={course.courseTitle}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        {course.category && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {course.category}
          </span>
        )}
        <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
          {course.courseTitle}
        </h3>
        <p className="text-xs text-muted-foreground mt-auto pt-2">
          By {course.creator?.name || "Instructor"}
        </p>
      </div>
    </Link>
  );
};

export default ProfileCourseCard;