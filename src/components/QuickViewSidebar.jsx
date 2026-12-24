import { useState } from 'react';
import {
  ExternalLink,
  X,
  Link2,
  MoreVertical,
  FileText,
  MapPin,
  Users,
  Building2,
  ChevronDown,
  ChevronUp,
  Check,
  Phone,
  Mail,
  Globe,
  UserCheck,
  Tag,
} from 'lucide-react';
import { Card } from './ui/card';
import { CompanyLogo } from './CompanyLogos';

export function QuickViewSidebar({ company, onClose, onOpenFullProfile, onShare }) {
  const [expandedDesc, setExpandedDesc] = useState(false);

  if (!company) return null;

  const phones =
    company.companyPhones && company.companyPhones.length > 0
      ? company.companyPhones
      : company.hqPhone && company.hqPhone !== '(—)'
      ? [company.hqPhone]
      : [];

  const emails = company.companyEmails || [];
  const contacts = company.companyContacts || [];
  const hqText =
    company.hqAddress && company.location && company.hqAddress !== company.location
      ? `${company.hqAddress}, ${company.location}`
      : company.hqAddress || company.location || '';

  return (
    <Card className="fixed right-4 top-20 bottom-16 w-[360px] max-w-[calc(100vw-2rem)] z-40 overflow-hidden flex flex-col rounded-2xl border-slate-200 bg-white shadow-2xl">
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
      <div className="p-4 space-y-4 text-[13px] overflow-y-auto flex-1 custom-scrollbar">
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
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpenFullProfile(company)}
              className="text-[15.5px] font-semibold text-[#0B5CFF] hover:underline text-left cursor-pointer truncate block max-w-full"
            >
              {company.name}
            </button>
            {company.website && (
              <a
                href={`https://${company.website.replace(/^https?:\/\//, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12px] text-[#4F46E5] hover:underline truncate max-w-full"
              >
                <Globe className="w-3 h-3 shrink-0" />
                <span className="truncate">{company.website}</span>
              </a>
            )}
          </div>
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
        {company.description && (
          <div className="flex items-start gap-2.5">
            <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[12px] text-slate-500 mb-0.5">Description</div>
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
        )}

        {/* HQ Location */}
        {hqText && (
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] text-slate-500 mb-0.5">HQ Location</div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12.5px] text-slate-800 leading-snug">{hqText}</span>
                <MapPin className="w-3.5 h-3.5 text-[#0B5CFF] fill-[#0B5CFF]/15 shrink-0 mt-0.5" />
              </div>
            </div>
          </div>
        )}

        {/* Industry */}
        {company.industry && (
          <div className="flex items-start gap-2.5">
            <Building2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-[12px] text-slate-500 mb-0.5">Industry</div>
              <div className="text-[12.5px] text-slate-800">{company.industry}</div>
            </div>
          </div>
        )}

        {/* Company Phone(s) */}
        {phones.length > 0 && (
          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-[12px] text-slate-500 mb-0.5">Company Phone</div>
              <div className="space-y-0.5">
                {phones.map((ph) => (
                  <div key={ph} className="text-[12.5px] text-slate-800 font-medium">
                    {ph}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Company Email(s) */}
        {emails.length > 0 && (
          <div className="flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[12px] text-slate-500 mb-0.5">Company Email</div>
              <div className="space-y-0.5">
                {emails.map((em) => (
                  <a
                    key={em}
                    href={`mailto:${em}`}
                    className="block text-[12.5px] text-[#0B5CFF] hover:underline break-all"
                  >
                    {em}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Fax & Source */}
        {(company.fax || company.source) && (
          <div className="flex items-start gap-2.5">
            <Tag className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-[12.5px]">
              {company.source && (
                <div>
                  <span className="text-slate-500">Source: </span>
                  <span className="text-slate-800 font-medium">{company.source}</span>
                </div>
              )}
              {company.fax && (
                <div>
                  <span className="text-slate-500">Fax: </span>
                  <span className="text-slate-800 font-medium">{company.fax}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assign To / Assign By */}
        {(company.assignTo || company.assignBy) && (
          <div className="flex items-start gap-2.5">
            <UserCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-[12.5px]">
              {company.assignTo && (
                <div>
                  <span className="text-slate-500">Assign To: </span>
                  <span className="text-slate-800 font-medium">{company.assignTo}</span>
                </div>
              )}
              {company.assignBy && (
                <div>
                  <span className="text-slate-500">Assign By: </span>
                  <span className="text-slate-800 font-medium">{company.assignBy}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <hr className="border-slate-200" />

        {/* Contacts Section */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-slate-900">
              <Users className="w-4 h-4 text-[#6D28D9]" />
              <span>Contacts ({contacts.length})</span>
            </span>
          </div>

          {contacts.length === 0 ? (
            <p className="text-[12px] text-slate-500">No contacts found for this company.</p>
          ) : (
            <div className="space-y-2.5">
              {contacts.map((ct) => (
                <div
                  key={ct.id}
                  className="p-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 space-y-1"
                >
                  <div className="font-semibold text-[13px] text-slate-900">
                    {ct.name}
                  </div>
                  {ct.title && (
                    <div className="text-[12px] text-slate-600">{ct.title}</div>
                  )}
                  {ct.phones && ct.phones.length > 0 && (
                    <div className="space-y-0.5 pt-0.5">
                      {ct.phones.map((ph) => (
                        <div
                          key={ph}
                          className="inline-flex items-center gap-1.5 text-[12px] text-[#4F46E5] font-medium mr-3"
                        >
                          <Phone className="w-3 h-3 shrink-0" />
                          <span>{ph}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {ct.emails && ct.emails.length > 0 && (
                    <div className="space-y-0.5">
                      {ct.emails.map((em) => (
                        <a
                          key={em}
                          href={`mailto:${em}`}
                          className="inline-flex items-center gap-1.5 text-[12px] text-slate-700 hover:text-[#0B5CFF] hover:underline break-all"
                        >
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{em}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
