import { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  Building2,
  Mail,
  Lock,
  User,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { api } from '../lib/api';

export function LandingPage({ onAuthSuccess, initialTab = 'login' }) {
  const [authTab, setAuthTab] = useState(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('kp@zoominfolite.com');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupCompany, setSignupCompany] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: loginEmail.trim(),
        password: loginPassword,
      });

      const rawUser = data?.user || data?.data?.user || data?.data || data || {};
      const token =
        data?.access_token ||
        data?.token ||
        data?.accessToken ||
        data?.tokens?.access_token ||
        data?.tokens?.accessToken ||
        data?.data?.access_token ||
        data?.data?.token ||
        data?.data?.tokens?.access_token ||
        '';
      if (token) {
        try {
          localStorage.setItem('zoominfo_token', token);
        } catch {
          // ignore storage errors
        }
      }
      const resolvedEmail = rawUser.email || loginEmail.trim();
      const resolvedName =
        rawUser.name || rawUser.fullName || rawUser.username || resolvedEmail.split('@')[0];
      const initials = resolvedName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

      const rawOrgs =
        data?.organizations ||
        rawUser.organizations ||
        rawUser.orgs ||
        rawUser.workspaces ||
        [];
      const normalizedOrgs = Array.isArray(rawOrgs) && rawOrgs.length > 0
        ? rawOrgs.map((o, idx) =>
            typeof o === 'string'
              ? { id: `org-${idx + 1}`, name: o, role: rawUser.role || 'Member' }
              : {
                  id: o.id || o._id || `org-${idx + 1}`,
                  name: o.name || o.organizationName || `Org ${idx + 1}`,
                  role: o.role || rawUser.role || 'Member',
                }
          )
        : [];

      onAuthSuccess({
        id: rawUser.id || rawUser._id || '',
        name: resolvedName,
        email: resolvedEmail,
        role: rawUser.role || 'Member',
        company: rawUser.company || rawUser.organization || '',
        phone: rawUser.phone || '',
        credits: rawUser.credits ?? 10,
        initials: initials || 'ZU',
        organizations: normalizedOrgs,
        token,
        isNew: false,
      });
    } catch (err) {
      if (err.response) {
        const msg = err.response.data?.message || err.response.data?.error;
        setError(msg || `Login failed (${err.response.status})`);
      } else {
        setError('Unable to connect to http://localhost:3000/api/auth/login. Make sure the backend server is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = (e) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      setError('Please fill in your name, work email, and password.');
      return;
    }
    setError('');
    const initials = signupName
      .trim()
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
    onAuthSuccess({
      name: signupName.trim(),
      email: signupEmail.trim(),
      company: signupCompany.trim(),
      initials: initials || 'ZU',
      isNew: true,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1020] text-white relative overflow-x-hidden">
      {/* Background decorative gradients */}
      <div className="pointer-events-none fixed -top-32 -left-32 w-[540px] h-[540px] rounded-full bg-[#6D28D9]/25 blur-3xl" />
      <div className="pointer-events-none fixed top-1/3 -right-32 w-[480px] h-[480px] rounded-full bg-[#4F46E5]/20 blur-3xl" />

      {/* Top Landing Navbar */}
      <header className="relative z-10 border-b border-white/10 bg-[#0B1020]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 select-none">
            <div className="w-8 h-8 rounded-lg bg-[#E51A1E] flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                <path
                  d="M6.5 7H16.5L7.5 17H17.5"
                  stroke="white"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="17.5" cy="7" r="1.3" fill="white" />
                <circle cx="6.5" cy="17" r="1.3" fill="white" />
              </svg>
            </div>
            <div className="flex items-baseline text-[20px] tracking-tight">
              <span className="font-bold text-white">zoominfo</span>
              <span className="font-normal text-slate-400 ml-0.5">lite</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] text-slate-300">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#features" className="hover:text-white transition">Database</a>
            <a href="#features" className="hover:text-white transition">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className="px-4 py-2 text-[13px] font-medium text-slate-200 hover:text-white transition cursor-pointer"
            >
              Log In
            </button>
            <Button
              size="pill"
              onClick={() => setAuthTab('signup')}
              className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none"
            >
              Get Started Free
            </Button>
          </div>
        </div>
      </header>

      {/* Main Hero + Auth Card */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Hero Copy */}
        <div className="lg:col-span-7 space-y-6">
          <Badge className="bg-white/10 text-purple-200 border border-white/15 px-3 py-1 rounded-full text-[12px] font-medium">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            AI-Powered B2B Prospecting Platform
          </Badge>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
            Find &amp; connect with your{' '}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#818CF8] to-[#38BDF8] bg-clip-text text-transparent">
              next best customers
            </span>
          </h1>

          <p className="text-[16px] text-slate-300 max-w-xl leading-relaxed">
            Search 70,000+ companies and 4.4M+ verified contacts. Reveal direct dials and business
            emails in one click, build custom lists, and sync directly with your CRM.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 max-w-xl">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <div className="text-xl font-bold text-white">70,137+</div>
              <div className="text-[12px] text-slate-400 mt-0.5">Verified Companies</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <div className="text-xl font-bold text-white">4.48M+</div>
              <div className="text-[12px] text-slate-400 mt-0.5">Direct Contacts</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <div className="text-xl font-bold text-emerald-400">98%</div>
              <div className="text-[12px] text-slate-400 mt-0.5">Data Accuracy</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-[13px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              10 free monthly credits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              No credit card required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Instant CSV export
            </span>
          </div>
        </div>

        {/* Right Auth Card (Login / Sign Up) */}
        <div className="lg:col-span-5">
          <Card className="bg-white text-slate-900 rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden">
            <Tabs
              value={authTab}
              onValueChange={(val) => {
                setAuthTab(val);
                setError('');
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-2 px-0 border-b border-slate-200 bg-slate-50/70">
                <TabsTrigger
                  value="login"
                  className="justify-center py-3.5 text-[14px] data-[state=active]:bg-white data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900"
                >
                  Log In
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="justify-center py-3.5 text-[14px] data-[state=active]:bg-white data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900"
                >
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <div className="p-6">
                {error && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[12.5px]">
                    {error}
                  </div>
                )}

                {/* Log In Form */}
                <TabsContent value="login" className="mt-0 space-y-4">
                  <div>
                    <h2 className="text-[18px] font-bold text-slate-900">Welcome back</h2>
                    <p className="text-[12.5px] text-slate-500 mt-0.5">
                      Sign in to access your saved searches, lists, and credits.
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-3.5">
                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="pl-9 h-10"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[12px] font-medium text-slate-700">Password</label>
                        <button
                          type="button"
                          className="text-[11.5px] font-medium text-[#4F46E5] hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="pl-9 pr-9 h-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-10 bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none font-semibold shadow-sm gap-2"
                    >
                      <span>{isLoading ? 'Signing in...' : 'Log In to Workspace'}</span>
                      {!isLoading && <ArrowRight className="w-4 h-4" />}
                    </Button>
                  </form>

                  <div className="relative py-1">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-slate-200" />
                    </div>
                    <div className="relative flex justify-center text-[11px] uppercase">
                      <span className="bg-white px-2 text-slate-400">or continue with</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        onAuthSuccess({ name: 'Google User', email: 'kp@zoominfolite.com', initials: 'KP', isNew: false })
                      }
                      className="h-9 text-[12.5px]"
                    >
                      Google
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        onAuthSuccess({ name: 'Microsoft User', email: 'kp@zoominfolite.com', initials: 'KP', isNew: false })
                      }
                      className="h-9 text-[12.5px]"
                    >
                      Microsoft
                    </Button>
                  </div>
                </TabsContent>

                {/* Sign Up Form */}
                <TabsContent value="signup" className="mt-0 space-y-4">
                  <div>
                    <h2 className="text-[18px] font-bold text-slate-900">Create your free account</h2>
                    <p className="text-[12.5px] text-slate-500 mt-0.5">
                      Start prospecting immediately with 10 free contact reveals.
                    </p>
                  </div>

                  <form onSubmit={handleSignup} className="space-y-3">
                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          placeholder="e.g. Alex Rivera"
                          className="pl-9 h-9.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1">
                        Work Email <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type="email"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="pl-9 h-9.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1">
                        Company Name
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          value={signupCompany}
                          onChange={(e) => setSignupCompany(e.target.value)}
                          placeholder="e.g. Acme Corp"
                          className="pl-9 h-9.5"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-700 mb-1">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Create a password"
                          className="pl-9 pr-9 h-9.5"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-10 bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none font-semibold shadow-sm gap-2 mt-1"
                    >
                      <span>Create Free Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </form>
                </TabsContent>
              </div>
            </Tabs>
          </Card>
        </div>
      </main>

      {/* Bottom Features Strip */}
      <section id="features" className="relative z-10 border-t border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#6D28D9]/30 text-purple-300 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-semibold text-white">AI List Builder</h3>
              <p className="text-[12.5px] text-slate-400 mt-1">
                Describe your ideal customer profile in plain English and get instant matching accounts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#4F46E5]/30 text-indigo-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-semibold text-white">Verified Contact Reveal</h3>
              <p className="text-[12.5px] text-slate-400 mt-1">
                Unlock A+ verified emails, direct dials, and mobile numbers with one click.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-semibold text-white">Custom Lists &amp; Quick View</h3>
              <p className="text-[12.5px] text-slate-400 mt-1">
                Save target companies and contacts into custom tabs, manage statuses, and export CSVs.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
