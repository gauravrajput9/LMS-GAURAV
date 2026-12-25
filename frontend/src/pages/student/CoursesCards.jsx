import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatPrice, getInitials } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

const CoursesCards = ({ course }) => {
  if (!course) return null;

  const {
    _id,
    courseImage,
    coursePrice,
    courseTitle,
    subtitle,
    creator,
    courseLevel,
    category,
  } = course;

  return (
    <Link
      to={`/course-details/${_id}`}
      className="group flex flex-col h-full rounded-lg border bg-card overflow-hidden transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <div className="aspect-[16/9] w-full overflow-hidden bg-muted shrink-0 border-b">
        {courseImage ? (
          <img
            src={courseImage}
            alt={courseTitle || "Course thumbnail"}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {category && (
            <span className="font-medium text-primary truncate">{category}</span>
          )}
          {courseLevel && <span className="shrink-0">{courseLevel}</span>}
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {courseTitle}
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="mt-auto pt-3.5 border-t flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="h-6 w-6 border shrink-0">
              <AvatarImage
                src={creator?.photoUrl || undefined}
                alt={creator?.name || "Instructor"}
                className="object-cover"
              />
              <AvatarFallback className="text-[10px] font-medium bg-accent text-accent-foreground">
                {getInitials(creator?.name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground truncate">
              {creator?.name || "Instructor"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-sm font-semibold text-foreground">
              {formatPrice(coursePrice)}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CoursesCards;
