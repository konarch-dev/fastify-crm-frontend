import { useState } from 'react';
import {
  ChevronLeft,
  Link2,
  FileText,
  Phone,
  Globe,
  Calendar,
  TrendingUp,
  Mail,
  Smartphone,
  Bookmark,
  Crown,
  Info,
  Check,
} from 'lucide-react';
import { Card } from './ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { CompanyLogo } from './CompanyLogos';

function ExecutiveCard({ exec, isRevealed, onReveal, credits }) {
  return (
    <div className="border border-slate-200 rounded-lg p-3.5 bg-white flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-lg bg-[#E8F0FE] text-[#0B5CFF] font-semibold text-xs flex items-center justify-center">
            {exec.initials}
          </div>
          <span className="w-4 h-4 rounded-full bg-[#312E81] text-white text-[9px] font-bold flex items-center justify-center absolute -bottom-1 -right-1 ring-2 ring-white">
            A
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold text-[#0B5CFF] truncate">{exec.name}</div>
          <div className="text-[12px] text-slate-600 truncate">{exec.title}</div>
          {isRevealed && (
            <div className="text-[11.5px] text-emerald-700 font-medium mt-0.5 truncate">
              {exec.name.toLowerCase().replace(/\s+/g, '.')}@company.com • (206) 555-0142
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isRevealed ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11.5px] font-medium">
            <Check className="w-3 h-3" />
            Revealed
          </span>
        ) : (
          <button
            type="button"
            disabled={credits <= 0}
            onClick={() => onReveal(exec.id)}
            className="px-3 py-1 rounded-full border border-[#0B5CFF] text-[#0B5CFF] hover:bg-[#EEF4FF] text-[12px] font-medium transition cursor-pointer disabled:opacity-40"
          >
            Reveal
          </button>
        )}

        <div className="hidden sm:inline-flex items-center border border-slate-200 rounded-md divide-x divide-slate-200 text-slate-400">
          <span className={`p-1.5 ${isRevealed ? 'text-[#0B5CFF]' : ''}`} title="Email">
            <Mail className="w-3.5 h-3.5" />
          </span>
          <span className={`p-1.5 ${isRevealed ? 'text-[#0B5CFF]' : ''}`} title="Direct Phone">
            <Phone className="w-3.5 h-3.5" />
          </span>
          <span className="p-1.5" title="Mobile">
            <Smartphone className="w-3.5 h-3.5" />
          </span>
        </div>

        <button
          type="button"
          className="p-1 text-[#0B5CFF] hover:bg-blue-50 rounded cursor-pointer"
          title="Save contact"
        >
          <Bookmark className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function CompanyProfilePage({
  company,
  initialTab = 'overview',
  onBack,
  onSelectCompany,
  unlockedIds,
  onUnlock,
  credits,
  onToast,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [readMore, setReadMore] = useState(false);

  if (!company) return null;

  const mgmt = company.managementLevels || {
    topContacts: 120000,
    nonManager: 80000,
    manager: 30000,
    director: 4000,
    vpLevel: 350,
    cLevel: 65,
  };

  const mgmtCards = [
    { label: 'Top Contacts', value: mgmt.topContacts, info: true },
    { label: 'Non-Manager', value: mgmt.nonManager },
    { label: 'Manager', value: mgmt.manager },
    { label: 'Director', value: mgmt.director },
    { label: 'VP-Level', value: mgmt.vpLevel },
    { label: 'C-Level', value: mgmt.cLevel },
  ];

  return (
    <div className="flex-1 min-w-0 px-5 py-4 flex flex-col gap-4">
      {/* Top Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13.5px]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Companies Search</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-900">{company.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center border border-slate-200 bg-white rounded-full overflow-hidden divide-x divide-slate-200">
            <button
              type="button"
              onClick={() => onToast?.(`Copied link to ${company.name}`)}
              className="px-2.5 py-1.5 hover:bg-slate-50 text-[#0B5CFF] cursor-pointer"
              title="Copy link"
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToast?.(`Shared ${company.name} profile`)}
              className="px-3 py-1.5 text-[12.5px] font-medium text-[#0B5CFF] hover:bg-slate-50 cursor-pointer"
            >
              Share
            </button>
          </div>
          <button
            type="button"
            onClick={() => onToast?.('Update suggestion submitted')}
            className="text-[12.5px] font-medium text-[#0B5CFF] hover:underline cursor-pointer"
          >
            Suggest Update
          </button>
        </div>
      </div>

      {/* Company Header Summary Card */}
      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 shrink-0">
              <CompanyLogo id={company.id} name={company.name} />
            </div>
            <div>
              <h1 className="text-[20px] font-semibold text-slate-900 leading-tight">{company.name}</h1>
              <a
                href={`https://${company.website}`}
                target="_blank"
                rel="noreferrer"
                className="text-[13px] text-[#0B5CFF] hover:underline inline-block mt-0.5"
              >
                {company.website}
              </a>
              <div className="flex items-center gap-2 mt-2 text-slate-600">
                <span className="w-5 h-5 rounded bg-slate-700 text-white text-[10px] font-bold flex items-center justify-center">
                  in
                </span>
                <span className="w-5 h-5 rounded bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center">
                  f
                </span>
                <span className="w-5 h-5 rounded bg-slate-700 text-white text-[10px] font-bold flex items-center justify-center">
                  𝕏
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 text-[12.5px] flex-1 max-w-2xl">
            <div className="flex gap-2">
              <span className="text-slate-500 shrink-0">Location:</span>
              <span className="text-slate-800 font-medium">{company.hqAddress}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500 shrink-0">Industry:</span>
              <span className="text-slate-800 font-medium">{company.industry}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500 shrink-0">Employees:</span>
              <span className="text-slate-800 font-medium">{company.employees}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500 shrink-0">Revenue:</span>
              <span className="text-slate-800 font-medium">{company.revenue}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
        <Card className="overflow-hidden">
          <TabsList className="px-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="employees">Employees</TabsTrigger>
            <TabsTrigger value="similar">Similar Companies</TabsTrigger>
            <TabsTrigger value="web-visits">Web Visits</TabsTrigger>
            <TabsTrigger value="premium" className="gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>Premium Features</span>
            </TabsTrigger>
          </TabsList>
        </Card>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left: Company Details */}
            <Card className="lg:col-span-5 p-5 space-y-4">
              <h2 className="text-[16px] font-semibold text-slate-900">Company Details</h2>

              <div className="flex items-start gap-2.5 text-[13px]">
                <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className={`text-slate-700 leading-relaxed ${readMore ? '' : 'line-clamp-4'}`}>
                    {company.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReadMore((v) => !v)}
                    className="mt-1 text-[12.5px] font-medium text-[#0B5CFF] hover:underline cursor-pointer"
                  >
                    {readMore ? 'Read Less' : 'Read More'}
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-1 text-[13px]">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-600">HQ Phone:</span>
                  <span className="text-[#0B5CFF] font-medium">{company.hqPhone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-600">Domain Rank:</span>
                  <span className="text-slate-900 font-medium">{company.domainRank}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-600">Year Founded:</span>
                  <span className="text-slate-900 font-medium">{company.yearFounded}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-600">Ticker :</span>
                  <span className="text-slate-900 font-medium">{company.ticker}</span>
                </div>
              </div>
            </Card>

            {/* Right: Top Executives */}
            <Card className="lg:col-span-7 p-5 space-y-3.5">
              <h2 className="text-[16px] font-semibold text-slate-900">Top Executives</h2>
              <div className="space-y-2.5">
                {company.executives.map((exec) => (
                  <ExecutiveCard
                    key={exec.id}
                    exec={exec}
                    isRevealed={unlockedIds.includes(exec.id)}
                    onReveal={onUnlock}
                    credits={credits}
                  />
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="mt-0 space-y-4">
          <Card className="p-5 space-y-3.5">
            <h2 className="text-[16px] font-semibold text-slate-900">Employees by Management Level</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {mgmtCards.map((stat) => (
                <div
                  key={stat.label}
                  className="border border-slate-200 rounded-lg p-3 text-center bg-white hover:border-blue-300 transition"
                >
                  <div className="text-[12.5px] font-semibold text-slate-800 flex items-center justify-center gap-1">
                    <span>{stat.label}</span>
                    {stat.info && <Info className="w-3.5 h-3.5 text-slate-400" />}
                  </div>
                  <div className="text-[14px] font-semibold text-[#0B5CFF] mt-1">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3.5">
            <h2 className="text-[16px] font-semibold text-slate-900">Top Executives</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {company.executives.map((exec) => (
                <ExecutiveCard
                  key={exec.id}
                  exec={exec}
                  isRevealed={unlockedIds.includes(exec.id)}
                  onReveal={onUnlock}
                  credits={credits}
                />
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Similar Companies Tab */}
        <TabsContent value="similar" className="mt-0">
          <Card className="p-5 space-y-4">
            <h2 className="text-[16px] font-semibold text-slate-900">Similar Companies</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {company.similarCompanies.map((sim, idx) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => onSelectCompany?.(sim.id)}
                  className="border border-slate-200 rounded-lg p-3.5 bg-white hover:border-[#0B5CFF] hover:shadow-xs transition flex items-center gap-3 text-left cursor-pointer group"
                >
                  <span className="w-7 h-7 rounded-full border border-slate-200 text-[12px] font-medium text-slate-500 flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <CompanyLogo id={sim.id} name={sim.name} />
                  <span className="text-[13.5px] font-medium text-slate-800 group-hover:text-[#0B5CFF] truncate">
                    {sim.name}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Web Visits Tab */}
        <TabsContent value="web-visits" className="mt-0">
          <Card className="p-8 text-center space-y-2">
            <h2 className="text-[16px] font-semibold text-slate-900">Web Visits Activity</h2>
            <p className="text-[13px] text-slate-500 max-w-md mx-auto">
              Track when {company.name} visits your website and see which pages they view in real time.
            </p>
          </Card>
        </TabsContent>

        {/* Premium Features Tab */}
        <TabsContent value="premium" className="mt-0">
          <Card className="p-8 text-center space-y-3">
            <Crown className="w-8 h-8 text-amber-500 mx-auto" />
            <h2 className="text-[16px] font-semibold text-slate-900">Unlock Premium Intelligence</h2>
            <p className="text-[13px] text-slate-500 max-w-md mx-auto">
              Upgrade to access org charts, real-time buyer intent signals, and unlimited CRM exports for {company.name}.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
