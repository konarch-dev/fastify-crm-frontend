import { useEffect, useState } from 'react';
import { Bell, ChevronDown, LogOut, UserCircle, Building2, Clock } from 'lucide-react';

const TIME_ZONES = [
  { label: 'EST', tz: 'America/New_York' },
  { label: 'CST', tz: 'America/Chicago' },
  { label: 'MST', tz: 'America/Denver' },
  { label: 'PST', tz: 'America/Los_Angeles' },
  { label: 'IST', tz: 'Asia/Kolkata' },
];

function formatTz(date, tz) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function TopNavbar({
  sidebarCollapsed = false,
  userInitials = 'KP',
  userName = 'KP',
  userEmail = 'kp@zoominfolite.com',
  onOpenProfile,
  onLogout,
  organizations = [],
  activeOrgId = null,
  onSelectOrg,
}) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-15 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between shrink-0 z-30">
      {/* Left Brand Cap matching dark sidebar */}
      <div
        className={`h-full bg-[#0F1629] flex items-center gap-2.5 px-4 shrink-0 transition-all duration-200 select-none ${
          sidebarCollapsed ? 'w-16 justify-center' : 'w-[220px]'
        }`}
      >
        <div className="w-8 h-8 rounded-lg bg-[#E51A1E] flex items-center justify-center shadow-sm shrink-0">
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
        {!sidebarCollapsed && (
          <div className="flex items-baseline text-[19px] tracking-tight">
            <span className="font-bold text-white">zoominfo</span>
            <span className="font-normal text-slate-400 ml-0.5">lite</span>
          </div>
        )}
      </div>

      {/* Organization Tabs in Header */}
      {organizations.length > 0 && (
        <div className="hidden md:flex items-center gap-1.5 px-3 overflow-x-auto custom-scrollbar max-w-[440px] shrink-0 h-full">
          {organizations.map((org) => {
            const isActive = activeOrgId === org.id;
            return (
              <button
                key={org.id}
                type="button"
                onClick={() => onSelectOrg?.(isActive ? null : org.id)}
                title={org.name}
                className={`h-full inline-flex items-center gap-1.5 px-3 border-b-2 text-[13px] font-medium whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'border-[#6D28D9] text-[#6D28D9] bg-[#EDE9FE]/35 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Building2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#6D28D9]' : 'text-slate-400'}`} />
                <span className="truncate max-w-[150px]">{org.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right Controls */}
      <div className="flex items-center gap-3 pr-5">
        {/* Live World Time Zones */}
        <div className="hidden xl:flex items-center gap-3 bg-slate-50/90 border border-slate-200/80 rounded-full px-3.5 py-1.5 text-[11.5px] text-slate-600">
          <Clock className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
          {TIME_ZONES.map((item, idx) => (
            <span key={item.tz} className="inline-flex items-center gap-1 whitespace-nowrap">
              {idx > 0 && <span className="text-slate-300 mr-1.5">|</span>}
              <span className="font-semibold text-slate-800">{item.label}:</span>
              <span>{formatTz(now, item.tz)}</span>
            </span>
          ))}
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          title="Notifications"
          className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition cursor-pointer hidden sm:flex"
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="w-2 h-2 rounded-full bg-[#F43F5E] absolute top-1.5 right-1.5 ring-2 ring-white" />
        </button>

        {/* User Avatar + Dropdown */}
        <div className="relative">
          <button
            type="button"
            title={`Account (${userInitials})`}
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex items-center gap-1 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] to-[#7C3AED] text-white text-[12.5px] font-semibold flex items-center justify-center shadow-xs">
              {userInitials}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-800" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-11 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-3.5 py-2.5 border-b border-slate-100">
                <div className="text-[13px] font-semibold text-slate-900 truncate">{userName}</div>
                <div className="text-[11.5px] text-slate-500 truncate">{userEmail}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  onOpenProfile?.();
                }}
                className="w-full px-3.5 py-2 text-left text-[12.5px] text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <UserCircle className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full px-3.5 py-2 text-left text-[12.5px] text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
