import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import countryList from "country-list";
import PhoneInput from "react-phone-input-2";
import Select from "react-select";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Eye, EyeOff, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { citiesForCountry } from "@/lib/citySuggestions.js";
import { cn } from "@/lib/utils.js";

const LEFT_IMAGE =
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=85&auto=format&fit=crop";

const countryOptions = countryList
  .getData()
  .map((c) => ({ value: c.code, label: c.name }));

function passwordStrength(pw) {
  if (!pw) return { label: "Weak", width: 4, barClass: "bg-red-500" };
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (pw.length >= 12) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (s <= 1) return { label: "Weak", width: 33, barClass: "bg-red-500" };
  if (s <= 3) return { label: "Fair", width: 66, barClass: "bg-amber-warm" };
  return { label: "Strong", width: 100, barClass: "bg-brand" };
}

const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: "0.75rem",
    borderColor: state.isFocused ? "#2d6a4f" : "#e7e5e4",
    backgroundColor: "#fafaf9",
    minHeight: "48px",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(45,106,79,0.12)" : "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    "&:hover": { borderColor: "#d6d3d1" },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.75rem",
    zIndex: 50,
    overflow: "hidden",
    border: "1px solid #e7e5e4",
    boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    backgroundColor: state.isFocused ? "rgba(240,250,245,0.9)" : "white",
    color: "#1a1a2e",
  }),
  placeholder: (base) => ({ ...base, color: "#9ca3af", fontSize: "0.875rem" }),
  singleValue: (base) => ({ ...base, color: "#1a1a2e", fontSize: "0.875rem" }),
  input: (base) => ({ ...base, color: "#1a1a2e" }),
};

const panelVariants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export default function AuthSplit() {
  const navigate = useNavigate();
  const location = useLocation();
  const isRegister = location.pathname === "/register";
  const { login, register, user } = useAuth();

  const [loginEmail, setLoginEmail] = useState("user@traveloop.com");
  const [loginPassword, setLoginPassword] = useState("Test@1234");
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(null);
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirmPw, setShowRegConfirmPw] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [terms, setTerms] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);

  const strength = useMemo(() => passwordStrength(password), [password]);
  const cityOptions = useMemo(
    () => citiesForCountry(country?.label || ""),
    [country]
  );

  useEffect(() => {
    if (user) {
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    }
  }, [user, navigate, location.state]);

  function validateLogin() {
    const next = {};
    if (!loginEmail.trim()) next.email = "Email is required";
    if (!loginPassword) next.password = "Password is required";
    setLoginErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onLoginSubmit(e) {
    e.preventDefault();
    if (!validateLogin()) return;
    setLoginSubmitting(true);
    try {
      await login(loginEmail.trim(), loginPassword);
      toast.success("Welcome back!");
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoginSubmitting(false);
    }
  }

  async function onRegisterSubmit(e) {
    e.preventDefault();
    if (!terms) {
      toast.error("Please accept the terms");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setRegSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        avatar: avatarUrl || undefined,
        phone: phone || undefined,
        country: country?.label || undefined,
        city: city.trim() || undefined,
      });
      toast.success("Account created!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setRegSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left — 45% */}
      <aside className="relative hidden min-h-screen w-[45%] shrink-0 md:flex md:flex-col">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${LEFT_IMAGE})` }}
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-[rgba(27,67,50,0.75)]"
          aria-hidden
        />
        <div className="relative z-10 flex flex-1 flex-col px-10 pb-10 pt-16">
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <p className="max-w-md font-display text-[28px] font-medium italic leading-snug text-white">
              “Go where you feel most alive — we&apos;ll keep the plan quietly
              in order.”
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {["Paris", "Bali", "Tokyo"].map((p) => (
              <span
                key={p}
                className="rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-[2px]"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </aside>

      {/* Right — 55% */}
      <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 md:w-[55%] md:px-12">
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-10 flex rounded-xl bg-stone-100/90 p-1 ring-1 ring-stone-200/60">
            <Link
              to="/login"
              className={cn(
                "flex-1 rounded-lg py-2.5 text-center text-sm font-semibold transition-all duration-200",
                !isRegister
                  ? "bg-white text-brand shadow-sm"
                  : "text-muted-soft hover:text-ink"
              )}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className={cn(
                "flex-1 rounded-lg py-2.5 text-center text-sm font-semibold transition-all duration-200",
                isRegister
                  ? "bg-white text-brand shadow-sm"
                  : "text-muted-soft hover:text-ink"
              )}
            >
              Create account
            </Link>
          </div>

          <AnimatePresence mode="wait">
            {!isRegister ? (
              <motion.div
                key="login"
                variants={panelVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
              >
                <div>
                  <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight text-ink">
                    Welcome back
                  </h1>
                  <p className="mt-1 font-display text-xl font-medium text-brand">
                    traveler <span aria-hidden>✈️</span>
                  </p>
                </div>

                <form className="mt-10 space-y-5" onSubmit={onLoginSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-ink">
                      Email
                    </Label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-soft"
                        strokeWidth={2}
                      />
                      <Input
                        id="login-email"
                        type="email"
                        className="border-stone-200 bg-stone-50 pl-11"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        autoComplete="email"
                      />
                    </div>
                    {loginErrors.email ? (
                      <p className="text-xs font-medium text-red-600">
                        {loginErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-ink">
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPw ? "text" : "password"}
                        className="border-stone-200 bg-stone-50 pr-12"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-soft transition-colors hover:bg-stone-100 hover:text-ink"
                        onClick={() => setShowLoginPw(!showLoginPw)}
                        aria-label={
                          showLoginPw ? "Hide password" : "Show password"
                        }
                      >
                        {showLoginPw ? (
                          <EyeOff className="h-[18px] w-[18px]" />
                        ) : (
                          <Eye className="h-[18px] w-[18px]" />
                        )}
                      </button>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        className="text-xs font-semibold text-brand transition-colors hover:text-brand-deep hover:underline"
                        onClick={() => setForgotOpen(true)}
                      >
                        Forgot password?
                      </button>
                    </div>
                    {loginErrors.password ? (
                      <p className="text-xs font-medium text-red-600">
                        {loginErrors.password}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="submit"
                    className="h-12 w-full font-semibold shadow-md"
                    disabled={loginSubmitting}
                  >
                    {loginSubmitting ? "Signing in…" : "Log in"}
                  </Button>
                </form>

                <div className="relative my-10">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                  </div>
                  <div className="relative flex justify-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-soft">
                    <span className="bg-white px-4">or continue with</span>
                  </div>
                </div>

                <p className="text-center text-sm text-muted-soft">
                  Don&apos;t have an account?{" "}
                  <Link
                    to="/register"
                    className="font-semibold text-brand transition-colors hover:text-brand-deep hover:underline"
                  >
                    Sign up →
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="register"
                variants={panelVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
              >
                <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight text-ink">
                  Start your journey
                </h1>
                <p className="mt-2 text-sm text-muted-soft">
                  Create your account — we&apos;ll handle the details.
                </p>

                <form className="mt-8 space-y-6" onSubmit={onRegisterSubmit}>
                  <div className="flex justify-center">
                    <ImageUpload
                      folder="avatar"
                      shape="circle"
                      value={avatarUrl}
                      onUpload={setAvatarUrl}
                      uploadIcon={Camera}
                      emptyHint=""
                      className="!h-24 !w-24 min-h-[96px] min-w-[96px] rounded-full border-2 border-dashed border-stone-300 bg-stone-50/80 hover:border-brand/50"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-1">
                      <Label htmlFor="reg-name">Full name</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-soft" />
                        <Input
                          id="reg-name"
                          className="border-stone-200 bg-stone-50 pl-11"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          autoComplete="name"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-1">
                      <Label>Phone</Label>
                      <PhoneInput
                        country="in"
                        value={phone}
                        onChange={setPhone}
                        inputClass="!w-full !rounded-xl"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="reg-email">Email</Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-soft" />
                        <Input
                          id="reg-email"
                          type="email"
                          className="border-stone-200 bg-stone-50 pl-11"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-1">
                      <Label>Country</Label>
                      <Select
                        options={countryOptions}
                        value={country}
                        onChange={setCountry}
                        styles={selectStyles}
                        placeholder="Search country…"
                        isClearable
                        classNamePrefix="traveloop-select"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-1">
                      <Label htmlFor="reg-city">City</Label>
                      <Input
                        id="reg-city"
                        list="city-suggestions"
                        className="border-stone-200 bg-stone-50"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Your city"
                        autoComplete="address-level2"
                      />
                      <datalist id="city-suggestions">
                        {cityOptions.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div className="space-y-3 md:col-span-1">
                      <div className="space-y-2">
                        <Label htmlFor="reg-password">Password</Label>
                        <div className="relative">
                          <Input
                            id="reg-password"
                            type={showRegPw ? "text" : "password"}
                            className="border-stone-200 bg-stone-50 pr-12"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-soft transition-colors hover:bg-stone-100 hover:text-ink"
                            onClick={() => setShowRegPw(!showRegPw)}
                            aria-label={
                              showRegPw ? "Hide password" : "Show password"
                            }
                          >
                            {showRegPw ? (
                              <EyeOff className="h-[18px] w-[18px]" />
                            ) : (
                              <Eye className="h-[18px] w-[18px]" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-0.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className={cn(
                              "h-full rounded-full transition-[width] duration-500 ease-out",
                              strength.barClass
                            )}
                            style={{ width: `${strength.width}%` }}
                          />
                        </div>
                        <span
                          className={cn(
                            "min-w-[3.25rem] text-right text-xs font-semibold",
                            strength.label === "Weak" && "text-red-600",
                            strength.label === "Fair" && "text-amber-600",
                            strength.label === "Strong" && "text-brand"
                          )}
                        >
                          {strength.label}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-1">
                      <Label htmlFor="reg-confirm">Confirm password</Label>
                      <div className="relative">
                        <Input
                          id="reg-confirm"
                          type={showRegConfirmPw ? "text" : "password"}
                          className="border-stone-200 bg-stone-50 pr-12"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value)}
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-soft transition-colors hover:bg-stone-100 hover:text-ink"
                          onClick={() => setShowRegConfirmPw(!showRegConfirmPw)}
                          aria-label={
                            showRegConfirmPw ? "Hide password" : "Show password"
                          }
                        >
                          {showRegConfirmPw ? (
                            <EyeOff className="h-[18px] w-[18px]" />
                          ) : (
                            <Eye className="h-[18px] w-[18px]" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50/80 p-4">
                    <Checkbox
                      id="terms"
                      checked={terms}
                      onCheckedChange={(v) => setTerms(Boolean(v))}
                    />
                    <Label
                      htmlFor="terms"
                      className="cursor-pointer text-sm leading-relaxed text-muted-soft"
                    >
                      I agree to the{" "}
                      <span className="font-medium text-ink">Terms</span> &{" "}
                      <span className="font-medium text-ink">
                        Privacy Policy
                      </span>
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    className="h-12 w-full font-semibold shadow-md"
                    disabled={regSubmitting}
                  >
                    {regSubmitting ? "Creating account…" : "Create account"}
                  </Button>
                </form>

                <p className="mt-8 text-center text-sm text-muted-soft">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-brand transition-colors hover:text-brand-deep hover:underline"
                  >
                    Log in →
                  </Link>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="border-stone-200 bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Reset password
            </DialogTitle>
            <DialogDescription className="text-muted-soft">
              Password reset via email is coming soon. For demo accounts, use
              Test@1234 or contact your admin.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setForgotOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
