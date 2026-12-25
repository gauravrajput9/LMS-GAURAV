import { Link } from "react-router-dom";
import { Button } from "./ui/button";

const MyLearningCourseCards = ({ course, progress }) => {
  if (!course?._id) return null;
  const percent = progress?.progress ?? 0;

  return (
    <div className="flex flex-col h-full rounded-lg border bg-card overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <div className="aspect-video w-full overflow-hidden bg-muted shrink-0">
        {course.courseImage ? (
          <img
            src={course.courseImage}
            alt={course.courseTitle}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="space-y-1">
          <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 leading-snug">
            {course.courseTitle}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {course.creator?.name || "Instructor"}
          </p>
        </div>

        {progress && (
          <div className="space-y-1.5 mt-auto">
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {percent}% completed ({progress.completedLectures || 0}/
              {progress.totalLectures || 0})
            </p>
          </div>
        )}

        <Button size="sm" className="w-full mt-2" asChild>
          <Link to={`/courseProgress/${course._id}`}>
            {percent > 0 ? "Continue learning" : "Start learning"}
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default MyLearningCourseCards;
