import { useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  CloudUpload,
  Flame,
  Pencil,
  Plus,
  Minus,
  X,
  Zap,
  ListFilter,
} from 'lucide-react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { ENGAGE_SUGGESTIONS, ROLE_SUGGESTIONS, INTENT_SUGGESTIONS } from '../data/mockData';

export function FiltersPanel({
  collapsed,
  onToggleCollapse,
  engagePills,
  onRemoveEngagePill,
  onAddEngagePill,
  rolePills,
  onRemoveRolePill,
  onAddRolePill,
  companyFilter,
  onCompanyFilterChange,
  contactFilter,
  onContactFilterChange,
  contactInfo,
  onContactInfoChange,
  minAccuracy,
  onMinAccuracyChange,
  intentPills,
  onToggleIntentPill,
  onClearAll,
  activeFilterCount,
  onUploadListClick,
  savedSearches = [],
  onLoadSearch,
  globalFilterSearch,
  onGlobalFilterSearchChange,
}) {
  const [expandedSection, setExpandedSection] = useState(null);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showSavedMenu, setShowSavedMenu] = useState(false);

  const filterSearch = globalFilterSearch ?? '';
  const setFilterSearch = onGlobalFilterSearchChange ?? (() => {});

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggleCollapse}
        title="Expand filters"
        className="w-11 min-h-[520px] bg-white/95 border border-slate-200/80 rounded-2xl py-3.5 flex flex-col items-center gap-3 shrink-0 self-stretch shadow-xs hover:border-purple-300 hover:bg-purple-50/30 transition cursor-pointer"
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

  const filterLabels = [
    'Likely to Engage Contacts',
    'Contact Name or Email',
    'Current Role',
    'Contact Info',
    'Accuracy Score',
    'Buyer Intent',
    'Company Name',
  ];
  const anyLabelMatches =
    filterSearch.trim() &&
    filterLabels.some((lbl) => lbl.toLowerCase().includes(filterSearch.toLowerCase()));

  const matchesSearch = (label) =>
    !filterSearch.trim() ||
    !anyLabelMatches ||
    label.toLowerCase().includes(filterSearch.toLowerCase());

  const toggleSection = (key) => {
    setExpandedSection((prev) => (prev === key ? null : key));
  };

  return (
    <Card className="w-full lg:w-[272px] p-4 shrink-0 self-start rounded-2xl border-slate-200/80 shadow-xs">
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
          placeholder="Search filters or values"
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
          <span>Upload List</span>
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSavedMenu((v) => !v)}
            className="inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>My Searches</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {showSavedMenu && (
            <div className="absolute right-0 top-6 w-52 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-30">
              {savedSearches.length === 0 ? (
                <div className="px-3 py-2 text-[11.5px] text-slate-400">No saved searches yet</div>
              ) : (
                savedSearches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onLoadSearch?.(s);
                      setShowSavedMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-[12px] text-slate-700 hover:bg-[#EEF4FF] hover:text-[#0B5CFF] cursor-pointer truncate"
                  >
                    {s.name}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Contacts Section */}
      <div className="mb-4">
        <h3 className="text-[13px] font-semibold text-slate-800 mb-2">Contacts</h3>
        <div className="space-y-2">
          {/* Likely to Engage Contacts */}
          {matchesSearch('Likely to Engage Contacts') && (
            <div className="border border-slate-200 rounded-lg p-2.5 bg-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] font-medium text-slate-800 flex items-center gap-1.5">
                  Likely to Engage Contacts
                  <Flame className="w-3.5 h-3.5 text-[#E51A1E] fill-[#E51A1E]" />
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 relative">
                {engagePills.map((pill) => (
                  <Badge key={pill} variant="purple" className="py-1 px-2.5 rounded-full text-[12px] font-medium">
                    {pill}
                    <button
                      type="button"
                      onClick={() => onRemoveEngagePill(pill)}
                      className="hover:text-slate-900 cursor-pointer"
                      aria-label={`Remove ${pill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                <button
                  type="button"
                  onClick={() => onAddEngagePill(ENGAGE_SUGGESTIONS.find((s) => !engagePills.includes(s)) || 'By phone')}
                  title="Add engagement channel"
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="w-full mt-2 flex flex-wrap gap-1.5">
                {ENGAGE_SUGGESTIONS.filter((s) => !engagePills.includes(s)).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onAddEngagePill(item)}
                    className="text-[11px] px-2.5 py-0.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-slate-600 cursor-pointer transition"
                  >
                    + {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact Name or Email */}
          {matchesSearch('Contact Name or Email') && (
            <div className="border border-slate-200 rounded-lg bg-white">
              <button
                type="button"
                onClick={() => toggleSection('contactName')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-slate-800 hover:bg-slate-50/70 rounded-lg cursor-pointer"
              >
                <span>Contact Name or Email</span>
                {expandedSection === 'contactName' ? (
                  <Minus className="w-4 h-4 text-slate-500" />
                ) : (
                  <Plus className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {expandedSection === 'contactName' && (
                <div className="px-3 pb-2.5">
                  <Input
                    value={contactFilter}
                    onChange={(e) => onContactFilterChange(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="h-8 px-2.5 text-[12px]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Current Role */}
          {matchesSearch('Current Role') && (
            <div className="border border-slate-200 rounded-lg p-2.5 bg-white">
              <div className="text-[12.5px] font-medium text-slate-800 mb-2">Current Role</div>
              <div className="flex flex-wrap items-center gap-1.5">
                {rolePills.map((pill) => (
                  <Badge key={pill} variant="purple" className="py-1 px-2.5 rounded-full text-[12px] font-medium">
                    {pill}
                    <button
                      type="button"
                      onClick={() => onRemoveRolePill(pill)}
                      className="hover:text-slate-900 cursor-pointer"
                      aria-label={`Remove ${pill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                <button
                  type="button"
                  onClick={() => setShowRoleMenu((v) => !v)}
                  title="Add role"
                  className="p-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {showRoleMenu && (
                <div className="mt-2 pt-1.5 border-t border-slate-100 flex flex-wrap gap-1">
                  {ROLE_SUGGESTIONS.filter((r) => !rolePills.includes(r)).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        onAddRolePill(role);
                        setShowRoleMenu(false);
                      }}
                      className="btn btn-xs btn-ghost bg-slate-100 hover:bg-blue-50 text-slate-700 font-normal"
                    >
                      + {role}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Contact Info */}
          {matchesSearch('Contact Info') && (
            <div className="border border-slate-200 rounded-lg bg-white">
              <button
                type="button"
                onClick={() => toggleSection('contactInfo')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-slate-800 hover:bg-slate-50/70 rounded-lg cursor-pointer"
              >
                <span>Contact Info</span>
                {expandedSection === 'contactInfo' ? (
                  <Minus className="w-4 h-4 text-slate-500" />
                ) : (
                  <Plus className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {expandedSection === 'contactInfo' && (
                <div className="px-3 pb-2.5 space-y-2 text-[12px] text-slate-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={contactInfo.directPhone}
                      onCheckedChange={(checked) =>
                        onContactInfoChange({ ...contactInfo, directPhone: Boolean(checked) })
                      }
                    />
                    <span>Direct Phone</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={contactInfo.verifiedEmail}
                      onCheckedChange={(checked) =>
                        onContactInfoChange({ ...contactInfo, verifiedEmail: Boolean(checked) })
                      }
                    />
                    <span>Verified Email</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Accuracy Score */}
          {matchesSearch('Accuracy Score') && (
            <div className="border border-slate-200 rounded-lg bg-white">
              <button
                type="button"
                onClick={() => toggleSection('accuracy')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-slate-800 hover:bg-slate-50/70 rounded-lg cursor-pointer"
              >
                <span>Accuracy Score</span>
                {expandedSection === 'accuracy' ? (
                  <Minus className="w-4 h-4 text-slate-500" />
                ) : (
                  <Plus className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {expandedSection === 'accuracy' && (
                <div className="px-3 pb-2.5 text-[12px] text-slate-600">
                  <div className="flex justify-between mb-1">
                    <span>Minimum score</span>
                    <span className="font-semibold text-[#0B5CFF]">{minAccuracy}+</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="99"
                    value={minAccuracy}
                    onChange={(e) => onMinAccuracyChange(Number(e.target.value))}
                    className="range range-xs range-primary w-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Companies Section */}
      <div>
        <h3 className="text-[13px] font-semibold text-slate-800 mb-2">Companies</h3>
        <div className="space-y-2">
          {matchesSearch('Buyer Intent') && (
            <div className="border border-slate-200 rounded-lg bg-white">
              <button
                type="button"
                onClick={() => toggleSection('buyerIntent')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-slate-800 hover:bg-slate-50/70 rounded-lg cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  Buyer Intent
                  <Zap className="w-3.5 h-3.5 text-[#E51A1E] fill-[#E51A1E]" />
                </span>
                <span className="flex items-center gap-2">
                  <Badge variant="purple" className="text-[11px]">
                    {intentPills.length > 0 ? `${intentPills.length} active` : 'Try for free'}
                  </Badge>
                  {expandedSection === 'buyerIntent' ? (
                    <Minus className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Plus className="w-4 h-4 text-slate-500" />
                  )}
                </span>
              </button>
              {expandedSection === 'buyerIntent' && (
                <div className="px-3 pb-2.5 flex flex-wrap gap-1.5">
                  {INTENT_SUGGESTIONS.map((topic) => {
                    const active = intentPills.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => onToggleIntentPill(topic)}
                        className={`text-[11px] px-2 py-1 rounded-full border transition cursor-pointer ${
                          active
                            ? 'bg-[#DCE8FF] border-[#0B5CFF]/30 text-[#1E3A8A] font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {topic}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {matchesSearch('Company Name') && (
            <div className="border border-slate-200 rounded-lg bg-white">
              <button
                type="button"
                onClick={() => toggleSection('companyName')}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-slate-800 hover:bg-slate-50/70 rounded-lg cursor-pointer"
              >
                <span>Company Name</span>
                {expandedSection === 'companyName' ? (
                  <Minus className="w-4 h-4 text-slate-500" />
                ) : (
                  <Plus className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {expandedSection === 'companyName' && (
                <div className="px-3 pb-2.5">
                  <Input
                    value={companyFilter}
                    onChange={(e) => onCompanyFilterChange(e.target.value)}
                    placeholder="e.g. Ford, Cisco, Tesla"
                    className="h-8 px-2.5 text-[12px]"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
