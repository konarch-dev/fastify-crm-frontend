import { useState } from 'react';
import {
  ExternalLink,
  X,
  Link2,
  MoreVertical,
  FileText,
  MapPin,
  Users,
  DollarSign,
  Building2,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';
import { Card } from './ui/card';
import { CompanyLogo } from './CompanyLogos';

export function QuickViewSidebar({ company, onClose, onOpenFullProfile, onShare }) {
  const [expandedDesc, setExpandedDesc] = useState(false);

  if (!company) return null;

  return (
    <Card className="w-full lg:w-[330px] shrink-0 self-start overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <span className="text-[15px] font-semibold text-slate-900">Overview</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenFullProfile(company)}
            title="Open full company profile"
            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close overview"
            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 text-[13px] overflow-y-auto max-h-[calc(100vh-180px)] custom-scrollbar">
        {/* Company Title Row */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1.5">
              <CompanyLogo id={company.id} name={company.name} />
            </div>
            <span className="w-4 h-4 rounded-full bg-[#4F46E5] text-white flex items-center justify-center absolute -bottom-1 -right-1 ring-2 ring-white">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenFullProfile(company)}
            className="text-[16px] font-semibold text-[#0B5CFF] hover:underline text-left cursor-pointer truncate"
          >
            {company.name}
          </button>
        </div>

        {/* Share Row */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center border border-slate-200 rounded-full overflow-hidden divide-x divide-slate-200">
            <button
              type="button"
              onClick={() => onShare?.(company)}
              className="px-2.5 py-1.5 hover:bg-slate-50 text-[#0B5CFF] cursor-pointer"
              title="Copy link"
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onShare?.(company)}
              className="px-3 py-1.5 text-[12.5px] font-medium text-[#0B5CFF] hover:bg-slate-50 cursor-pointer"
            >
              Share
            </button>
          </div>
          <button
            type="button"
            className="p-1.5 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        <hr className="border-slate-200" />

        {/* Company Details Header */}
        <button
          type="button"
          onClick={() => onOpenFullProfile(company)}
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-slate-800 hover:text-[#0B5CFF] cursor-pointer"
        >
          <span>Company Details</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        </button>

        {/* Description */}
        <div className="flex items-start gap-2.5">
          <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-[12.5px] text-slate-500 mb-0.5">Description</div>
            <p className={`text-[12.5px] text-slate-800 leading-relaxed ${expandedDesc ? '' : 'line-clamp-2'}`}>
              {company.description}
            </p>
            <button
              type="button"
              onClick={() => setExpandedDesc((v) => !v)}
              className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#0B5CFF] hover:underline cursor-pointer"
            >
              <span>{expandedDesc ? 'Show Less' : 'Show More'}</span>
              {expandedDesc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* HQ Location */}
        <div className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] text-slate-500 mb-0.5">HQ Location</div>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[12.5px] text-slate-800 leading-snug">{company.hqAddress}</span>
              <MapPin className="w-3.5 h-3.5 text-[#0B5CFF] fill-[#0B5CFF]/15 shrink-0 mt-0.5" />
            </div>
          </div>
        </div>

        {/* Employees */}
        <div className="flex items-start gap-2.5">
          <Users className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-[12.5px] text-slate-500 mb-0.5">Employees</div>
            <button
              type="button"
              onClick={() => onOpenFullProfile(company, 'employees')}
              className="text-[12.5px] font-medium text-[#0B5CFF] hover:underline cursor-pointer"
            >
              {company.employees}
            </button>
          </div>
        </div>

        {/* Revenue */}
        <div className="flex items-start gap-2.5">
          <DollarSign className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-[12.5px] text-slate-500 mb-0.5">Revenue</div>
            <div className="text-[12.5px] text-slate-800 font-medium">{company.revenue}</div>
          </div>
        </div>

        {/* Industry */}
        <div className="flex items-start gap-2.5">
          <Building2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-[12.5px] text-slate-500 mb-0.5">Industry</div>
            <div className="text-[12.5px] text-slate-800">{company.industry}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}
