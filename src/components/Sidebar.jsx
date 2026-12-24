import { useState } from 'react';
import {
  Building2,
  UserCircle,
  Bookmark,
  ListChecks,
  Send,
  Globe,
  Puzzle,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  ChevronDown,
  Rocket,
  ArrowRight,
  PlusCircle,
  ShieldCheck,
  KeyRound,
  Users,
  Target,
} from 'lucide-react';

export function Sidebar({ activeNav, onSelectNav, collapsed, onToggleCollapse, onUpgradeClick }) {
  const [contactsOpen, setContactsOpen] = useState(true);

  const navItems = [
    { id: 'account', label: 'Account', icon: Building2 },
    { id: 'leads', label: 'Leads', icon: Target },
    { id: 'create-company', label: 'Create Company', icon: PlusCircle },
    {
      id: 'my-contacts',
      label: 'My Contacts',
      icon: UserCircle,
      children: [
        { id: 'saved', label: 'Saved', icon: Bookmark },
        { id: 'lists', label: 'Lists', icon: ListChecks },
      ],
    },
    { id: 'scheduled-emails', label: 'Scheduled Emails', icon: Send },
    { id: 'web-visits', label: 'Web Visits', icon: Globe },
    { id: 'crm-integrations', label: 'CRM Integrations', icon: Puzzle },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'roles', label: 'Roles', icon: ShieldCheck },
    { id: 'permissions', label: 'Permissions', icon: KeyRound },
  ];

  return (
    <aside
      className={`bg-gradient-to-b from-[#0F1629] via-[#131C35] to-[#1D1538] text-slate-200 shrink-0 flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${collapsed ? 'w-16' : 'w-[220px]'
        }`}
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#6D28D9]/25 blur-2xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="h-12 px-4 flex items-center justify-between">
          {!collapsed && <span className="text-[13.5px] font-semibold text-white/90">Navigation</span>}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer ml-auto"
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav List */}
        <ul className="px-3 py-1 space-y-1 text-[13px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const hasChildren = Boolean(item.children);

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (hasChildren && !collapsed) {
                      setContactsOpen((prev) => !prev);
                    } else {
                      onSelectNav(item.id);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition cursor-pointer ${isActive
                    ? 'bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] text-white font-medium shadow-md shadow-indigo-950/40'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white font-normal'
                    }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {hasChildren && !collapsed && (
                    <span className="text-slate-400">
                      {contactsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </span>
                  )}
                </button>

                {hasChildren && contactsOpen && !collapsed && (
                  <ul className="mt-1 ml-3 pl-3 border-l border-white/10 space-y-0.5">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive = activeNav === child.id;
                      return (
                        <li key={child.id}>
                          <button
                            type="button"
                            onClick={() => onSelectNav(child.id)}
                            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] transition cursor-pointer ${childActive
                              ? 'bg-white/12 text-white font-medium'
                              : 'text-slate-400 hover:bg-white/8 hover:text-white'
                              }`}
                          >
                            <ChildIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{child.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom Upgrade to Pro Card */}
      {!collapsed && (
        <div className="p-3 relative z-10">
          <div className="rounded-2xl bg-gradient-to-br from-white/12 to-white/5 border border-white/15 p-3.5 backdrop-blur-sm space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#6D28D9]/40 flex items-center justify-center">
              <Rocket className="w-4 h-4 text-rose-300" />
            </div>
            <div>
              <div className="text-[13.5px] font-semibold text-white">Upgrade to Pro</div>
              <p className="text-[11.5px] text-slate-300/90 leading-relaxed mt-0.5">
                Get more credits, advanced filters, and CRM sync.
              </p>
            </div>
            <button
              type="button"
              onClick={onUpgradeClick}
              className="w-full py-2 px-3 rounded-xl bg-white/95 hover:bg-white text-[#4F46E5] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <span>Upgrade Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
