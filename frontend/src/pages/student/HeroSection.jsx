import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  PlayCircle,
  Search,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { isInstructorRole } from "@/lib/session";

const HeroSection = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const canManageCourses = isInstructorRole(user?.role);

  const handleFormSubmission = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/course/search-courses?query=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/course/search-courses");
    }
  };

  return (
    <section className="border-b bg-secondary/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary">
                Self-paced online learning
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.025em] text-foreground leading-[1.15]">
                Learn practical skills through structured video courses
              </h1>
              <p className="text-[15px] sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                Explore courses built around clear, step-by-step lectures.
                Enroll once, watch on your schedule, and track progress across
                every lesson.
              </p>
            </div>

            <form
              onSubmit={handleFormSubmission}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by course title or topic..."
                  className="w-full h-11 pl-10 pr-4 rounded-md border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>
              <Button type="submit" className="h-11 px-5 shrink-0">
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {canManageCourses ? (
                <>
                  <Button size="sm" asChild>
                    <Link to="/admin/dashboard">
                      Instructor studio
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/course/search-courses">Browse catalog</Link>
                  </Button>
                </>
              ) : isAuthenticated ? (
                <>
                  <Button size="sm" asChild>
                    <Link to="/my-learning">
                      Go to My Learning
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/course/search-courses">Browse catalog</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" asChild>
                    <Link to="/course/search-courses">
                      Browse catalog
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/login?tab=signup">Create account</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Non-clickable Learning Experience Preview */}
          <div className="lg:col-span-5" aria-hidden="false">
            <div className="rounded-lg border bg-card overflow-hidden">
              <div className="px-5 py-3.5 border-b bg-muted/40 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <BookOpen className="h-3.5 w-3.5 text-primary" />
                  <span>How learning works</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Self-paced
                </span>
              </div>

              <div className="divide-y">
                <div className="p-5 flex items-start gap-3.5">
                  <div className="h-8 w-8 rounded-md border bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <Compass className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h2 className="text-sm font-semibold text-foreground">
                      Choose a structured course
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Filter the catalog by topic, review the full lecture
                      outline, and watch free preview lessons before enrolling.
                    </p>
                  </div>
                </div>

                <div className="p-5 flex items-start gap-3.5">
                  <div className="h-8 w-8 rounded-md border bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <PlayCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h2 className="text-sm font-semibold text-foreground">
                      Learn lecture by lecture
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Stream course videos inside a focused player with a
                      curriculum sidebar and sequential navigation.
                    </p>
                  </div>
                </div>

                <div className="p-5 flex items-start gap-3.5">
                  <div className="h-8 w-8 rounded-md border bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h2 className="text-sm font-semibold text-foreground">
                      Keep your progress saved
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Completed lectures are saved to your account so you can
                      pick up right where you stopped from My Learning.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
