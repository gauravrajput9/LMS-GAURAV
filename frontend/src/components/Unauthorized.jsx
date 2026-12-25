import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

const Unauthorized = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-lg bg-accent flex items-center justify-center">
          <ShieldAlert className="h-6 w-6 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Access restricted
          </h1>
          <p className="text-sm text-muted-foreground">
            You do not have permission to view this page. Sign in with an
            authorized account to continue.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 justify-center pt-1">
          <Button asChild>
            <Link to="/login?tab=login">Log in</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
