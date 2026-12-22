import { useState } from 'react';
import { X, BookmarkCheck, Check, Sparkles, Upload, ListPlus, User, Mail, Building2, Shield, Phone, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

export function SaveSearchModal({ open, onClose, onSave, activePills }) {
  const [name, setName] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim());
    setName('');
    onClose();
  };

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[2px]">
      <div className="modal-box max-w-md bg-white border border-slate-200 rounded-xl p-0 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="w-4.5 h-4.5 text-[#0B63F6]" />
            <h3 className="text-[15px] font-semibold text-slate-900">Save Current Search</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
              Search Name
            </label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Enterprise Automotive & Tech"
            />
          </div>

          {activePills.length > 0 && (
            <div>
              <div className="text-[12px] text-slate-500 mb-1.5">Included Filters</div>
              <div className="flex flex-wrap gap-1.5">
                {activePills.map((pill) => (
                  <Badge key={pill} variant="default" className="text-[11.5px]">
                    {pill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!name.trim()}>
              Save Search
            </Button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}

export function PricingModal({ open, onClose, onSelectPlan }) {
  if (!open) return null;

  const plans = [
    {
      name: 'Lite Free',
      price: '$0',
      period: '/month',
      desc: '10 monthly credits for quick prospecting',
      features: ['10 contact reveals / mo', 'Company overview & HQ details', 'Basic role & industry filters'],
      current: true,
    },
    {
      name: 'Growth',
      price: '$79',
      period: '/month',
      desc: 'For growing sales & recruiting teams',
      features: ['500 contact reveals / mo', 'AI list builder & buyer intent', 'CSV exports & CRM sync'],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      desc: 'Unlimited scale with API & org charts',
      features: ['Unlimited team seats', 'Full org charts & web visits', 'Dedicated customer success'],
    },
  ];

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[2px]">
      <div className="modal-box max-w-3xl bg-white border border-slate-200 rounded-2xl p-0 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="text-[17px] font-semibold text-slate-900">ZoomInfo Lite Plans</h3>
            <p className="text-[12.5px] text-slate-500">Upgrade to unlock buyer intent, org charts, and more credits</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-4 flex flex-col justify-between transition ${
                plan.popular
                  ? 'border-[#0B63F6] bg-[#EEF4FF]/30 shadow-sm ring-1 ring-[#0B63F6]/20'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-900 text-[15px]">{plan.name}</span>
                  {plan.popular && (
                    <Badge variant="purple" className="text-[10.5px]">
                      <Sparkles className="w-3 h-3" /> Popular
                    </Badge>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mb-1.5">
                  <span className="text-2xl font-bold text-slate-900">{plan.price}</span>
                  <span className="text-[12px] text-slate-500">{plan.period}</span>
                </div>
                <p className="text-[12px] text-slate-500 mb-4">{plan.desc}</p>
                <ul className="space-y-2 text-[12.5px] text-slate-700 mb-5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={plan.current ? 'outline' : 'default'}
                size="sm"
                className="w-full"
                disabled={plan.current}
                onClick={() => {
                  onSelectPlan(plan.name);
                  onClose();
                }}
              >
                {plan.current ? 'Current Plan' : `Choose ${plan.name}`}
              </Button>
            </div>
          ))}
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}

export function CreateListModal({ open, onClose, onCreate, selectedCount, entityType }) {
  const [name, setName] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim());
    setName('');
    onClose();
  };

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[2px]">
      <div className="modal-box max-w-md bg-white border border-slate-200 rounded-xl p-0 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <ListPlus className="w-4.5 h-4.5 text-[#6D28D9]" />
            <h3 className="text-[15px] font-semibold text-slate-900">
              Create {entityType === 'companies' ? 'Company' : 'Contact'} List
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
              List Name
            </label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                entityType === 'companies'
                  ? 'e.g. EV & Tech Targets'
                  : 'e.g. Enterprise Sales Leads'
              }
            />
            <p className="text-[11.5px] text-slate-500 mt-1.5">
              {selectedCount} {entityType === 'companies' ? 'company' : 'contact'}
              {selectedCount === 1 ? '' : 's'} will be saved to this list and opened as a tab.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!name.trim()}
              className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none"
            >
              Create List
            </Button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}

export function ProfileModal({ open, onClose, user, credits, onLogout }) {
  if (!open || !user) return null;

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[2px]">
      <div className="modal-box max-w-md bg-white border border-slate-200 rounded-2xl p-0 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-[#0F1629] to-[#1D1538] text-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6366F1] to-[#7C3AED] text-white text-sm font-bold flex items-center justify-center ring-2 ring-white/20">
              {user.initials || 'KP'}
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-white">{user.name}</h3>
              <p className="text-[12px] text-slate-300">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-[13px]">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-slate-500 flex items-center gap-2">
              <User className="w-4 h-4 text-[#6D28D9]" />
              Full Name
            </span>
            <span className="font-semibold text-slate-900">{user.name}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-slate-500 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#6D28D9]" />
              Email
            </span>
            <span className="font-medium text-slate-900">{user.email}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-slate-500 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#6D28D9]" />
              Role
            </span>
            <Badge variant="purple" className="text-[11.5px]">
              {user.role || 'Member'}
            </Badge>
          </div>

          {user.company && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#6D28D9]" />
                Company
              </span>
              <span className="font-medium text-slate-900">{user.company}</span>
            </div>
          )}

          {user.phone && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#6D28D9]" />
                Phone
              </span>
              <span className="font-medium text-slate-900">{user.phone}</span>
            </div>
          )}

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#EEF2FF]/70 border border-indigo-200/70">
            <span className="text-slate-700 font-medium">Available Credits</span>
            <span className="font-bold text-[#4F46E5]">{credits} Credits</span>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onClose();
              onLogout?.();
            }}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </Button>
          <Button type="button" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}

export function UploadListModal({ open, onClose, onUpload }) {
  if (!open) return null;

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[2px]">
      <div className="modal-box max-w-md bg-white border border-slate-200 rounded-xl p-0 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-[15px] font-semibold text-slate-900">Upload Target List</h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="border-2 border-dashed border-slate-300 hover:border-[#0B63F6] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-50/50">
            <Upload className="w-7 h-7 text-[#0B63F6] mb-2" />
            <span className="text-[13px] font-medium text-slate-800">
              Drop a CSV file or click to browse
            </span>
            <span className="text-[11.5px] text-slate-500 mt-1">
              Supports company domains, names, or contact emails
            </span>
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onUpload(file.name);
                  onClose();
                }
              }}
            />
          </label>
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onClose}>
          close
        </button>
      </form>
    </dialog>
  );
}
