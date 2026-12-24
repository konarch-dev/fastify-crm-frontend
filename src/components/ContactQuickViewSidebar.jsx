import {
  ExternalLink,
  X,
  Link2,
  Bookmark,
  MoreVertical,
  Mail,
  Phone,
  Smartphone,
  User,
  ChevronDown,
  MapPin,
  Building2,
} from 'lucide-react';
import { Card } from './ui/card';

export function ContactQuickViewSidebar({
  contact,
  isBookmarked,
  status = 'New',
  notes = '',
  onClose,
  onToggleBookmark,
  onShare,
  onStatusChange,
  onNotesChange,
  onOpenModal,
}) {
  if (!contact) return null;

  return (
    <Card className="fixed right-4 top-20 bottom-16 w-[360px] max-w-[calc(100vw-2rem)] z-40 overflow-hidden flex flex-col rounded-2xl border-slate-200 bg-white shadow-2xl">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <span className="text-[15px] font-semibold text-slate-900">Overview</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenModal?.(contact)}
            title="Expand contact details"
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
        {/* Contact Header */}
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-xl border border-slate-200 bg-gradient-to-br from-[#EDE9FE] to-[#E0E7FF] text-[#6D28D9] flex items-center justify-center">
              <User className="w-7 h-7" />
            </div>
            <span className="w-5 h-5 rounded-full bg-[#311B92] text-white text-[10px] font-bold flex items-center justify-center absolute -bottom-1 -right-1 ring-2 ring-white">
              {contact.accuracyGrade || 'A'}
            </span>
          </div>

          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onOpenModal?.(contact)}
              className="text-[15.5px] font-semibold text-[#0B5CFF] hover:underline text-left cursor-pointer truncate block max-w-full"
            >
              {contact.name}
            </button>
            <div className="text-[12.5px] text-slate-600 truncate mt-0.5" title={contact.title}>
              {contact.title}
            </div>
            <div className="text-[12.5px] font-medium text-slate-800 truncate mt-0.5">
              {contact.company}
            </div>
          </div>
        </div>

        {/* Action Row: Share + Bookmark */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center border border-slate-200 rounded-full overflow-hidden divide-x divide-slate-200">
              <button
                type="button"
                onClick={() => onShare?.(contact)}
                className="px-2.5 py-1.5 hover:bg-slate-50 text-[#0B5CFF] cursor-pointer"
                title="Copy link"
              >
                <Link2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onShare?.(contact)}
                className="px-3 py-1.5 text-[12px] font-medium text-[#0B5CFF] hover:bg-slate-50 cursor-pointer"
              >
                Share
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark?.(contact.id)}
              title={isBookmarked ? 'Remove bookmark' : 'Save contact'}
              className="p-1.5 rounded hover:bg-slate-100 text-[#0B5CFF] cursor-pointer"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#0B5CFF]' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        <hr className="border-slate-200" />

        {/* Emails & Phone Numbers */}
        <div className="space-y-3">
          <h4 className="text-[14px] font-semibold text-slate-900">Contact Details</h4>

          <div className="space-y-2.5 text-[12.5px]">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 shrink-0 text-[#0B5CFF]" />
              <span className="text-[#0B5CFF] font-medium break-all">
                {contact.email || '—'}{' '}
                <span className="text-slate-400 font-normal">(B)</span>
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 shrink-0 text-[#0B5CFF]" />
              <span className="text-slate-900 font-medium">
                {contact.phone || '—'}{' '}
                <span className="text-slate-400 font-normal">(D)</span>
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 shrink-0 text-[#0B5CFF]" />
              <span className="text-slate-900 font-medium">
                {contact.mobile || contact.phone || '—'}{' '}
                <span className="text-slate-400 font-normal">(M)</span>
              </span>
            </div>

            {contact.location && (
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 text-slate-500" />
                <span className="text-slate-700">{contact.location}</span>
              </div>
            )}

            {contact.industry && (
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 shrink-0 text-slate-500" />
                <span className="text-slate-700">{contact.industry}</span>
              </div>
            )}
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* Contact Management */}
        <div className="space-y-3">
          <h4 className="text-[14px] font-semibold text-slate-900">Contact Management</h4>

          <div>
            <label className="block text-[12px] text-slate-500 mb-1.5">Status</label>
            <div className="relative inline-block">
              <select
                value={status}
                onChange={(e) => onStatusChange?.(contact.id, e.target.value)}
                className="appearance-none h-8.5 pl-3 pr-8 rounded-lg bg-[#EDE9FE]/80 text-[#312E81] text-[12.5px] font-medium border border-purple-200/70 focus:outline-none focus:border-[#6D28D9] cursor-pointer"
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="In Progress">In Progress</option>
                <option value="Qualified">Qualified</option>
                <option value="Not Interested">Not Interested</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#312E81] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-slate-500 mb-1.5">Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => onNotesChange?.(contact.id, e.target.value)}
              placeholder="Example: Scheduled demo for Tuesday"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-purple-500/15 resize-none"
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
