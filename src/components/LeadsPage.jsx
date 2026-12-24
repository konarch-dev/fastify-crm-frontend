import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Target,
  Users,
  Layers,
  Database,
  Plus,
  X,
  Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import { Button } from './ui/button';
import { FiltersPanel } from './FiltersPanel';
import { ResultsTable } from './ResultsTable';
import { QuickViewSidebar } from './QuickViewSidebar';
import { PhoneDetailsModal } from './PhoneDetailsModal';

const cleanGeo = (text) => {
  if (!text) return '';
  const trimmed = String(text).trim();
  const lower = trimmed.toLowerCase();
  if (
    !trimmed ||
    lower === 'not available' ||
    lower === 'n/a' ||
    lower === 'na' ||
    lower === 'null' ||
    lower === 'undefined' ||
    trimmed === '—' ||
    trimmed === '-'
  ) {
    return '';
  }
  return trimmed;
};

const extractGeo = (val, lookupMap = {}) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') return cleanGeo(lookupMap[String(val)] || '');
  if (typeof val === 'string') return cleanGeo(lookupMap[val] || val);
  const id = val.id ?? val._id ?? val.city_id ?? val.state_id ?? val.country_id;
  return cleanGeo(
    val.name ||
      val.city_name ||
      val.state_name ||
      val.country_name ||
      val.label ||
      val.title ||
      val.code ||
      (id !== undefined ? lookupMap[String(id)] || '' : '')
  );
};

export function LeadsPage({
  geoLookups,
  usersList = [],
  dispositionOptions = [],
  onToast,
  onOpenCompany,
}) {
  const [leads, setLeads] = useState([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersCollapsed, setFiltersCollapsed] = useState(false);

  const [colSearch, setColSearch] = useState({});
  const [globalFilterSearch, setGlobalFilterSearch] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('relevance');
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [quickViewLead, setQuickViewLead] = useState(null);
  const [phoneDetailsTarget, setPhoneDetailsTarget] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    industry: '',
    website: '',
    phone: '',
    email: '',
    lead_source: '',
    lead_status: '',
  });

  const usersMap = useMemo(
    () =>
      usersList.reduce((acc, u) => {
        if (u.id !== undefined && u.name) acc[String(u.id)] = u.name;
        return acc;
      }, {}),
    [usersList]
  );

  const onToastRef = useRef(onToast);
  useEffect(() => {
    onToastRef.current = onToast;
  }, [onToast]);

  const mapLeadToRow = useCallback((l, idx) => {
    const addr = Array.isArray(l.addresses) && l.addresses.length > 0 ? l.addresses[0] : null;
    const city =
      extractGeo(addr?.city ?? l.city, geoLookups?.cities) ||
      cleanGeo(geoLookups?.cities?.[String(addr?.city_id ?? l.city_id ?? '')]);
    const state =
      extractGeo(addr?.state ?? l.state, geoLookups?.states) ||
      cleanGeo(geoLookups?.states?.[String(addr?.state_id ?? l.state_id ?? '')]);
    const country =
      extractGeo(addr?.country ?? l.country, geoLookups?.countries) ||
      cleanGeo(geoLookups?.countries?.[String(addr?.country_id ?? l.country_id ?? '')]);
    const locationStr = [city, state, country].filter(Boolean).join(', ');

    const rawEmails = Array.isArray(l.emails)
      ? l.emails.map((e) => (typeof e === 'string' ? e : e?.email || e?.mail)).filter(Boolean)
      : [];
    const companyEmails = [...new Set(rawEmails.map((e) => cleanGeo(e)).filter(Boolean))];

    const rawPhones = Array.isArray(l.phones)
      ? l.phones.map((p) => (typeof p === 'string' ? p : p?.phone || p?.number)).filter(Boolean)
      : [];
    const companyPhones = [...new Set(rawPhones.map((p) => cleanGeo(p)).filter(Boolean))];

    const companyContacts = (Array.isArray(l.clients) ? l.clients : []).map((cl, cIdx) => {
      const cName =
        cleanGeo(
          cl.name ||
            [cl.first_name || cl.fname, cl.last_name || cl.lname].filter(Boolean).join(' ')
        ) || `Contact ${cIdx + 1}`;
      const phones = (Array.isArray(cl.phones) ? cl.phones : [])
        .map((p) => cleanGeo(typeof p === 'string' ? p : p?.phone))
        .filter(Boolean);
      const emails = (Array.isArray(cl.emails) ? cl.emails : [])
        .map((e) => cleanGeo(typeof e === 'string' ? e : e?.mail || e?.email))
        .filter(Boolean);
      return {
        id: String(cl.id ?? `lead-cl-${cIdx}`),
        name: cName,
        title: cleanGeo(cl.designation || cl.title) || '',
        phones: [...new Set(phones)],
        emails: [...new Set(emails)],
      };
    });

    const latestDisp =
      Array.isArray(l.dispositions) && l.dispositions.length > 0 ? l.dispositions[0] : null;
    const dispStatus =
      latestDisp?.disposition_status?.name ||
      (typeof latestDisp?.status === 'string' ? latestDisp.status : '') ||
      l.lead_status ||
      '';
    const dispPhone = latestDisp?.phone || companyPhones[0] || '';
    const dispDateRaw = latestDisp?.updated_at || latestDisp?.created_at || '';
    const dispDate = dispDateRaw
      ? new Date(dispDateRaw).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })
      : '';

    return {
      id: String(l.id ?? `lead-${idx}`),
      rawId: l.id,
      isLead: true,
      name: l.name || 'Lead',
      website: l.website || '',
      location: locationStr,
      hqAddress: [addr?.house_no, addr?.street, addr?.addressline2, locationStr]
        .filter(Boolean)
        .join(', '),
      hqPhone: companyPhones[0] || '',
      companyPhones,
      companyEmails,
      companyContacts,
      fax: cleanGeo(l.fax || ''),
      industry: extractGeo(l.industry, geoLookups?.industries) || cleanGeo(l.industry) || '',
      source: cleanGeo(l.lead_source || l.lead_provide_by || ''),
      assignTo: extractGeo(l.assignee, usersMap) || '',
      assignBy: extractGeo(l.assigner, usersMap) || '',
      disposition: dispStatus ? { status: dispStatus, phone: dispPhone, date: dispDate } : null,
      logoBg: '#EDE9FE',
      logoColor: '#5B21B6',
      initials: (l.name || 'LD')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
      description: l.description || `${l.name || 'Lead'}`,
      employees: '',
      revenue: '',
      executives: companyContacts.map((ct) => ({
        id: ct.id,
        name: ct.name,
        title: ct.title || 'Contact',
        initials: ct.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase(),
      })),
      similarCompanies: [],
    };
  }, [geoLookups, usersMap]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const { signal } = controller;

    const params = {
      page: currentPage,
      limit: 20,
    };
    const searchText = (aiPrompt || globalFilterSearch || '').trim();
    if (searchText) params.search = searchText;
    if ((colSearch.name || '').trim()) params.name = colSearch.name.trim();
    if ((colSearch.industry || '').trim()) params.industry = colSearch.industry.trim();
    if ((colSearch.location || '').trim()) params.location = colSearch.location.trim();
    if ((colSearch.website || '').trim()) params.website = colSearch.website.trim();
    if ((colSearch.fax || '').trim()) params.fax = colSearch.fax.trim();
    if ((colSearch.source || '').trim()) params.lead_source = colSearch.source.trim();
    if ((colSearch.assignTo || '').trim()) params.assign_to_name = colSearch.assignTo.trim();
    if ((colSearch.assignBy || '').trim()) params.assign_by_name = colSearch.assignBy.trim();
    if ((colSearch.companyPhone || '').trim()) params.company_phone = colSearch.companyPhone.trim();
    if ((colSearch.contacts || '').trim()) params.contact = colSearch.contacts.trim();
    if ((colSearch.disposition || '').trim()) params.disposition = colSearch.disposition.trim();

    const timer = setTimeout(
      async () => {
        setLoading(true);
        try {
          const res = await api.get('/leads/', { signal, params });
          if (cancelled) return;
          const rows = res?.data?.data || [];
          const total = res?.data?.meta?.total ?? rows.length;
          setLeads(Array.isArray(rows) ? rows.map(mapLeadToRow) : []);
          setTotalLeads(Number(total) || 0);
        } catch (err) {
          if (!cancelled && err?.name !== 'CanceledError') {
            onToastRef.current?.(err?.response?.data?.message || 'Failed to load leads.');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      },
      Object.values(colSearch).some(Boolean) || searchText ? 350 : 0
    );

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [currentPage, colSearch, globalFilterSearch, aiPrompt, mapLeadToRow]);

  const sortedLeads = useMemo(() => {
    let list = [...leads];
    if (sortField === 'name' || sortBy === 'name-asc' || sortBy === 'name-desc') {
      const dir = sortBy === 'name-desc' || (sortField === 'name' && sortDir === 'desc') ? -1 : 1;
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '') * dir);
    } else if (sortField) {
      const dir = sortDir === 'desc' ? -1 : 1;
      const getVal = (item) => {
        if (sortField === 'disposition') return item.disposition?.status || '';
        if (sortField === 'companyPhone') return (item.companyPhones && item.companyPhones[0]) || '';
        if (sortField === 'contacts') return (item.companyContacts && item.companyContacts[0]?.name) || '';
        return String(item[sortField] || '');
      };
      list.sort((a, b) => getVal(a).localeCompare(getVal(b)) * dir);
    }
    return list;
  }, [leads, sortField, sortDir, sortBy]);

  const activeFilterCount =
    Object.values(colSearch).filter((v) => String(v || '').trim()).length +
    (globalFilterSearch.trim() ? 1 : 0) +
    (aiPrompt.trim() ? 1 : 0);

  const handleHeaderSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    if (!newLead.name.trim()) return;
    setCreating(true);
    try {
      await api.post('/leads/', {
        name: newLead.name.trim(),
        ...(newLead.industry.trim() ? { industry: newLead.industry.trim() } : {}),
        ...(newLead.website.trim() ? { website: newLead.website.trim() } : {}),
        ...(newLead.lead_source.trim() ? { lead_source: newLead.lead_source.trim() } : {}),
        ...(newLead.lead_status.trim() ? { lead_status: newLead.lead_status.trim() } : {}),
        ...(newLead.phone.trim() ? { phones: [{ phone: newLead.phone.trim() }] } : {}),
        ...(newLead.email.trim() ? { emails: [{ email: newLead.email.trim() }] } : {}),
      });
      setNewLead({
        name: '',
        industry: '',
        website: '',
        phone: '',
        email: '',
        lead_source: '',
        lead_status: '',
      });
      setShowCreateModal(false);
      onToast?.('Lead created successfully.');
      setCurrentPage(1);
      setColSearch((prev) => ({ ...prev }));
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to create lead.');
    } finally {
      setCreating(false);
    }
  };

  const handleExportLeads = async () => {
    try {
      const res = await api.get('/leads/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leads-export.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      onToast?.('Leads exported to Excel.');
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to export leads.');
    }
  };

  const handleImportLeadsFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post('/leads/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onToast?.('Leads imported successfully.');
      setCurrentPage(1);
      setColSearch((prev) => ({ ...prev }));
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to import leads.');
    }
  };

  const contactsCount = useMemo(
    () => leads.reduce((sum, l) => sum + (l.companyContacts?.length || 0), 0),
    [leads]
  );
  const industriesCount = useMemo(
    () => new Set(leads.map((l) => l.industry).filter(Boolean)).size,
    [leads]
  );
  const sourcesCount = useMemo(
    () => new Set(leads.map((l) => l.source).filter(Boolean)).size,
    [leads]
  );

  return (
    <main className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Leads</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Find, filter, and manage leads across your organizations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="leads-import-input"
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImportLeadsFile}
            className="hidden"
          />
          <Button
            variant="outline"
            size="pill"
            onClick={handleExportLeads}
            className="border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Export Excel
          </Button>
          <Button
            size="pill"
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Lead
          </Button>
        </div>
      </div>

      {/* Filters + Results */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-start">
        <FiltersPanel
          collapsed={filtersCollapsed}
          onToggleCollapse={() => setFiltersCollapsed((v) => !v)}
          colSearch={colSearch}
          onColSearchChange={(key, value) => {
            setColSearch((prev) => ({ ...prev, [key]: value }));
            setCurrentPage(1);
          }}
          usersList={usersList}
          industryOptions={Object.values(geoLookups?.industries || {})}
          dispositionOptions={dispositionOptions}
          onClearAll={() => {
            setColSearch({});
            setGlobalFilterSearch('');
            setAiPrompt('');
            setCurrentPage(1);
          }}
          activeFilterCount={activeFilterCount}
          onUploadListClick={() => document.getElementById('leads-import-input')?.click()}
          savedSearches={[]}
          onLoadSearch={() => {}}
          globalFilterSearch={globalFilterSearch}
          onGlobalFilterSearchChange={(val) => {
            setGlobalFilterSearch(val);
            setCurrentPage(1);
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col gap-3.5">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[18px] font-bold text-slate-900 leading-tight">
                  {totalLeads.toLocaleString()}
                </div>
                <div className="text-[11.5px] text-slate-500">Leads</div>
              </div>
            </div>
            <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[18px] font-bold text-slate-900 leading-tight">
                  {contactsCount.toLocaleString()}
                </div>
                <div className="text-[11.5px] text-slate-500">Contacts (Page)</div>
              </div>
            </div>
            <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[18px] font-bold text-slate-900 leading-tight">
                  {industriesCount}
                </div>
                <div className="text-[11.5px] text-slate-500">Industries</div>
              </div>
            </div>
            <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[18px] font-bold text-slate-900 leading-tight">
                  {sourcesCount}
                </div>
                <div className="text-[11.5px] text-slate-500">Lead Sources</div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="flex flex-col xl:flex-row gap-4 items-start">
            <ResultsTable
              activeTab="companies"
              onTabChange={() => {}}
              aiPrompt={aiPrompt}
              onAiPromptChange={(val) => {
                setAiPrompt(val);
                setCurrentPage(1);
              }}
              companies={sortedLeads}
              contacts={[]}
              totalCompaniesCount={totalLeads}
              totalContactsCount={0}
              selectedIds={selectedIds}
              onToggleSelect={(id) =>
                setSelectedIds((prev) =>
                  prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
                )
              }
              onSelectAll={(ids) => setSelectedIds(ids)}
              onClearSelection={() => setSelectedIds([])}
              sortBy={sortBy}
              onSortChange={setSortBy}
              sortField={sortField}
              sortDir={sortDir}
              onHeaderSort={handleHeaderSort}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              unlockedIds={[]}
              bookmarkedIds={[]}
              onUnlock={() => {}}
              onToggleBookmark={() => {}}
              onRowClick={(row) => onOpenCompany?.(row)}
              onQuickView={(row) => setQuickViewLead(row)}
              onOpenCompanyProfile={(row) => onOpenCompany?.(row)}
              onBulkAction={() => {}}
              customLists={[]}
              onOpenCreateList={() => {}}
              onDeleteCustomList={() => {}}
              onOpenPhoneDetails={(target) => setPhoneDetailsTarget({ ...target, isLead: true })}
              loading={loading}
              colSearch={colSearch}
              onColSearchChange={(key, value) => {
                setColSearch((prev) => ({ ...prev, [key]: value }));
                setCurrentPage(1);
              }}
            />

            {quickViewLead && (
              <QuickViewSidebar
                company={leads.find((l) => l.id === quickViewLead.id) || quickViewLead}
                onClose={() => setQuickViewLead(null)}
                onOpenFullProfile={(c, tab) => onOpenCompany?.(c, tab)}
                onOpenTab={(c, tab) => onOpenCompany?.(c, tab)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Create Lead Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-slate-900">Create New Lead</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newLead.name}
                  onChange={(e) => setNewLead((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Lead / Company Name *"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  required
                />
                <input
                  type="text"
                  value={newLead.industry}
                  onChange={(e) => setNewLead((p) => ({ ...p, industry: e.target.value }))}
                  placeholder="Industry"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
                <input
                  type="text"
                  value={newLead.phone}
                  onChange={(e) => setNewLead((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
                <input
                  type="email"
                  value={newLead.email}
                  onChange={(e) => setNewLead((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
                <input
                  type="text"
                  value={newLead.website}
                  onChange={(e) => setNewLead((p) => ({ ...p, website: e.target.value }))}
                  placeholder="Website"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
                <input
                  type="text"
                  value={newLead.lead_source}
                  onChange={(e) => setNewLead((p) => ({ ...p, lead_source: e.target.value }))}
                  placeholder="Source (e.g. LinkedIn)"
                  className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={creating}
                  className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] text-white border-none"
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Lead'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {phoneDetailsTarget && (
        <PhoneDetailsModal
          target={phoneDetailsTarget}
          onClose={() => setPhoneDetailsTarget(null)}
        />
      )}
    </main>
  );
}
