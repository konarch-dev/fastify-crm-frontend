import { useEffect, useState } from 'react';
import {
  X,
  ArrowUpRight,
  Phone,
  Mail,
  Building2,
  MapPin,
  Globe,
  User,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Button } from './ui/button';
import { api } from '../lib/api';

function DispositionItem({ item }) {
  const [expanded, setExpanded] = useState(false);
  const remark = item.remark || '';
  const isLong = remark.length > 90;

  return (
    <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-1.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[14px] font-semibold text-[#0B5CFF]">
          {item.phone ? `${item.phone} - ` : ''}
          {item.agent || 'Agent'}
        </div>
        {item.status && (
          <span className="px-2 py-0.5 rounded bg-[#EDE9FE] text-[#5B21B6] text-[11px] font-medium">
            {item.status}
          </span>
        )}
      </div>

      {item.date && (
        <div className="flex items-center gap-1.5 text-[12px] text-slate-600">
          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{item.date}</span>
        </div>
      )}

      {remark && (
        <div className="text-[12.5px] text-slate-700 pt-0.5">
          <span>{expanded || !isLong ? remark : `${remark.slice(0, 90)}... `}</span>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-[#0B5CFF] hover:underline font-medium cursor-pointer ml-1"
            >
              {expanded ? 'Show Less' : 'Read More'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function PhoneDetailsModal({ target, onClose }) {
  const [activeTab, setActiveTab] = useState('dispositions');
  const [dispositions, setDispositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [onlyThisPhone, setOnlyThisPhone] = useState(true);

  const company = target?.company || null;
  const selectedClient = target?.client || null;
  const clickedPhone = target?.phone || '';
  const isLead = Boolean(target?.isLead || company?.isLead);

  useEffect(() => {
    if (!company?.rawId) return;
    let cancelled = false;
    const fetchDispositions = async () => {
      setLoading(true);
      try {
        const res = isLead
          ? await api.get(`/leads/${company.rawId}/dispositions`).catch(() => null)
          : await api
              .get('/dispositions/', {
                params: {
                  company_id: company.rawId,
                  limit: 50,
                },
              })
              .catch(() => null);
        if (cancelled) return;

        const raw =
          res?.data?.data?.dispositions ||
          res?.data?.dispositions ||
          res?.data?.data ||
          res?.data ||
          [];
        const list = Array.isArray(raw) ? raw : [];

        const mapped = list.map((d, idx) => {
          const dPhone = d.phone || d.phone_number || d.contact_number || '';
          const dAgent =
            d.user?.name ||
            d.created_by_user?.name ||
            d.agent_name ||
            d.user_name ||
            'Agent';
          const dStatus =
            d.status?.name ||
            d.disposition_status?.name ||
            d.status_name ||
            (typeof d.status === 'string' ? d.status : '') ||
            '';
          const dRemark =
            d.remark?.name ||
            d.disposition_remark?.name ||
            d.remarks ||
            d.comment ||
            d.notes ||
            '';
          const rawDate = d.created_at || d.updated_at || d.date || '';
          const dDate = rawDate
            ? new Date(rawDate).toLocaleString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
              })
            : '';

          return {
            id: String(d.id ?? `disp-${idx}`),
            phone: dPhone,
            agent: dAgent,
            status: dStatus,
            remark: typeof dRemark === 'string' ? dRemark : '',
            date: dDate,
          };
        });

        setDispositions(mapped);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchDispositions();
    return () => {
      cancelled = true;
    };
  }, [company?.rawId, isLead]);

  if (!target || !company) return null;

  const normalizeNum = (p) => String(p || '').replace(/\D/g, '');
  const filteredDispositions =
    onlyThisPhone && clickedPhone
      ? dispositions.filter((d) => !d.phone || normalizeNum(d.phone) === normalizeNum(clickedPhone))
      : dispositions;

  const clientsToShow = selectedClient ? [selectedClient] : company.companyContacts || [];
  const companyPhones =
    company.companyPhones && company.companyPhones.length > 0
      ? company.companyPhones
      : company.hqPhone
      ? [company.hqPhone]
      : [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl p-0 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div>
            <h3 className="text-[18px] font-semibold text-slate-900">
              {selectedClient ? `Details of ${selectedClient.name}` : `Details of ${company.name}`}
            </h3>
            {clickedPhone && (
              <p className="text-[12px] text-slate-500 mt-0.5">Phone: {clickedPhone}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-slate-500"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <TabsList className="justify-center px-6 bg-white shrink-0">
            <TabsTrigger
              value="company"
              className="uppercase text-[12px] tracking-wide data-[state=active]:border-[#0B5CFF] data-[state=active]:text-[#0B5CFF]"
            >
              Company Details
            </TabsTrigger>
            <TabsTrigger
              value="client"
              className="uppercase text-[12px] tracking-wide data-[state=active]:border-[#0B5CFF] data-[state=active]:text-[#0B5CFF]"
            >
              Client Details
            </TabsTrigger>
            <TabsTrigger
              value="dispositions"
              className="uppercase text-[12px] tracking-wide data-[state=active]:border-[#0B5CFF] data-[state=active]:text-[#0B5CFF]"
            >
              Dispositions
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50 custom-scrollbar">
            {/* Company Details Tab */}
            <TabsContent value="company" className="mt-0 space-y-3">
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-[13px]">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span className="font-semibold text-slate-900 text-[15px]">{company.name}</span>
                </div>
                {company.website && (
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                    <a
                      href={`https://${company.website.replace(/^https?:\/\//, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0B5CFF] hover:underline"
                    >
                      {company.website}
                    </a>
                  </div>
                )}
                {(company.hqAddress || company.location) && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700">
                      {company.hqAddress && company.location && company.hqAddress !== company.location
                        ? `${company.hqAddress}, ${company.location}`
                        : company.hqAddress || company.location}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-[11.5px] text-slate-500 mb-1">Industry</div>
                    <div className="font-medium text-slate-800">{company.industry || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-slate-500 mb-1">Source</div>
                    <div className="font-medium text-slate-800">{company.source || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-slate-500 mb-1">Assign To</div>
                    <div className="font-medium text-slate-800">{company.assignTo || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-slate-500 mb-1">Assign By</div>
                    <div className="font-medium text-slate-800">{company.assignBy || '—'}</div>
                  </div>
                </div>
                {companyPhones.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-[11.5px] text-slate-500 mb-1">Company Phones</div>
                    <div className="flex flex-wrap gap-2">
                      {companyPhones.map((ph) => (
                        <span
                          key={ph}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-[12px] font-medium"
                        >
                          <Phone className="w-3 h-3 text-slate-500" />
                          {ph}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Client Details Tab */}
            <TabsContent value="client" className="mt-0 space-y-3">
              {clientsToShow.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-[13px] text-slate-500">
                  No client details found for this company.
                </div>
              ) : (
                clientsToShow.map((ct) => (
                  <div
                    key={ct.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{ct.name}</div>
                        <div className="text-[12px] text-slate-500">{ct.title || 'Contact'}</div>
                      </div>
                    </div>
                    {ct.phones && ct.phones.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {ct.phones.map((ph) => (
                          <span
                            key={ph}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#4F46E5] text-[12px] font-medium"
                          >
                            <Phone className="w-3 h-3" />
                            {ph}
                          </span>
                        ))}
                      </div>
                    )}
                    {ct.emails && ct.emails.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {ct.emails.map((em) => (
                          <a
                            key={em}
                            href={`mailto:${em}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:text-[#0B5CFF] text-[12px]"
                          >
                            <Mail className="w-3 h-3" />
                            {em}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </TabsContent>

            {/* Dispositions History Tab */}
            <TabsContent value="dispositions" className="mt-0 space-y-3">
              {clickedPhone && dispositions.length > 0 && (
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-slate-500">
                    Showing {filteredDispositions.length} disposition{filteredDispositions.length === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOnlyThisPhone((v) => !v)}
                    className="text-[#0B5CFF] hover:underline font-medium cursor-pointer"
                  >
                    {onlyThisPhone ? 'Show all company dispositions' : `Filter to ${clickedPhone}`}
                  </button>
                </div>
              )}

              {loading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-[13px] text-slate-500 flex items-center justify-center gap-2">
                  <span className="loading loading-spinner loading-sm text-[#0B5CFF]" />
                  <span>Loading disposition history...</span>
                </div>
              ) : filteredDispositions.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-[13px] text-slate-500">
                  No disposition history found{clickedPhone ? ` for ${clickedPhone}` : ''}.
                </div>
              ) : (
                filteredDispositions.map((item) => <DispositionItem key={item.id} item={item} />)
              )}
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-white flex justify-end shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-semibold uppercase tracking-wide"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
