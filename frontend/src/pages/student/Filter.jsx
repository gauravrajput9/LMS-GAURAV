import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { COURSE_CATEGORIES } from "@/components/CategoryDropDown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Filter = ({
  selectedCategories = [],
  onCategoryChange,
  sortBy,
  onSortChange,
}) => {
  return (
    <div className="space-y-6">
      {/* Sort */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Sort by price
        </p>
        <Select
          value={sortBy || "default"}
          onValueChange={(value) =>
            onSortChange(value === "default" ? "" : value)
          }
        >
          <SelectTrigger className="w-full h-9 text-sm">
            <SelectValue placeholder="Default order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default order</SelectItem>
            <SelectItem value="low-to-high">Price: Low to High</SelectItem>
            <SelectItem value="high-to-low">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Categories */}
      <div className="space-y-2.5 pt-4 border-t">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Categories
        </p>
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {COURSE_CATEGORIES.map((category) => (
            <label
              key={category}
              htmlFor={`filter-${category}`}
              className="flex items-center gap-2.5 text-sm text-foreground cursor-pointer select-none py-0.5 hover:text-primary transition-colors"
            >
              <Checkbox
                id={`filter-${category}`}
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => onCategoryChange(category)}
              />
              <span className="truncate">{category}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Filter;
