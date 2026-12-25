import React from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CourseLevel = ({ value, onChange }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select course level" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Course Level</SelectLabel>
          <SelectItem value="Beginner">Beginner</SelectItem>
          <SelectItem value="Medium">Medium</SelectItem>
          <SelectItem value="Advanced">Advanced</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default CourseLevel;
