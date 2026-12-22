import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
  Sparkles,
  LayoutList,
  LayoutGrid,
  MapPin,
  Building2,
  Users,
  MoreHorizontal,
  User,
  ListPlus,
} from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { CompanyLogo } from './CompanyLogos';

export function ResultsTable({
  activeTab,
  onTabChange,
  aiPrompt,
  onAiPromptChange,
  companies,
  contacts,
  totalCompaniesCount,
  totalContactsCount,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  sortBy,
  onSortChange,
  sortField,
  sortDir,
  onHeaderSort,
  currentPage,
  pageSize = 20,
  onPageChange,
  onRowClick,
  onQuickView,
  quickViewId,
  onBulkAction,
  customLists = [],
  onOpenCreateList,
  onDeleteCustomList,
}) {
  const [aiFocused, setAiFocused] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [colSearch, setColSearch] = useState({});

  const setColumnFilter = (key, value) => {
    setColSearch((prev) => ({ ...prev, [key]: value }));
  };

  const activeCustomList = customLists.find((l) => l.id === activeTab);
  const effectiveType = activeCustomList ? activeCustomList.type : activeTab;

  const baseCompanies = activeCustomList && activeCustomList.type === 'companies'
    ? companies.filter((c) => activeCustomList.itemIds.includes(c.id))
    : companies;

  const visibleCompanies = baseCompanies.filter((c) => {
    const checks = [
      ['name', c.name],
      ['location', c.location],
      ['industry', c.industry],
      ['source', c.source],
      ['fax', c.fax],
      ['assignTo', c.assignTo],
      ['assignBy', c.assignBy],
      ['employees', c.employees],
      ['revenue', c.revenue],
      ['website', c.website],
      ['disposition', c.disposition ? `${c.disposition.phone || ''} ${c.disposition.status || ''} ${c.disposition.date || ''}` : ''],
    ];
    return checks.every(([k, val]) => {
      const q = (colSearch[k] || '').trim().toLowerCase();
      return !q || String(val || '').toLowerCase().includes(q);
    });
  });

  const baseContacts = activeCustomList && activeCustomList.type === 'contacts'
    ? contacts.filter((c) => activeCustomList.itemIds.includes(c.id))
    : contacts;

  const visibleContacts = baseContacts.filter((c) => {
    const checks = [
      ['cName', c.name],
      ['cTitle', c.title],
      ['cCompany', c.company],
      ['cLocation', c.location],
      ['cIndustry', c.industry],
      ['cAccuracy', `${c.accuracyGrade || ''} ${c.accuracy || ''}`],
    ];
    return checks.every(([k, val]) => {
      const q = (colSearch[k] || '').trim().toLowerCase();
      return !q || String(val || '').toLowerCase().includes(q);
    });
  });

  const rows = effectiveType === 'companies' ? visibleCompanies : visibleContacts;
  const allVisibleSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));

  const totalRecords = activeCustomList
    ? rows.length
    : effectiveType === 'companies'
    ? totalCompaniesCount
    : (totalContactsCount ?? rows.length);
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  const getVisiblePages = () => {
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    const list = [];
    for (let i = adjustedStart; i <= end; i++) list.push(i);
    return list;
  };
  const pages = getVisiblePages();
  const startRecord = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = (currentPage - 1) * pageSize + rows.length;
  const aiSuggestions = ['Motor Vehicles', 'Federal', 'Texas', 'Software'];

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-3.5">
      {/* Full-Width AI Prompt Bar */}
      <div className="space-y-2">
        <div className="bg-white border border-purple-200/90 rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-xs focus-within:border-[#6D28D9] focus-within:ring-2 focus-within:ring-purple-500/15 transition">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white text-[11px] font-bold tracking-tight shrink-0 shadow-2xs">
            AI
          </span>
          <input
            type="text"
            value={aiPrompt}
            onFocus={() => setAiFocused(true)}
            onBlur={() => setTimeout(() => setAiFocused(false), 150)}
            onChange={(e) => onAiPromptChange(e.target.value)}
            placeholder="Describe your perfect contact or company list..."
            className="w-full text-[13.5px] text-slate-700 placeholder:text-slate-400 bg-transparent focus:outline-none"
          />
          {aiPrompt ? (
            <button
              type="button"
              onClick={() => onAiPromptChange('')}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear AI prompt"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Sparkles className="w-4 h-4 text-[#6D28D9] shrink-0" />
          )}
        </div>

        {(aiFocused || aiPrompt) && (
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            {aiSuggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onAiPromptChange(chip)}
                className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition cursor-pointer ${
                  aiPrompt.toLowerCase() === chip.toLowerCase()
                    ? 'bg-[#EDE9FE] border-purple-300 text-[#5B21B6]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-purple-300 hover:text-[#5B21B6]'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Results Card */}
      <Card className="flex flex-col overflow-hidden rounded-2xl border-slate-200/80 shadow-xs">
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="px-5 overflow-x-auto custom-scrollbar">
            <TabsTrigger
              value="contacts"
              className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900 shrink-0"
            >
              <span>Contacts</span>
              {activeTab === 'contacts' && (
                <Badge variant="purple" className="text-[11.5px] rounded-md px-2">
                  {(totalContactsCount ?? contacts.length).toLocaleString()}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="companies"
              className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900 shrink-0"
            >
              <span>Companies</span>
              <Badge variant="purple" className="text-[11.5px] rounded-md px-2">
                {totalCompaniesCount.toLocaleString()}
              </Badge>
            </TabsTrigger>

            {customLists.map((list) => (
              <TabsTrigger
                key={list.id}
                value={list.id}
                className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900 shrink-0 group/tab"
              >
                <span className="truncate max-w-[140px]">{list.name}</span>
                <Badge variant="secondary" className="text-[11px] rounded-md px-1.5">
                  {list.itemIds.length}
                </Badge>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteCustomList?.(list.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      onDeleteCustomList?.(list.id);
                    }
                  }}
                  title="Remove list tab"
                  className="ml-0.5 text-slate-400 hover:text-slate-800 rounded p-0.5"
                >
                  <X className="w-3 h-3" />
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Toolbar Row */}
          <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (allVisibleSelected) {
                    onClearSelection();
                  } else {
                    onSelectAll(rows.map((r) => r.id));
                  }
                }}
                className="inline-flex items-center gap-2 text-[12.5px] font-medium text-slate-700 hover:text-slate-900 cursor-pointer whitespace-nowrap"
              >
                <span>{selectedIds.length} Selected</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l border-slate-200">
                  <button
                    type="button"
                    onClick={onOpenCreateList}
                    className="btn btn-xs bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none font-semibold gap-1"
                  >
                    <ListPlus className="w-3 h-3" />
                    Create List
                  </button>
                  <button
                    type="button"
                    onClick={() => onBulkAction('export')}
                    className="btn btn-xs bg-[#EDE9FE] hover:bg-purple-200 text-[#5B21B6] border-none font-semibold"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => onBulkAction('save')}
                    className="btn btn-xs btn-ghost text-slate-600 hover:bg-slate-100 font-medium"
                  >
                    Add to List
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-[12.5px] text-slate-500 whitespace-nowrap">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="select select-sm h-8 min-h-8 w-auto min-w-[115px] bg-white border-slate-200 rounded-lg text-[12.5px] font-medium text-slate-700 focus:outline-none focus:border-[#6D28D9]"
              >
                <option value="relevance">Relevance</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
                <option value="location">Location</option>
              </select>

              {effectiveType === 'companies' && (
                <div className="inline-flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    title="Table view"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-[#EDE9FE] text-[#6D28D9] shadow-2xs'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <LayoutList className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    title="Grid view"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-[#EDE9FE] text-[#6D28D9] shadow-2xs'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Companies or Contacts Table */}
          {effectiveType === 'companies' ? (
            <div className="mt-0">
              {viewMode === 'grid' ? (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 border-t border-slate-200/80">
                  {visibleCompanies.map((company) => (
                  <div
                    key={company.id}
                    onClick={() => onRowClick?.(company)}
                    className="border border-slate-200 rounded-xl p-4 bg-white hover:border-[#6D28D9] hover:shadow-sm transition cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CompanyLogo id={company.id} name={company.name} />
                        <div className="min-w-0">
                          <div className="font-semibold text-[14px] text-slate-900 truncate">
                            {company.name}
                          </div>
                          <div className="text-[12px] text-slate-500 truncate">{company.location}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickView?.(company);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 cursor-pointer"
                        title="Quick View"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-[12px] text-slate-600 truncate">{company.industry}</div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[12px]">
                      <span className="text-slate-500">{company.employees}</span>
                      <span className="font-semibold text-slate-900">
                        {company.revenue.replace(' Billion', 'B')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar pb-1">
                <table className="table w-full min-w-[1720px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-y border-slate-200/80 text-[12.5px] font-semibold text-slate-700">
                      <th className="w-11 px-4 py-2.5">
                        <Checkbox
                          checked={allVisibleSelected}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              onSelectAll(rows.map((r) => r.id));
                            } else {
                              onClearSelection();
                            }
                          }}
                          aria-label="Select all visible companies"
                        />
                      </th>
                      <th className="px-3 py-2.5 min-w-[240px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('name')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Company Name</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'name' ? 'text-[#6D28D9]' : 'text-slate-400'
                            } ${sortField === 'name' && sortDir === 'desc' ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[210px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('location')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>City, State</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'location' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[220px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('industry')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Industry</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'industry' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[150px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('source')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Source</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'source' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[120px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('fax')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Fax</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'fax' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[140px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('assignTo')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Assign To</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'assignTo' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[140px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('assignBy')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Assign By</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'assignBy' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[115px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('employees')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Employees</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'employees' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[115px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('revenue')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Revenue</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'revenue' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[160px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('website')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Website</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'website' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="px-3 py-2.5 min-w-[230px]">
                        <button
                          type="button"
                          onClick={() => onHeaderSort('disposition')}
                          className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                        >
                          <span>Disposition</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              sortField === 'disposition' ? 'text-[#6D28D9]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </th>
                      <th className="w-12 px-3 py-2.5" />
                    </tr>
                    <tr className="bg-white border-b border-slate-200">
                      <th className="px-4 py-1.5" />
                      {[
                        ['name', 'Company...'],
                        ['location', 'City, State...'],
                        ['industry', 'Industry...'],
                        ['source', 'Source...'],
                        ['fax', 'Fax...'],
                        ['assignTo', 'Assign To...'],
                        ['assignBy', 'Assign By...'],
                        ['employees', 'Employees...'],
                        ['revenue', 'Revenue...'],
                        ['website', 'Website...'],
                        ['disposition', 'Disposition...'],
                      ].map(([key, placeholder]) => (
                        <th key={key} className="px-2 py-1.5 font-normal">
                          <div className="relative">
                            <input
                              type="text"
                              value={colSearch[key] || ''}
                              onChange={(e) => setColumnFilter(key, e.target.value)}
                              placeholder={placeholder}
                              className="w-full h-7 px-2 pr-5 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                            />
                            {colSearch[key] && (
                              <button
                                type="button"
                                onClick={() => setColumnFilter(key, '')}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                                aria-label={`Clear ${key} filter`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                      <th className="px-3 py-1.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px] text-slate-700">
                    {visibleCompanies.length === 0 ? (
                      <tr>
                        <td colSpan={13} className="py-10 text-center text-slate-500">
                          No matching companies found. Try clearing some filters.
                        </td>
                      </tr>
                    ) : (
                      visibleCompanies.map((company) => {
                        const checked = selectedIds.includes(company.id);
                        const isQuickView = quickViewId === company.id;
                        return (
                          <tr
                            key={company.id}
                            className={`group transition-colors ${
                              isQuickView
                                ? 'bg-[#EDE9FE]/35'
                                : checked
                                ? 'bg-purple-50/40'
                                : 'hover:bg-slate-50/90'
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => onToggleSelect(company.id)}
                                aria-label={`Select ${company.name}`}
                              />
                            </td>
                            <td className="px-3 py-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onRowClick?.(company)}
                                  className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group/name"
                                >
                                  <CompanyLogo id={company.id} name={company.name} />
                                  <span
                                    title={company.name}
                                    className="font-semibold text-slate-900 group-hover/name:text-[#6D28D9] group-hover/name:underline truncate max-w-[175px]"
                                  >
                                    {company.displayName || company.name}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onQuickView?.(company);
                                  }}
                                  className={`inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#6D28D9] hover:underline whitespace-nowrap shrink-0 cursor-pointer transition-opacity ${
                                    isQuickView ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                  }`}
                                >
                                  <span>Quick View</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-3.5 text-slate-600 whitespace-nowrap">
                              {company.location ? (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>{company.location}</span>
                                </span>
                              ) : null}
                            </td>
                            <td
                              className="px-3 py-3.5 text-slate-600 truncate max-w-[220px]"
                              title={company.industry}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{company.industry}</span>
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-slate-700 whitespace-nowrap">
                              {company.source || ''}
                            </td>
                            <td className="px-3 py-3.5 text-slate-600 whitespace-nowrap">
                              {company.fax || ''}
                            </td>
                            <td className="px-3 py-3.5 text-slate-700 whitespace-nowrap">
                              {company.assignTo || ''}
                            </td>
                            <td className="px-3 py-3.5 text-slate-700 whitespace-nowrap">
                              {company.assignBy || ''}
                            </td>
                            <td className="px-3 py-3.5 text-slate-700 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{company.employees}</span>
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-slate-900 whitespace-nowrap font-semibold">
                              {company.revenue.replace(' Billion', 'B')}
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              {company.website ? (
                                <a
                                  href={`https://${company.website}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-[#4F46E5] hover:underline font-medium"
                                >
                                  {company.website}
                                </a>
                              ) : null}
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              {company.disposition ? (
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-1.5 text-[12px]">
                                    {company.disposition.phone && (
                                      <span className="text-[#0B5CFF] font-medium">
                                        {company.disposition.phone} -
                                      </span>
                                    )}
                                    <span className="px-2 py-0.5 rounded bg-pink-100 text-pink-700 text-[11px] font-medium">
                                      {company.disposition.status}
                                    </span>
                                  </div>
                                  {company.disposition.date && (
                                    <span className="inline-block w-fit px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-medium">
                                      {company.disposition.date}
                                    </span>
                                  )}
                                </div>
                              ) : null}
                            </td>
                            <td className="px-3 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickView?.(company);
                                }}
                                title="Quick View Overview"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 transition cursor-pointer"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
            </div>
          ) : (
            <div className="mt-0">
              <div className="overflow-x-auto custom-scrollbar pb-1">
              <table className="table w-full min-w-[1340px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-y border-slate-200/80 text-[12.5px] font-semibold text-slate-700">
                    <th className="w-11 px-4 py-2.5">
                      <Checkbox
                        checked={allVisibleSelected}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            onSelectAll(rows.map((r) => r.id));
                          } else {
                            onClearSelection();
                          }
                        }}
                        aria-label="Select all visible contacts"
                      />
                    </th>
                    <th className="px-3 py-2.5 min-w-[240px]">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('name')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Contact Name</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 min-w-[220px]">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('title')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Job Title</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 min-w-[190px]">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('company')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Company Name</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 min-w-[200px]">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('location')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>City, State</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 min-w-[220px]">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('industry')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Primary Industry</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 min-w-[100px] text-center">
                      <button
                        type="button"
                        onClick={() => onHeaderSort('accuracy')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                      >
                        <span>Accuracy</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                  </tr>
                  <tr className="bg-white border-b border-slate-200">
                    <th className="px-4 py-1.5" />
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cName || ''}
                        onChange={(e) => setColumnFilter('cName', e.target.value)}
                        placeholder="Contact..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cTitle || ''}
                        onChange={(e) => setColumnFilter('cTitle', e.target.value)}
                        placeholder="Job Title..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cCompany || ''}
                        onChange={(e) => setColumnFilter('cCompany', e.target.value)}
                        placeholder="Company..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cLocation || ''}
                        onChange={(e) => setColumnFilter('cLocation', e.target.value)}
                        placeholder="City, State..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cIndustry || ''}
                        onChange={(e) => setColumnFilter('cIndustry', e.target.value)}
                        placeholder="Industry..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                    <th className="px-2 py-1.5 font-normal">
                      <input
                        type="text"
                        value={colSearch.cAccuracy || ''}
                        onChange={(e) => setColumnFilter('cAccuracy', e.target.value)}
                        placeholder="Grade..."
                        className="w-full h-7 px-2 text-[11.5px] font-normal text-slate-700 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-[#6D28D9]"
                      />
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px] text-slate-700">
                  {visibleContacts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        No matching contacts found. Try adjusting your filters.
                      </td>
                    </tr>
                  ) : (
                    visibleContacts.map((contact) => {
                      const checked = selectedIds.includes(contact.id);
                      const isQuickView = quickViewId === contact.id;

                      return (
                        <tr
                          key={contact.id}
                          onClick={() => onQuickView?.(contact)}
                          className={`group transition-colors cursor-pointer ${
                            isQuickView
                              ? 'bg-[#EDE9FE]/35'
                              : checked
                              ? 'bg-purple-50/40'
                              : 'hover:bg-slate-50/90'
                          }`}
                        >
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => onToggleSelect(contact.id)}
                              aria-label={`Select ${contact.name}`}
                            />
                          </td>

                          {/* Contact Name + Avatar + Quick View */}
                          <td className="px-3 py-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#EDE9FE] to-[#E0E7FF] text-[#6D28D9] flex items-center justify-center shrink-0">
                                  <User className="w-4 h-4" />
                                </div>
                                <span className="font-semibold text-slate-900 group-hover:text-[#6D28D9] truncate max-w-[140px]">
                                  {contact.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickView?.(contact);
                                }}
                                className={`inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#4F46E5] hover:underline whitespace-nowrap shrink-0 cursor-pointer transition-opacity ${
                                  isQuickView ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                Quick View <ChevronRight className="w-3 h-3" />
                              </button>
                            </div>
                          </td>

                          {/* Job Title */}
                          <td className="px-3 py-3.5 text-slate-700 truncate max-w-[220px]" title={contact.title}>
                            {contact.title}
                          </td>

                          {/* Company Name */}
                          <td className="px-3 py-3.5">
                            {contact.company ? (
                              <div className="flex items-center gap-2 whitespace-nowrap">
                                <CompanyLogo id={contact.companyId || 'default'} name={contact.company} />
                                <span className="font-medium text-slate-800">{contact.company}</span>
                              </div>
                            ) : null}
                          </td>

                          {/* City, State */}
                          <td className="px-3 py-3.5 text-slate-600 whitespace-nowrap">
                            {contact.location ? (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{contact.location}</span>
                              </span>
                            ) : null}
                          </td>

                          {/* Primary Industry */}
                          <td
                            className="px-3 py-3.5 text-slate-600 truncate max-w-[220px]"
                            title={contact.industry}
                          >
                            {contact.industry || ''}
                          </td>

                          {/* Accuracy Grade Badge */}
                          <td className="px-3 py-3.5 text-center">
                            <span
                              title={`${contact.accuracy}% accuracy`}
                              className="inline-flex items-center justify-center w-6.5 h-6.5 rounded-full bg-[#311B92] text-white text-[11px] font-bold"
                            >
                              {contact.accuracyGrade || 'A+'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </Tabs>

        {/* Footer Pagination */}
        <div className="py-3 px-5 border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12.5px] text-slate-500">
            Showing {startRecord.toLocaleString()} – {endRecord.toLocaleString()} of{' '}
            {totalRecords.toLocaleString()}{' '}
            {effectiveType === 'companies' ? 'companies' : 'contacts'}
          </span>

          <div className="join border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              className="join-item btn btn-sm btn-ghost bg-white w-8 h-8 min-h-8 p-0 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {pages[0] > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onPageChange(1)}
                  className="join-item btn btn-sm btn-ghost bg-white w-8 h-8 min-h-8 p-0 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  1
                </button>
                {pages[0] > 2 && (
                  <span className="join-item btn btn-sm btn-ghost bg-white w-7 h-8 min-h-8 p-0 text-slate-400 pointer-events-none">
                    …
                  </span>
                )}
              </>
            )}
            {pages.map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`join-item btn btn-sm btn-ghost min-w-8 px-2 h-8 min-h-8 text-[12.5px] font-semibold ${
                  currentPage === page
                    ? 'bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white hover:opacity-95'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
            {pages[pages.length - 1] < totalPages && (
              <>
                {pages[pages.length - 1] < totalPages - 1 && (
                  <span className="join-item btn btn-sm btn-ghost bg-white w-7 h-8 min-h-8 p-0 text-slate-400 pointer-events-none">
                    …
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(totalPages)}
                  className="join-item btn btn-sm btn-ghost bg-white px-2.5 h-8 min-h-8 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {totalPages.toLocaleString()}
                </button>
              </>
            )}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              className="join-item btn btn-sm btn-ghost bg-white w-8 h-8 min-h-8 p-0 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
