import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser } from "@/api/authApi";
import { userLoggedIn } from "@/features/authSlice";
import { getSafeRedirectPath } from "@/lib/session";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const initialTab =
    searchParams.get("tab") === "signup" ? "signup" : "login";
  const [formTab, setFormTab] = useState(initialTab);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  const [signUp, setSignUp] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [login, setLogin] = useState({
    email: "",
    password: "",
  });

  const fromPath = location.state?.from?.pathname;

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "signup" || tabParam === "login") {
      setFormTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getSafeRedirectPath(fromPath, user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, fromPath]);

  const handleTabChange = (nextTab) => {
    setFormTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const handleSignupInput = (e) => {
    const { name, value } = e.target;
    setSignUp((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginInput = (e) => {
    const { name, value } = e.target;
    setLogin((prev) => ({ ...prev, [name]: value }));
  };

  const getErrorMessage = (error) => {
    if (typeof error === "string") return error;
    return (
      error?.message || error?.response?.data?.message || "Something went wrong"
    );
  };

  const mutationLogin = useMutation({
    mutationFn: loginUser,
    onSuccess: async (data) => {
      try {
        await queryClient.cancelQueries();
        queryClient.clear();
      } catch {
        // Ignore query cancellation errors
      }
      const nextUser = data.user;
      dispatch(userLoggedIn({ user: nextUser }));
      toast.success("Logged in successfully");
      navigate(getSafeRedirectPath(fromPath, nextUser?.role), { replace: true });
    },
    onError: (error) => {
      toast.error("Login failed", {
        description: getErrorMessage(error),
      });
    },
  });

  const mutationSignUp = useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      toast.success("Account created successfully. Please log in.");
      setLogin((prev) => ({ ...prev, email: signUp.email.trim() }));
      setSignUp({ name: "", email: "", password: "" });
      handleTabChange("login");
    },
    onError: (error) => {
      toast.error("Sign-up failed", {
        description: getErrorMessage(error),
      });
    },
  });

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    const trimmedName = signUp.name.trim();
    const trimmedEmail = signUp.email.trim();
    const password = signUp.password;

    if (!trimmedName || !trimmedEmail || !password.trim()) {
      toast.error("Sign-up failed", {
        description: "All required fields must be provided and non-empty.",
      });
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      toast.error("Sign-up failed", {
        description: "Name must be between 2 and 50 characters.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      toast.error("Sign-up failed", {
        description: "Please enter a valid email address.",
      });
      return;
    }

    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongPasswordRegex.test(password)) {
      toast.error("Sign-up failed", {
        description:
          "Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol.",
      });
      return;
    }

    mutationSignUp.mutate({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!login.email.trim() || !login.password) {
      toast.error("Please enter both email and password");
      return;
    }
    mutationLogin.mutate({
      email: login.email.trim(),
      password: login.password,
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="text-center mb-6 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {formTab === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {formTab === "login"
              ? "Sign in to continue learning."
              : "Start exploring courses in minutes."}
          </p>
        </div>

        <Tabs
          value={formTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="login">Log in</TabsTrigger>
            <TabsTrigger value="signup">Sign up</TabsTrigger>
          </TabsList>

          {/* Login Form */}
          <TabsContent value="login">
            <Card className="shadow-sm">
              <form onSubmit={handleLoginSubmit} autoComplete="on">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Log in</CardTitle>
                  <CardDescription>
                    Enter your email and password to access your account.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      name="email"
                      autoComplete="username"
                      placeholder="you@example.com"
                      value={login.email}
                      onChange={handleLoginInput}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="pr-10"
                        value={login.password}
                        onChange={handleLoginInput}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                        aria-label={
                          showLoginPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={mutationLogin.isPending}
                  >
                    {mutationLogin.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Log in"
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => handleTabChange("signup")}
                      className="text-primary font-medium hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          {/* Sign Up Form */}
          <TabsContent value="signup">
            <Card className="shadow-sm">
              <form onSubmit={handleSignUpSubmit} autoComplete="on">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base">Create account</CardTitle>
                  <CardDescription>
                    Fill in your details below to get started.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor="signup-name">Full name</Label>
                    <Input
                      id="signup-name"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      value={signUp.name}
                      onChange={handleSignupInput}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={signUp.email}
                      onChange={handleSignupInput}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showSignupPassword ? "text" : "password"}
                        name="password"
                        autoComplete="new-password"
                        placeholder="Create a strong password"
                        className="pr-10"
                        value={signUp.password}
                        onChange={handleSignupInput}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                        aria-label={
                          showSignupPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showSignupPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Min 8 characters with uppercase, lowercase, number, and
                      symbol.
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={mutationSignUp.isPending}
                  >
                    {mutationSignUp.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create account"
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => handleTabChange("login")}
                      className="text-primary font-medium hover:underline"
                    >
                      Log in
                    </button>
                  </p>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
