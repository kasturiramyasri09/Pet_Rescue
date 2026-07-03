import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../api/authAPI';
import PetImageSlider from '../components/PetImageSlider';

const LoginOverlayContent = () => (
  <>
    <div>
      <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs uppercase tracking-[0.4em]">
        🐾 Trusted Network
      </p>
      <h2 className="mt-6 text-3xl font-semibold leading-tight">
        "Every login keeps another tail wagging."
      </h2>
      <p className="mt-4 text-sm text-white/80">
        Secure, NGO-backed access for families, rescuers, and adoption counselors.
      </p>
    </div>

    <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white/10 p-4 text-sm backdrop-blur">
      <div>
        <p className="text-3xl font-bold text-[#FFF4E1]">50+</p>
        <p className="text-white/80">NGO partners</p>
      </div>
      <div>
        <p className="text-3xl font-bold text-[#FFF4E1]">98%</p>
        <p className="text-white/80">Reunite rate</p>
      </div>
    </div>
  </>
);

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({ loading: false, message: '', type: '' });

  // VALIDATION
  const errors = useMemo(() => {
    const next = {};
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!formData.password || formData.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    return next;
  }, [formData]);

  // SUBMIT HANDLER
  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });

    if (Object.keys(errors).length) return;
    setStatus({ loading: true, message: '', type: '' });

    try {
      const payload = {
        email: formData.email.trim(),
        password: formData.password,
      };

      // Use the loginUser function which now points to /api/auth/login
      const response = await loginUser(payload);
      
      // The backend should return { token, user } on success
      const { token, user } = response;

      if (!token || !user) {
        throw new Error("Invalid response from server");
      }

      // Save in AuthContext
      login({
          token,
          profile: user,
          role: user.role,
        });

        // 🔥 REQUIRED FOR NOTIFICATIONS & ROUTING
        localStorage.setItem('token', token);
        localStorage.setItem('role', user.role);


      setStatus({
        loading: false,
        message: "Login successful! Redirecting...",
        type: "success",
      });

      // Redirect based on user role
      setTimeout(() => {
        if (user.role === 'admin' || user.role === 'superadmin') {
          navigate('/admin-dashboard', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }, 600);

    } catch (error) {
      console.error('Login error:', error);
      setStatus({
        loading: false,
        message: error.message || "Failed to login. Please check your credentials and try again.",
        type: "error",
      });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 bg-gradient-to-br from-[#F5FBF9] via-[#FFF4E1] to-[#FDECEF]">
      <div className="absolute inset-8 rounded-3xl border border-white/60 bg-white/30 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 lg:flex-row">
        {/* FORM */}
        <div className="w-full rounded-[32px] bg-white/80 p-6 shadow-[0_30px_60px_rgba(12,91,85,0.12)] backdrop-blur lg:w-3/5 lg:p-10 login-fade">

          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-[#1A8D84] font-semibold">PetRescue</p>
            <h1 className="text-4xl font-bold text-[#0C2B2C]">Welcome back</h1>
            <p className="mt-2 text-[#4A5562]">Log in to continue</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2E2F]">Email</label>
              <div className="relative mt-2">
                <input
                  type="email"
                  className={`peer w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] ${
                    touched.email && errors.email ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                  placeholder="your@email.com"
                  required
                />
              </div>
              {touched.email && errors.email && (
                <p className="mt-1 text-sm text-[#C24141]">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2E2F]">
                Password
              </label>
              <div className="relative mt-2">
                <input
                  type="password"
                  className={`peer w-full rounded-2xl border bg-white/70 px-4 py-3 text-[#0C2B2C] ${
                    touched.password && errors.password ? "border-[#E17878]" : "border-[#E3E7E6]"
                  }`}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, password: e.target.value }))
                  }
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  required
                />
              </div>
              {touched.password && errors.password && (
                <p className="mt-1 text-sm text-[#C24141]">{errors.password}</p>
              )}
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-2xl bg-[#1A8D84] px-4 py-3 font-semibold text-white shadow-lg"
              disabled={status.loading}
            >
              {status.loading ? "Signing in..." : "Login"}
            </button>

            {/* MESSAGE */}
            {status.message && (
              <p
                className={`rounded-2xl px-4 py-3 text-sm ${
                  status.type === "error"
                    ? "bg-[#FEECEC] text-[#B42318]"
                    : "bg-[#E6F6F2] text-[#0C5B55]"
                }`}
              >
                {status.message}
              </p>
            )}

            {/* REGISTER LINK */}
            <p className="text-center text-sm text-[#4A5562]">
              New here?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#1A8D84] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </form>
        </div>

        {/* IMAGE SLIDER */}
        <div className="w-full lg:w-2/5">
          <PetImageSlider overlayContent={<LoginOverlayContent />} />
        </div>
      </div>
    </div>
  );
};

export default Login;




