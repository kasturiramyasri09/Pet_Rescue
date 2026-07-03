import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const curatedImages = [
  "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1494256997604-768d1f608cac?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1508675801603-58b63d805962?auto=format&fit=crop&w=1200&q=80",
];

const RegisterMoodboard = () => (
  <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-[#0C2B2C] text-white shadow-[0_35px_75px_rgba(12,43,44,0.35)] login-slide-up">
    <img
      src={curatedImages[1]}
      alt="Joyful adopted pet"
      className="absolute inset-0 h-full w-full object-cover brightness-90"
    />
    <div className="absolute inset-0 bg-gradient-to-br from-[#081E1B]/90 via-[#0C5B55]/70 to-[#D96E8A]/35" />
    <div className="relative z-10 flex h-full flex-col justify-between p-8 text-white">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs uppercase tracking-[0.4em]">
          🐶 Future family
        </p>
        <h2 className="mt-6 text-3xl font-semibold leading-tight">“Every registration unlocks safer rescues.”</h2>
        <p className="mt-4 text-sm text-white/80">
          Trusted access for citizens, NGOs, and adoption counselors with live verification and pre-vetted workflows.
        </p>
      </div>
      <div className="grid gap-4 rounded-2xl bg-white/10 p-4 text-sm backdrop-blur">
        <div>
          <p className="text-3xl font-bold text-[#FFF4E1]">12k+</p>
          <p className="text-white/80">Families on the platform</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-[#FFF4E1]">75</p>
          <p className="text-white/80">Cities supported</p>
        </div>
      </div>
    </div>
    <img
      src={curatedImages[0]}
      alt="Safe rescue"
      className="pointer-events-none absolute -bottom-10 -right-12 hidden w-40 rounded-3xl border-4 border-white/30 object-cover shadow-2xl lg:block"
    />
    <img
      src={curatedImages[2]}
      alt="Gentle rabbit"
      className="pointer-events-none absolute -top-10 -left-12 hidden w-28 rounded-3xl border-4 border-white/30 object-cover shadow-xl lg:block"
    />
  </div>
);

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

const RegisterPage = ({ onLogin }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    terms: false,
  });
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({
    loading: false,
    message: "",
    type: "",
  });

  const errors = useMemo(() => {
    const next = {};
    if (!formData.name.trim()) next.name = "Full name is required.";
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = "Please enter a valid email address.";
    }
    if (!formData.password || formData.password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }
    if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = "Passwords must match.";
    }
    if (!formData.terms) next.terms = "You must accept the Terms & Conditions.";
    return next;
  }, [formData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
      phone: true,
      terms: true,
    });
    if (Object.keys(errors).length) return;
    setStatus({ loading: true, message: "", type: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data?.message || "Unable to create account.");
      }

      // Save token to localStorage
      const token = data.token || data.accessToken || data.access_token;
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
        }));
        
        // Update app state via onLogin callback
        if (onLogin) {
          onLogin({
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim() || undefined,
          });
        }
        
        setStatus({
          loading: false,
          message: "Registration successful! Redirecting...",
          type: "success",
        });
        setTimeout(() => navigate("/"), 1500);
      } else {
        throw new Error("Registration successful but no token received.");
      }
    } catch (error) {
      setStatus({
        loading: false,
        message: error.message || "Registration failed. Please try again.",
        type: "error",
      });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <div className="absolute inset-8 rounded-3xl border border-white/60 bg-white/30 blur-3xl" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 lg:flex-row">
        <div className="order-2 w-full rounded-[32px] bg-white/85 p-6 shadow-[0_30px_60px_rgba(12,91,85,0.12)] backdrop-blur lg:order-1 lg:w-3/5 lg:p-10 login-fade">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-[#1A8D84] font-semibold">PetRescue</p>
            <h1 className="text-4xl font-bold text-[#0C2B2C]">Create your account</h1>
            <p className="mt-2 text-[#4A5562]">Join thousands of rescuers and adopters safeguarding every animal story.</p>
          </div>
          <form className="space-y-6" onSubmit={handleSubmit} noValidate aria-live="polite">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.name && errors.name ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  required
                  aria-invalid={touched.name && !!errors.name}
                />
                {touched.name && errors.name && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.email && errors.email ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                  required
                  aria-invalid={touched.email && !!errors.email}
                />
                {touched.email && errors.email && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="phone">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="mt-2 w-full rounded-2xl border border-[#E3E7E6] bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6]"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.password && errors.password ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  required
                  aria-invalid={touched.password && !!errors.password}
                />
                {touched.password && errors.password && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1F2E2F]" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className={`mt-2 w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] shadow-inner focus:border-[#1A8D84] focus:ring-2 focus:ring-[#9DE1D6] ${
                    touched.confirmPassword && errors.confirmPassword ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                  required
                  aria-invalid={touched.confirmPassword && !!errors.confirmPassword}
                />
                {touched.confirmPassword && errors.confirmPassword && (
                  <p className="mt-1 text-sm text-[#C24141]" role="alert">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-2xl border border-[#E3E7E6] bg-white/70 px-4 py-3 text-sm text-[#4A5562] shadow-inner">
              <input
                type="checkbox"
                className={`mt-1 rounded border-[#B7C4C1] text-[#1A8D84] focus:ring-[#1A8D84] ${
                  touched.terms && errors.terms ? "border-[#E17878]" : ""
                }`}
                checked={formData.terms}
                onChange={(e) => setFormData((prev) => ({ ...prev, terms: e.target.checked }))}
                onBlur={() => setTouched((prev) => ({ ...prev, terms: true }))}
                required
              />
              <span>
                I agree to the{" "}
                <button type="button" className="font-semibold text-[#1A8D84] underline-offset-4 hover:underline">
                  Terms & Conditions
                </button>
              </span>
            </label>
            {touched.terms && errors.terms && (
              <p className="text-sm text-[#C24141]" role="alert">
                {errors.terms}
              </p>
            )}
            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-2xl bg-[#1A8D84] px-4 py-3 font-semibold text-white shadow-lg shadow-[#1A8D84]/30 transition hover:-translate-y-0.5 hover:bg-[#15766E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#95DED6]"
              disabled={status.loading}
            >
              {status.loading && (
                <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white/60 border-t-white" />
              )}
              {status.loading ? "Creating account..." : "Register"}
            </button>
            {status.message && (
              <p
                className={`rounded-2xl px-4 py-3 text-sm ${
                  status.type === "error" ? "bg-[#FEECEC] text-[#B42318]" : "bg-[#E6F6F2] text-[#0C5B55]"
                }`}
              >
                {status.message}
              </p>
            )}
            <p className="text-center text-sm text-[#4A5562]">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[#1A8D84] underline-offset-4 hover:underline">
                Login
              </Link>
            </p>
          </form>
        </div>
        <div className="order-1 w-full lg:order-2 lg:w-2/5">
          <RegisterMoodboard />
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;