import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import countryList from "country-list";
import PhoneInput from "react-phone-input-2";
import Select from "react-select";
import { Eye, EyeOff, Mail, User, Check, X } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import { ImageUpload } from "@/components/common/ImageUpload.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { citiesForCountry } from "@/lib/citySuggestions.js";
import { cn } from "@/lib/utils.js";

const countryOptions = countryList.getData().map((c) => ({ value: c.code, label: c.name }));

function passwordStrength(pw) {
  if (!pw) return { label: "Weak", score: 0, color: "bg-red-500" };
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (pw.length >= 12) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (s <= 1) return { label: "Weak", score: 33, color: "bg-red-500" };
  if (s <= 3) return { label: "Fair", score: 66, color: "bg-amber-warm" };
  return { label: "Strong", score: 100, color: "bg-brand-light" };
}

export default function Register() {
  const navigate = useNavigate();
  const { register, user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(null);
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [terms, setTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => passwordStrength(password), [password]);
  const cityOptions = useMemo(() => citiesForCountry(country?.label || ""), [country]);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  async function onSubmit(e) {
    e.preventDefault();
    if (!terms) {
      toast.error("Please accept the terms");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSubmitting(true);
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
      setSubmitting(false);
    }
  }

  const selectStyles = {
    control: (base) => ({
      ...base,
      borderRadius: "0.75rem",
      borderColor: "#e7e5e4",
      backgroundColor: "#f9faf8",
      minHeight: "44px",
      boxShadow: "none",
    }),
    menu: (base) => ({ ...base, borderRadius: "0.75rem", zIndex: 40 }),
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div className="relative hidden min-h-screen w-1/2 md:flex">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(120deg, rgba(231,111,81,0.72), rgba(45,106,79,0.78)), url(https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80)",
          }}
        />
        <div className="relative z-10 flex flex-col justify-end p-12 text-white">
          <p className="font-display text-3xl md:text-4xl">Start your journey with clarity.</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center bg-page px-6 py-12 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-lg"
        >
          <h1 className="font-display text-3xl font-semibold text-ink">Start your journey</h1>
          <p className="mt-2 text-sm text-muted-soft">Create your Traveloop account in a minute.</p>

          <div className="mt-8 flex flex-col items-center gap-4 md:flex-row md:items-start">
            <ImageUpload
              folder="avatar"
              shape="circle"
              value={avatarUrl}
              onUpload={setAvatarUrl}
              className="h-20 w-20 shrink-0"
            />
            <div className="text-xs text-muted-soft">
              <p className="font-medium text-ink">Profile photo</p>
              <p>Upload or we&apos;ll use your initials after signup.</p>
            </div>
          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
                <Input id="name" className="pl-10" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
                <Input
                  id="email"
                  type="email"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Phone</Label>
              <PhoneInput country={"us"} value={phone} onChange={setPhone} inputClass="!w-full" />
            </div>

            <div className="space-y-2">
              <Label>Country</Label>
              <Select
                options={countryOptions}
                value={country}
                onChange={setCountry}
                styles={selectStyles}
                placeholder="Search country…"
                isClearable
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                list="city-suggestions"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Your city"
              />
              <datalist id="city-suggestions">
                {cityOptions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  className="pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-soft"
                  onClick={() => setShowPw(!showPw)}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className={cn("h-full rounded-full transition-all", strength.color)}
                    style={{ width: `${strength.score}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-muted-soft">{strength.label}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <div className="relative">
                <Input
                  id="confirm"
                  type={showPw ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {confirm && password === confirm ? (
                    <Check className="h-5 w-5 text-brand-light" />
                  ) : confirm ? (
                    <X className="h-5 w-5 text-coral" />
                  ) : null}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-4">
              <Checkbox id="terms" checked={terms} onCheckedChange={(v) => setTerms(Boolean(v))} />
              <Label htmlFor="terms" className="cursor-pointer text-sm leading-snug text-muted-soft">
                I agree to the Terms & Privacy Policy
              </Label>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Creating…" : "Create account"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-soft">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
