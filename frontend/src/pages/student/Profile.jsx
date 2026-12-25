import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { loadUser, updateUser } from "@/api/authApi";
import { updateUserProfile } from "@/features/authSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Loader2, Mail, Pencil, Shield } from "lucide-react";
import ProfileCourseCard from "@/components/ui/CourseCardsProfile";
import { getInitials } from "@/lib/utils";
import { Link } from "react-router-dom";

const ProfileSkeleton = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <div className="rounded-lg border bg-card p-6 flex flex-col sm:flex-row gap-6 items-start">
      <Skeleton className="h-20 w-20 rounded-full shrink-0" />
      <div className="space-y-3 flex-1 w-full">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-28" />
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-56 w-full rounded-lg" />
      ))}
    </div>
  </div>
);

const Profile = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const authUserId = useSelector((state) => state.auth.user?._id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["currentUserProfile", authUserId],
    queryFn: loadUser,
    enabled: Boolean(authUserId),
  });

  const user = data?.user;

  useEffect(() => {
    if (dialogOpen && user) {
      setName(user.name || "");
      setProfilePhoto(null);
      setPhotoPreview(user.photoUrl || "");
    }
  }, [dialogOpen, user]);

  useEffect(() => {
    if (!profilePhoto) return;
    const objectUrl = URL.createObjectURL(profilePhoto);
    setPhotoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [profilePhoto]);

  const updateUserMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: (response) => {
      if (response?.user) {
        dispatch(
          updateUserProfile({
            name: response.user.name,
            photoUrl: response.user.photoUrl,
          })
        );
      }
      queryClient.invalidateQueries({
        queryKey: ["currentUserProfile", authUserId],
      });
      toast.success(response?.message || "Profile updated successfully");
      setDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to update profile");
    },
  });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Name cannot be empty");
      return;
    }
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      toast.error("Name must be between 2 and 50 characters");
      return;
    }

    const formData = new FormData();
    formData.append("name", trimmedName);
    if (profilePhoto) {
      formData.append("profilePhoto", profilePhoto);
    }
    updateUserMutation.mutate(formData);
  };

  if (isLoading) return <ProfileSkeleton />;

  if (isError || !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-base font-medium text-foreground">
          Unable to load your profile
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const enrolledCourses = (user.enrolledCourses || []).filter(
    (c) => c && c._id
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account details and view enrolled courses.
        </p>
      </div>

      {/* Account Card */}
      <section className="rounded-lg border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0">
          <Avatar className="h-20 w-20 border shrink-0">
            <AvatarImage
              src={user.photoUrl || undefined}
              alt={user.name || "User avatar"}
              className="object-cover"
            />
            <AvatarFallback className="text-xl font-medium bg-accent text-accent-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-foreground truncate">
                {user.name}
              </h2>
              <Badge variant="secondary" className="capitalize text-xs">
                <Shield className="h-3 w-3 mr-1" />
                {user.role || "student"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              {user.email}
            </p>
          </div>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-fit shrink-0">
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              Edit profile
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[440px]">
            <form onSubmit={handleFormSubmit}>
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  Update your display name or upload a new profile photo.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-5">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border">
                    <AvatarImage
                      src={photoPreview || undefined}
                      alt="Profile preview"
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-accent text-accent-foreground font-medium">
                      {getInitials(name || user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Label htmlFor="profile-photo" className="text-sm">
                      Profile photo (optional)
                    </Label>
                    <Input
                      id="profile-photo"
                      type="file"
                      accept="image/*"
                      className="mt-1.5 text-xs"
                      onChange={(e) =>
                        setProfilePhoto(e.target.files?.[0] || null)
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    value={user.email}
                    disabled
                    className="bg-muted text-muted-foreground"
                  />
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={updateUserMutation.isPending}>
                  {updateUserMutation.isPending ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Saving...
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </section>

      {/* Enrolled Courses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            Enrolled courses
          </h2>
          <span className="text-xs text-muted-foreground">
            {enrolledCourses.length} total
          </span>
        </div>

        {enrolledCourses.length === 0 ? (
          <div className="rounded-lg border bg-card p-10 text-center space-y-3">
            <p className="text-sm font-medium text-foreground">
              You have not enrolled in any courses yet
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link to="/course/search-courses">Browse catalog</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrolledCourses.map((course) => (
              <ProfileCourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;