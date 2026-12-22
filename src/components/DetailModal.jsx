import { Building2, MapPin, Users, DollarSign, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CompanyLogo } from './CompanyLogos';

export function DetailModal({
  item,
  type,
  isUnlocked,
  onUnlock,
  onClose,
  credits,
}) {
  if (!item) return null;

  return (
    <dialog open className="modal modal-open bg-slate-900/40 backdrop-blur-[1px]">
      <div className="modal-box max-w-lg bg-white border border-slate-200 rounded-xl p-0 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            {type === 'companies' ? (
              <CompanyLogo id={item.id} name={item.name} />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#E8F0FE] text-[#0B5CFF] font-semibold text-sm flex items-center justify-center shrink-0">
                {item.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-[16px] font-semibold text-slate-900 truncate">{item.name}</h3>
              <p className="text-[12.5px] text-slate-500 truncate">
                {type === 'companies' ? item.industry : `${item.title} • ${item.company}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-[13px]">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="flex items-center gap-1.5 text-slate-500 text-[11.5px] mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Location</span>
              </div>
              <div className="font-medium text-slate-800">{item.location}</div>
            </div>

            {type === 'companies' ? (
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-1.5 text-slate-500 text-[11.5px] mb-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Employees</span>
                </div>
                <div className="font-medium text-slate-800">{item.employees}</div>
              </div>
            ) : (
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-1.5 text-slate-500 text-[11.5px] mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Accuracy Score</span>
                </div>
                <div className="font-medium text-slate-800">{item.accuracy}% Verified</div>
              </div>
            )}

            {type === 'companies' && (
              <>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center gap-1.5 text-slate-500 text-[11.5px] mb-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Annual Revenue</span>
                  </div>
                  <div className="font-medium text-slate-800">{item.revenue}</div>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center gap-1.5 text-slate-500 text-[11.5px] mb-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Primary Industry</span>
                  </div>
                  <div className="font-medium text-slate-800 truncate">{item.industry}</div>
                </div>
              </>
            )}
          </div>

          {/* Unlocked / Locked Contact Info */}
          <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-slate-800">Direct Contact Details</span>
              {isUnlocked ? (
                <Badge variant="success">Unlocked</Badge>
              ) : (
                <Badge variant="purple">1 Credit</Badge>
              )}
            </div>
            {isUnlocked ? (
              <div className="space-y-1 text-[12.5px] text-slate-700">
                <div>
                  Email:{' '}
                  <span className="font-medium text-[#0B5CFF]">
                    {item.name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12)}@company.com
                  </span>
                </div>
                <div>
                  Direct Phone: <span className="font-medium text-slate-800">+1 (555) 234-8910</span>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] text-slate-500">
                Reveal verified email and direct-dial phone numbers using 1 credit ({credits} remaining).
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {!isUnlocked && (
            <Button
              size="sm"
              disabled={credits <= 0}
              onClick={() => onUnlock(item.id)}
              className="gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Reveal Details (1 Credit)
            </Button>
          )}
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
