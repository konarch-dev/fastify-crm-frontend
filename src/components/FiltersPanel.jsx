import { useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  CloudUpload,
  Plus,
  Minus,
  X,
  ListFilter,
  Building2,
  MapPin,
  Briefcase,
  Phone,
  Printer,
  Globe,
  Users,
  UserCheck,
  UserPlus,
  Tag,
  Database,
} from 'lucide-react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

const DISPOSITION_QUICK_OPTIONS = [
  'Disconnected Number',
  'In House',
  'Number Not In Service',
  'Callback',
  'Interested',
  'Not Interested',
  'Voice Mail',
];

const FILTER_SECTIONS = [
  { key: 'name', group: 'Companies', label: 'Company Name', placeholder: 'e.g. Keller Williams...', icon: Building2 },
  { key: 'location', group: 'Companies', label: 'City, State', placeholder: 'e.g. Austin, TX...', icon: MapPin },
  { key: 'industry', group: 'Companies', label: 'Industry', placeholder: 'e.g. Real Estate, Graphics...', icon: Briefcase },
  { key: 'companyPhone', group: 'Companies', label: 'Company Contact', placeholder: 'e.g. 2087734275 or email...', icon: Phone },
  { key: 'fax', group: 'Companies', label: 'Fax', placeholder: 'e.g. 41...', icon: Printer },
  { key: 'website', group: 'Companies', label: 'Website', placeholder: 'e.g. kellerwilliams.com...', icon: Globe },
  { key: 'contacts', group: 'Contacts & Workflow', label: 'Contacts (Name / Phone / Email)', placeholder: 'Client name, phone, or email...', icon: Users },
  { key: 'assignTo', group: 'Contacts & Workflow', label: 'Assign To', placeholder: 'Select or type user...', icon: UserCheck },
  { key: 'assignBy', group: 'Contacts & Workflow', label: 'Assign By', placeholder: 'Select or type assigner...', icon: UserPlus },
  { key: 'disposition', group: 'Contacts & Workflow', label: 'Disposition Type', placeholder: 'Select or type disposition...', icon: Tag },
  { key: 'source', group: 'Contacts & Workflow', label: 'Source', placeholder: 'e.g. LinkedIn, CSV...', icon: Database },
];

export function FiltersPanel({
  collapsed,
  onToggleCollapse,
  colSearch = {},
  onColSearchChange,
  usersList = [],
  industryOptions = [],
  dispositionOptions = [],
  onClearAll,
  activeFilterCount,
  onUploadListClick,
  savedSearches = [],
  onLoadSearch,
  globalFilterSearch,
  onGlobalFilterSearchChange,
}) {
  const [expandedSection, setExpandedSection] = useState('name');
  const [showSavedMenu, setShowSavedMenu] = useState(false);
  const [optionQuery, setOptionQuery] = useState({ industry: '', disposition: '' });

  const filterSearch = globalFilterSearch ?? '';
  const setFilterSearch = onGlobalFilterSearchChange ?? (() => {});

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggleCollapse}
        title="Expand filters"
        className="w-11 min-h-[520px] bg-white/95 border border-slate-200/80 rounded-2xl py-3.5 flex flex-col items-center gap-3 shrink-0 self-start lg:sticky lg:top-4 shadow-xs hover:border-purple-300 hover:bg-purple-50/30 transition cursor-pointer"
      >
        <div className="relative">
          <div className="w-7 h-7 rounded-full border border-[#6D28D9]/40 bg-[#EDE9FE]/70 flex items-center justify-center text-[#6D28D9]">
            <ListFilter className="w-3.5 h-3.5" />
          </div>
          {activeFilterCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-[#6D28D9] absolute -top-0.5 -right-0.5 ring-2 ring-white" />
          )}
        </div>
        <span className="text-[13px] font-semibold text-slate-800 [writing-mode:vertical-rl] rotate-180 tracking-wide">
          Filters
        </span>
      </button>
    );
  }

  const anyLabelMatches =
    filterSearch.trim() &&
    FILTER_SECTIONS.some((s) => s.label.toLowerCase().includes(filterSearch.toLowerCase()));

  const matchesSearch = (label) =>
    !filterSearch.trim() ||
    !anyLabelMatches ||
    label.toLowerCase().includes(filterSearch.toLowerCase());

  const toggleSection = (key) => {
    setExpandedSection((prev) => (prev === key ? null : key));
  };

  const renderSection = (section) => {
    if (!matchesSearch(section.label)) return null;
    const Icon = section.icon;
    const value = colSearch[section.key] || '';
    const isExpanded = expandedSection === section.key || Boolean(value.trim());

    const isMultiSelect = section.key === 'industry' || section.key === 'disposition';
    const selectedItems = isMultiSelect
      ? value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const toggleMultiOption = (item) => {
      const exists = selectedItems.some((s) => s.toLowerCase() === item.toLowerCase());
      const next = exists
        ? selectedItems.filter((s) => s.toLowerCase() !== item.toLowerCase())
        : [...selectedItems, item];
      onColSearchChange?.(section.key, next.join(', '));
    };

    const matchingUsers =
      section.key === 'assignTo' || section.key === 'assignBy'
        ? usersList
            .filter((u) => !value.trim() || u.name.toLowerCase().includes(value.trim().toLowerCase()))
            .slice(0, 6)
        : [];

    const allIndustries = industryOptions;
    const allDispositions = dispositionOptions.length > 0 ? dispositionOptions : DISPOSITION_QUICK_OPTIONS;
    const multiOptions =
      section.key === 'industry'
        ? allIndustries.filter(
            (ind) =>
              !optionQuery.industry.trim() ||
              ind.toLowerCase().includes(optionQuery.industry.trim().toLowerCase())
          )
        : section.key === 'disposition'
        ? allDispositions.filter(
            (st) =>
              !optionQuery.disposition.trim() ||
              st.toLowerCase().includes(optionQuery.disposition.trim().toLowerCase())
          )
        : [];

    return (
      <div
        key={section.key}
        className={`border rounded-xl bg-white transition-colors ${
          value.trim() ? 'border-purple-300 bg-purple-50/20' : 'border-slate-200/90'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleSection(section.key)}
          className="w-full px-3 py-2.5 flex items-center justify-between text-left cursor-pointer hover:bg-slate-50/70 rounded-xl"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Icon className={`w-3.5 h-3.5 shrink-0 ${value.trim() ? 'text-[#6D28D9]' : 'text-slate-400'}`} />
            <span className="text-[12.5px] font-semibold text-slate-800 truncate">{section.label}</span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {isMultiSelect && selectedItems.length > 0 ? (
              <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                {selectedItems.length}
              </span>
            ) : (
              value.trim() && <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9]" />
            )}
            {isExpanded ? (
              <Minus className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <Plus className="w-3.5 h-3.5 text-slate-500" />
            )}
          </span>
        </button>

        {isExpanded && (
          <div className="px-3 pb-3 pt-1 border-t border-slate-100 space-y-2">
            {isMultiSelect ? (
              <>
                {selectedItems.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selectedItems.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#6D28D9] text-white"
                      >
                        <span className="truncate max-w-[165px]">{item}</span>
                        <button
                          type="button"
                          onClick={() => toggleMultiOption(item)}
                          className="hover:text-purple-200 cursor-pointer"
                          aria-label={`Remove ${item}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <input
                    type="text"
                    value={optionQuery[section.key] || ''}
                    onChange={(e) =>
                      setOptionQuery((prev) => ({ ...prev, [section.key]: e.target.value }))
                    }
                    placeholder={`Search ${section.label.toLowerCase()}...`}
                    className="w-full h-8 pl-2.5 pr-7 text-[12px] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#6D28D9] text-slate-800 placeholder:text-slate-400"
                  />
                  {optionQuery[section.key] && (
                    <button
                      type="button"
                      onClick={() =>
                        setOptionQuery((prev) => ({ ...prev, [section.key]: '' }))
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={`Clear ${section.label} search`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                  {multiOptions.length === 0 ? (
                    <div className="text-[11.5px] text-slate-400 py-1 px-1">No options found</div>
                  ) : (
                    multiOptions.map((opt) => {
                      const checked = selectedItems.some(
                        (s) => s.toLowerCase() === opt.toLowerCase()
                      );
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2 px-2 py-1 rounded-md text-[12px] cursor-pointer transition ${
                            checked
                              ? 'bg-purple-50 text-[#5B21B6] font-medium'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleMultiOption(opt)}
                            className="checkbox checkbox-xs checkbox-primary rounded"
                          />
                          <span className="truncate">{opt}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="relative">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => onColSearchChange?.(section.key, e.target.value)}
                    placeholder={section.placeholder}
                    className="w-full h-8 pl-2.5 pr-7 text-[12px] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#6D28D9] text-slate-800 placeholder:text-slate-400"
                  />
                  {value && (
                    <button
                      type="button"
                      onClick={() => onColSearchChange?.(section.key, '')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={`Clear ${section.label}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {(section.key === 'assignTo' || section.key === 'assignBy') && matchingUsers.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {matchingUsers.map((u) => {
                      const active = value.trim().toLowerCase() === u.name.toLowerCase();
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => onColSearchChange?.(section.key, active ? '' : u.name)}
                          className={`text-[11px] px-2 py-0.5 rounded-full border transition cursor-pointer truncate max-w-full ${
                            active
                              ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-purple-300 hover:text-[#6D28D9]'
                          }`}
                        >
                          {u.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const companySections = FILTER_SECTIONS.filter((s) => s.group === 'Companies');
  const workflowSections = FILTER_SECTIONS.filter((s) => s.group === 'Contacts & Workflow');

  return (
    <Card className="w-full lg:w-[272px] p-4 shrink-0 self-start lg:sticky lg:top-4 lg:max-h-[calc(100vh-32px)] lg:overflow-y-auto rounded-2xl border-slate-200/80 bg-white/95 backdrop-blur-sm shadow-sm">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-bold text-slate-900">Filters</span>
          <Badge variant="purple" className="px-2 py-0.5 text-[12px] rounded-full">
            {activeFilterCount}
            <ChevronDown className="w-3 h-3" />
          </Badge>
          <span className="h-3.5 w-px bg-slate-200" />
          <Button
            variant="link"
            onClick={onClearAll}
            className="h-auto p-0 text-[12px] font-semibold text-[#4F46E5]"
          >
            Clear All
          </Button>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={onToggleCollapse}
          title="Collapse filters"
          className="w-6 h-6 rounded-full text-slate-400 border-slate-200"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Filter Search Input */}
      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          value={filterSearch}
          onChange={(e) => setFilterSearch(e.target.value)}
          placeholder="Search filters or table..."
          className="h-8.5 pl-8 pr-7 text-[12.5px] border-slate-300"
        />
        {filterSearch && (
          <button
            type="button"
            onClick={() => setFilterSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Upload list / My Searches */}
      <div className="flex items-center justify-between text-[12px] font-semibold text-[#4F46E5] mb-3.5 px-0.5 relative">
        <button
          type="button"
          onClick={onUploadListClick}
          className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
        >
          <CloudUpload className="w-3.5 h-3.5" />
          Upload List
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSavedMenu((v) => !v)}
            className="inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            My Searches
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {showSavedMenu && (
            <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-md shadow-lg py-1 z-30 text-left">
              {savedSearches.length === 0 ? (
                <div className="px-3 py-2 text-[11.5px] text-slate-500">No saved searches yet.</div>
              ) : (
                savedSearches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onLoadSearch?.(s);
                      setShowSavedMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[12px] text-slate-700 hover:bg-purple-50 hover:text-[#5B21B6] cursor-pointer"
                  >
                    {s.name}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Companies Section */}
      <div className="text-[12.5px] font-semibold text-slate-900 mb-2">Companies</div>
      <div className="space-y-2 mb-4">
        {companySections.map(renderSection)}
      </div>

      {/* Contacts & Workflow Section */}
      <div className="text-[12.5px] font-semibold text-slate-900 mb-2">Contacts &amp; Workflow</div>
      <div className="space-y-2">
        {workflowSections.map(renderSection)}
      </div>
    </Card>
  );
}
