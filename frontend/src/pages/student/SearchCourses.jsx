import React, { useEffect, useMemo, useState } from "react";
import { CoursesSkeleton } from "./Courses";
import Filter from "./Filter";
import { useQuery } from "@tanstack/react-query";
import { getAllPublishedCourses, getSearchedCourse } from "@/api/courseApi";
import SearchCourseCards from "./SearchedCourseCard";
import { useSearchParams } from "react-router-dom";
import Fuse from "fuse.js";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const SearchCourses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("query") || "";

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [sort, setSort] = useState(searchParams.get("sort") || "");
  const [selectedCategories, setSelectedCategories] = useState(
    searchParams.getAll("category") || []
  );
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    setSearchInput(searchParams.get("query") || "");
    setSelectedCategories(searchParams.getAll("category") || []);
    setSort(searchParams.get("sort") || "");
  }, [searchParams]);

  const isFiltering = selectedCategories.length > 0 || Boolean(sort);

  const {
    data: allPublishedData,
    isLoading: isAllPublishedLoading,
    isError: isAllPublishedError,
  } = useQuery({
    queryKey: ["allPublishedCourses"],
    queryFn: getAllPublishedCourses,
  });

  const {
    data: filteredData,
    isLoading: isFilteringLoading,
    isError: isFilteredError,
  } = useQuery({
    queryKey: [
      "filteredCourses",
      { category: selectedCategories.join(","), sortBy: sort, query: urlQuery },
    ],
    queryFn: () =>
      getSearchedCourse({
        category: selectedCategories.join(","),
        sortBy: sort,
        query: urlQuery,
      }),
    enabled: isFiltering,
  });

  const handleToggleCategory = (categoryId) => {
    const next = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((c) => c !== categoryId)
      : [...selectedCategories, categoryId];
    setSelectedCategories(next);

    const params = new URLSearchParams(searchParams);
    params.delete("category");
    next.forEach((c) => params.append("category", c));
    setSearchParams(params);
  };

  const handleSortChange = (nextSort) => {
    setSort(nextSort);
    const params = new URLSearchParams(searchParams);
    if (nextSort) params.set("sort", nextSort);
    else params.delete("sort");
    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchInput.trim()) params.set("query", searchInput.trim());
    else params.delete("query");
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSelectedCategories([]);
    setSort("");
    setSearchParams({});
  };

  const displayedCourses = useMemo(() => {
    if (isFiltering) {
      return filteredData?.courses || [];
    }

    const baseCourses = allPublishedData?.courses || [];
    if (urlQuery.trim()) {
      const fuse = new Fuse(baseCourses, {
        keys: ["courseTitle", "subtitle", "description", "category"],
        threshold: 0.35,
      });
      return fuse.search(urlQuery.trim()).map((res) => res.item);
    }

    return baseCourses;
  }, [isFiltering, filteredData, allPublishedData, urlQuery]);

  const isLoading = isFiltering ? isFilteringLoading : isAllPublishedLoading;
  const isError = isFiltering ? isFilteredError : isAllPublishedError;
  const hasActiveFilters =
    Boolean(urlQuery) || selectedCategories.length > 0 || Boolean(sort);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Page Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {urlQuery ? `Results for "${urlQuery}"` : "Course catalog"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isLoading
              ? "Searching courses..."
              : `${displayedCourses.length} course${
                  displayedCourses.length === 1 ? "" : "s"
                } found`}
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 w-full md:w-auto"
        >
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses..."
              className="w-full h-9 pl-9 pr-3 rounded-md border bg-card text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>
          <Button type="submit" size="sm" className="h-9">
            Search
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 lg:hidden"
            onClick={() => setShowMobileFilters((prev) => !prev)}
          >
            <SlidersHorizontal className="h-4 w-4 mr-1.5" />
            Filters
          </Button>
        </form>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`lg:w-64 shrink-0 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="rounded-lg border bg-card p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
                >
                  <X className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
            <Filter
              selectedCategories={selectedCategories}
              onCategoryChange={handleToggleCategory}
              sortBy={sort}
              onSortChange={handleSortChange}
            />
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <CoursesSkeleton key={idx} />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-lg border bg-card p-10 text-center space-y-2">
              <p className="text-sm font-medium text-foreground">
                Failed to load courses
              </p>
              <p className="text-sm text-muted-foreground">
                Please try refreshing the page.
              </p>
            </div>
          ) : displayedCourses.length === 0 ? (
            <div className="rounded-lg border bg-card p-12 text-center space-y-3">
              <p className="text-sm font-medium text-foreground">
                No courses match your search
              </p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your keywords or removing selected filters.
              </p>
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Reset filters
                </Button>
              )}
            </div>
          ) : (
            <div
              className={
                displayedCourses.length === 1
                  ? "max-w-lg"
                  : displayedCourses.length === 2
                    ? "grid gap-6 sm:grid-cols-2"
                    : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
              }
            >
              {displayedCourses.map((course) => (
                <SearchCourseCards key={course._id} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchCourses;