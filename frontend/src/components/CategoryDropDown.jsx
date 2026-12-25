import * as React from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const COURSE_CATEGORIES = [
  "Web Development",
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "MERN Stack Development",
  "Next JS",
  "App Development",
  "Data Science",
  "Machine Learning",
  "Cloud Computing",
  "Cyber Security",
  "DevOps",
  "Python",
  "C++",
];

export function CategoryDropDown({ value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a category" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Course Category</SelectLabel>
          {COURSE_CATEGORIES.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
