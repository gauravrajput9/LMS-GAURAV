import { Button } from "@/components/ui/button";
import React, { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getAllCourses } from "@/api/courseApi";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";

const CourseTable = () => {
  const navigate = useNavigate();

  const authUserId = useSelector((state) => state.auth.user?._id);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["instructorCourses", authUserId],
    queryFn: getAllCourses,
    enabled: Boolean(authUserId),
  });

  const courses = data?.courses || [];

  useEffect(() => {
    if (isError) {
      toast.error(error?.message || "Failed to load courses");
    }
  }, [isError, error]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Manage courses
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit, publish, and manage lectures for your courses.
          </p>
        </div>
        <Button size="sm" onClick={() => navigate("create-course")} className="w-fit">
          <Plus className="h-4 w-4 mr-1.5" />
          New course
        </Button>
      </div>

      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="min-w-[240px]">Title</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Lectures</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <CourseTableSkeleton />
            ) : courses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-sm text-muted-foreground py-12"
                >
                  No courses created yet. Click &quot;New course&quot; to get
                  started.
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => (
                <TableRow key={course._id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-12 aspect-video rounded bg-muted overflow-hidden shrink-0 hidden sm:block">
                        {course.courseImage && (
                          <img
                            src={course.courseImage}
                            alt={course.courseTitle}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <span className="font-medium text-foreground line-clamp-1">
                        {course.courseTitle}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-foreground">
                    {formatPrice(course?.coursePrice)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {course.lectures?.length || 0}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {course.enrolledStudents?.length || 0}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={course.isPublished ? "secondary" : "outline"}
                      className="text-xs font-medium"
                    >
                      {course.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`${course._id}`)}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

const CourseTableSkeleton = () => {
  return (
    <>
      {[...Array(4)].map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <Skeleton className="h-4 w-48" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-10" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-10" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-20" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="h-8 w-16 ml-auto" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default CourseTable;
