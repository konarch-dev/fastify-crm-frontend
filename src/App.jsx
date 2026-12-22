import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Building2, Users, Layers, TrendingUp, Plus } from 'lucide-react';
import { Button } from './components/ui/button';
import { TopNavbar } from './components/TopNavbar';
import { Sidebar } from './components/Sidebar';
import { FiltersPanel } from './components/FiltersPanel';
import { ResultsTable } from './components/ResultsTable';
import { QuickViewSidebar } from './components/QuickViewSidebar';
import { ContactQuickViewSidebar } from './components/ContactQuickViewSidebar';
import { CompanyProfilePage } from './components/CompanyProfilePage';
import { DetailModal } from './components/DetailModal';
import { SaveSearchModal, PricingModal, UploadListModal, CreateListModal, ProfileModal } from './components/AppModals';
import { SecondaryViews } from './components/SecondaryViews';
import { CreateCompanyContactPage } from './components/CreateCompanyContactPage';
import { LandingPage } from './components/LandingPage';
import { OrganizationWorkspaceView } from './components/OrganizationWorkspaceView';
import { api } from './lib/api';
import { COMPANIES, CONTACTS } from './data/mockData';

const isLandingPath = (pathname) =>
  ['/landing', '/login', '/signup'].includes(pathname.toLowerCase().replace(/\/+$/, ''));

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [user, setUser] = useState(() => {
    if (isLandingPath(window.location.pathname)) return null;
    try {
      const stored = localStorage.getItem('zoominfo_user');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const navigateTo = (path, replace = false) => {
    if (replace) {
      window.history.replaceState({}, '', path);
    } else {
      window.history.pushState({}, '', path);
    }
    setPathname(path);
  };

  useEffect(() => {
    if (!user && !isLandingPath(pathname)) {
      window.history.replaceState({}, '', '/login');
    }
  }, [user, pathname]);

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      if (isLandingPath(nextPath)) {
        setUser(null);
      } else {
        try {
          const stored = localStorage.getItem('zoominfo_user');
          setUser(stored ? JSON.parse(stored) : null);
        } catch {
          setUser(null);
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const [companies, setCompanies] = useState(COMPANIES);
  const [contacts, setContacts] = useState(CONTACTS);
  const [apiCompaniesTotal, setApiCompaniesTotal] = useState(null);
  const [apiContactsTotal, setApiContactsTotal] = useState(null);
  const [hasApiCompanies, setHasApiCompanies] = useState(false);
  const [hasApiContacts, setHasApiContacts] = useState(false);
  const [geoLookups, setGeoLookups] = useState({
    countries: {},
    states: {},
    cities: {},
    industries: {},
  });
  const [activeNav, setActiveNav] = useState('account');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filtersCollapsed, setFiltersCollapsed] = useState(false);

  const [quickSearch, setQuickSearch] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('companies');

  const [engagePills, setEngagePills] = useState(['By email']);
  const [rolePills, setRolePills] = useState(['Sales']);
  const [companyFilter, setCompanyFilter] = useState('');
  const [contactFilter, setContactFilter] = useState('');
  const [globalFilterSearch, setGlobalFilterSearch] = useState('');
  const [contactInfo, setContactInfo] = useState({ directPhone: false, verifiedEmail: false });
  const [minAccuracy, setMinAccuracy] = useState(50);
  const [intentPills, setIntentPills] = useState([]);

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState('');
  const [credits, setCredits] = useState(10);
  const [unlockedIds, setUnlockedIds] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [activeItem, setActiveItem] = useState(null);
  const [quickViewCompany, setQuickViewCompany] = useState(null);
  const [quickViewContact, setQuickViewContact] = useState(null);
  const [contactStatuses, setContactStatuses] = useState({});
  const [contactNotes, setContactNotes] = useState({});
  const [profileCompany, setProfileCompany] = useState(null);
  const [profileInitialTab, setProfileInitialTab] = useState('overview');

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [customLists, setCustomLists] = useState([]);
  const [activeOrgId, setActiveOrgId] = useState(null);
  const [apiOrganizations, setApiOrganizations] = useState([]);
  const [orgLoading, setOrgLoading] = useState(false);
  const [orgApiData, setOrgApiData] = useState(null);
  const [orgMeetings, setOrgMeetings] = useState({
    'org-1': [
      { id: 'm1', title: 'Q1 Pipeline Review', date: 'Tomorrow, 10:00 AM', attendees: 'Sarah Jenkins, Marcus Vance', type: 'Video Call', status: 'Scheduled' },
      { id: 'm2', title: 'Enterprise Demo — Cisco', date: 'Dec 26, 3:00 PM', attendees: 'Chuck Robbins', type: 'Zoom Meeting', status: 'Scheduled' },
    ],
    'org-2': [
      { id: 'm3', title: 'EV Partnership Sync — Ford', date: 'Dec 24, 11:30 AM', attendees: 'Jim Farley', type: 'Video Call', status: 'Scheduled' },
      { id: 'm4', title: 'Account Onboarding', date: 'Yesterday', attendees: 'Elena Rostova', type: 'Google Meet', status: 'Completed' },
    ],
    'org-3': [
      { id: 'm5', title: 'Federal Procurement Intro', date: 'Dec 28, 1:00 PM', attendees: 'Denis McDonough', type: 'Video Call', status: 'Scheduled' },
    ],
  });
  const [savedSearches, setSavedSearches] = useState([
    { id: 's1', name: 'Sales Leaders (By Email)', engagePills: ['By email'], rolePills: ['Sales'], companyFilter: '' },
    { id: 's2', name: 'Automotive & EV Accounts', engagePills: ['By email'], rolePills: ['Executive'], companyFilter: 'Motor' },
  ]);
  const [savedLists, setSavedLists] = useState([
    { id: 'l1', name: 'Q4 Enterprise Targets', count: 12, updated: 'Today' },
    { id: 'l2', name: 'Federal & Public Sector', count: 8, updated: 'Yesterday' },
  ]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setQuickViewCompany(null);
        setQuickViewContact(null);
        setActiveItem(null);
        setShowSaveModal(false);
        setShowPricingModal(false);
        setShowUploadModal(false);
        setShowCreateListModal(false);
        setShowProfileModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const activeFilterCount =
    engagePills.length +
    rolePills.length +
    intentPills.length +
    (companyFilter.trim() ? 1 : 0) +
    (contactFilter.trim() ? 1 : 0) +
    (globalFilterSearch.trim() ? 1 : 0) +
    (contactInfo.directPhone ? 1 : 0) +
    (contactInfo.verifiedEmail ? 1 : 0) +
    (minAccuracy > 50 ? 1 : 0);

  const isDefaultFilters =
    !quickSearch &&
    !companyFilter &&
    !contactFilter &&
    !globalFilterSearch &&
    !aiPrompt &&
    engagePills.length === 1 &&
    engagePills[0] === 'By email' &&
    rolePills.length === 1 &&
    rolePills[0] === 'Sales' &&
    intentPills.length === 0 &&
    !contactInfo.directPhone &&
    !contactInfo.verifiedEmail &&
    minAccuracy === 50;

  const filteredCompanies = useMemo(() => {
    const q = (quickSearch || companyFilter || aiPrompt || globalFilterSearch).trim().toLowerCase();
    const contactQ = contactFilter.trim().toLowerCase();
    let list = companies.filter((c) => {
      const matchesQuery =
        hasApiCompanies ||
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.website.toLowerCase().includes(q) ||
        c.revenue.toLowerCase().includes(q) ||
        c.employees.toLowerCase().includes(q) ||
        (c.executives || []).some((ex) => ex.name.toLowerCase().includes(q));

      const matchesContact =
        !contactQ ||
        (c.executives || []).some((ex) => ex.name.toLowerCase().includes(contactQ));

      const matchesEngage =
        (hasApiCompanies && isDefaultFilters) ||
        engagePills.length === 0 ||
        engagePills.some((pill) => (c.engageChannels || []).includes(pill));

      const matchesRoles =
        (hasApiCompanies && isDefaultFilters) ||
        rolePills.length === 0 ||
        rolePills.some((role) => (c.roles || []).includes(role));

      const matchesIntent =
        intentPills.length === 0 ||
        intentPills.some((topic) => (c.intentTopics || []).includes(topic));

      const matchesAccuracy = (c.accuracy ?? 90) >= minAccuracy;

      return (
        matchesQuery &&
        matchesContact &&
        matchesEngage &&
        matchesRoles &&
        matchesIntent &&
        matchesAccuracy
      );
    });

    if (sortField === 'name' || sortBy === 'name-asc' || sortBy === 'name-desc') {
      const dir = sortBy === 'name-desc' || (sortField === 'name' && sortDir === 'desc') ? -1 : 1;
      list = [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '') * dir);
    } else if (sortField === 'location' || sortBy === 'location') {
      const dir = sortField === 'location' && sortDir === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => (a.location || '').localeCompare(b.location || '') * dir);
    } else if (sortField === 'revenue') {
      const dir = sortDir === 'desc' ? -1 : 1;
      const parseRev = (r) => parseFloat(String(r || '').replace(/[^0-9.]/g, '')) || 0;
      list = [...list].sort((a, b) => (parseRev(a.revenue) - parseRev(b.revenue)) * dir);
    } else if (sortField) {
      const dir = sortDir === 'desc' ? -1 : 1;
      const getVal = (item) => {
        if (sortField === 'disposition') return item.disposition?.status || '';
        return String(item[sortField] || '');
      };
      list = [...list].sort((a, b) => getVal(a).localeCompare(getVal(b)) * dir);
    }

    return list;
  }, [
    companies,
    hasApiCompanies,
    isDefaultFilters,
    quickSearch,
    companyFilter,
    contactFilter,
    globalFilterSearch,
    aiPrompt,
    engagePills,
    rolePills,
    intentPills,
    minAccuracy,
    sortBy,
    sortField,
    sortDir,
  ]);

  const filteredContacts = useMemo(() => {
    const q = (quickSearch || contactFilter || aiPrompt || globalFilterSearch).trim().toLowerCase();
    const compQ = companyFilter.trim().toLowerCase();
    let list = contacts.filter((c) => {
      const matchesQuery =
        hasApiContacts ||
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        c.title.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        (c.industry && c.industry.toLowerCase().includes(q)) ||
        c.location.toLowerCase().includes(q);
      const matchesCompany = !compQ || c.company.toLowerCase().includes(compQ);
      const matchesRole =
        (hasApiContacts && isDefaultFilters) ||
        rolePills.length === 0 ||
        rolePills.some((role) => c.title.toLowerCase().includes(role.toLowerCase()));
      const matchesEngage =
        (hasApiContacts && isDefaultFilters) ||
        engagePills.length === 0 ||
        engagePills.includes(c.channel);
      const matchesDirectPhone = !contactInfo.directPhone || c.hasDirectPhone;
      const matchesVerifiedEmail = !contactInfo.verifiedEmail || c.hasVerifiedEmail;
      const matchesAccuracy = c.accuracy >= minAccuracy;

      return (
        matchesQuery &&
        matchesCompany &&
        matchesRole &&
        matchesEngage &&
        matchesDirectPhone &&
        matchesVerifiedEmail &&
        matchesAccuracy
      );
    });

    if (sortField === 'name' || sortBy === 'name-asc' || sortBy === 'name-desc') {
      const dir = sortBy === 'name-desc' || (sortField === 'name' && sortDir === 'desc') ? -1 : 1;
      list = [...list].sort((a, b) => a.name.localeCompare(b.name) * dir);
    } else if (sortField === 'title') {
      const dir = sortDir === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => a.title.localeCompare(b.title) * dir);
    } else if (sortField === 'company') {
      const dir = sortDir === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => a.company.localeCompare(b.company) * dir);
    } else if (sortField === 'industry') {
      const dir = sortDir === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => (a.industry || '').localeCompare(b.industry || '') * dir);
    } else if (sortField === 'accuracy') {
      const dir = sortDir === 'desc' ? -1 : 1;
      list = [...list].sort((a, b) => (a.accuracy - b.accuracy) * dir);
    }

    return list;
  }, [
    contacts,
    hasApiContacts,
    isDefaultFilters,
    quickSearch,
    contactFilter,
    companyFilter,
    globalFilterSearch,
    aiPrompt,
    rolePills,
    engagePills,
    contactInfo,
    minAccuracy,
    sortBy,
    sortField,
    sortDir,
  ]);

  const pageSize = hasApiCompanies ? 20 : 6;
  const paginatedCompanies = useMemo(() => {
    if (hasApiCompanies) {
      return filteredCompanies;
    }
    const start = ((currentPage - 1) * pageSize) % Math.max(filteredCompanies.length, 1);
    const slice = filteredCompanies.slice(start, start + pageSize);
    return slice.length > 0 ? slice : filteredCompanies.slice(0, pageSize);
  }, [hasApiCompanies, filteredCompanies, currentPage, pageSize]);

  const handleHeaderSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleClearAll = () => {
    setEngagePills([]);
    setRolePills([]);
    setIntentPills([]);
    setCompanyFilter('');
    setContactFilter('');
    setGlobalFilterSearch('');
    setContactInfo({ directPhone: false, verifiedEmail: false });
    setMinAccuracy(50);
    setQuickSearch('');
    setAiPrompt('');
    setCurrentPage(1);
    showToast('All filters cleared');
  };

  const handleUnlockItem = (id) => {
    if (credits <= 0 || unlockedIds.includes(id)) return;
    setCredits((c) => c - 1);
    setUnlockedIds((prev) => [...prev, id]);
    showToast('Contact details unlocked (1 credit used)');
  };

  const handleBulkAction = (action) => {
    if (action === 'export') {
      const selectedRows = companies.filter((c) => selectedIds.includes(c.id));
      const csvHeader = 'Company Name,Location,Industry,Employees,Revenue\n';
      const csvBody = selectedRows
        .map((c) => `"${c.name}","${c.location}","${c.industry}","${c.employees}","${c.revenue}"`)
        .join('\n');
      const blob = new Blob([csvHeader + csvBody], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'zoominfo-lite-export.csv';
      link.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${selectedIds.length} selected records to CSV`);
    } else if (action === 'save') {
      showToast(`Added ${selectedIds.length} selected records to My Lists`);
    }
  };

  const handleSaveSearch = (name) => {
    setSavedSearches((prev) => [
      { id: `s-${Date.now()}`, name, engagePills, rolePills, companyFilter },
      ...prev,
    ]);
    showToast(`Saved search "${name}"`);
  };

  const handleLoadSearch = (saved) => {
    setEngagePills(saved.engagePills || []);
    setRolePills(saved.rolePills || []);
    setCompanyFilter(saved.companyFilter || '');
    setCurrentPage(1);
    showToast(`Loaded "${saved.name}"`);
  };

  const activeCustomList = customLists.find((l) => l.id === activeTab);
  const effectiveTabType = activeCustomList ? activeCustomList.type : activeTab;

  const handleCreateList = (name) => {
    const newId = `list-${Date.now()}`;
    const newList = {
      id: newId,
      name,
      type: effectiveTabType,
      itemIds: [...selectedIds],
    };
    setCustomLists((prev) => [...prev, newList]);
    setSavedLists((prev) => [
      { id: newId, name, count: selectedIds.length, updated: 'Just now' },
      ...prev,
    ]);
    setSelectedIds([]);
    setActiveTab(newId);
    showToast(`Created "${name}" (${newList.itemIds.length} items)`);
  };

  const handleDeleteCustomList = (listId) => {
    const target = customLists.find((l) => l.id === listId);
    setCustomLists((prev) => prev.filter((l) => l.id !== listId));
    if (activeTab === listId) {
      setActiveTab(target?.type || 'companies');
    }
    showToast(`Removed list "${target?.name || ''}"`);
  };

  const handleCreateCompanyAndContacts = ({ company, contacts: newContacts }) => {
    setCompanies((prev) => [company, ...prev]);
    setContacts((prev) => [...newContacts, ...prev]);
    setActiveNav('account');
    setCurrentPage(1);
    showToast(`Created "${company.name}" with ${newContacts.length} contact${newContacts.length === 1 ? '' : 's'}`);
  };

  const openCompanyProfile = async (company, tab = 'overview') => {
    setProfileCompany(company);
    setProfileInitialTab(tab);
    setQuickViewCompany(null);

    if (company?.rawId) {
      try {
        const res = await api.get(`/accounts/${company.rawId}`);
        const detail = res?.data?.data || res?.data;
        if (detail && typeof detail === 'object') {
          const clientsList = Array.isArray(detail.clients) ? detail.clients : [];
          const primaryPhone =
            Array.isArray(detail.phones) && detail.phones[0]
              ? detail.phones[0].phone || detail.phones[0]
              : company.hqPhone;
          const addr = Array.isArray(detail.addresses) && detail.addresses[0] ? detail.addresses[0] : null;
          setProfileCompany((prev) =>
            prev && prev.id === company.id
              ? {
                  ...prev,
                  hqPhone: primaryPhone || prev.hqPhone,
                  hqAddress: addr?.address || prev.hqAddress,
                  description: detail.description || prev.description,
                  executives:
                    clientsList.length > 0
                      ? clientsList.map((cl, idx) => {
                          const cName =
                            cl.name ||
                            cl.client_name ||
                            [cl.first_name, cl.last_name].filter(Boolean).join(' ') ||
                            `Contact ${idx + 1}`;
                          return {
                            id: String(cl.id ?? `cl-${idx}`),
                            name: cName,
                            title: cl.designation || cl.title || 'Contact',
                            initials: cName
                              .split(' ')
                              .slice(0, 2)
                              .map((w) => w[0])
                              .join('')
                              .toUpperCase(),
                          };
                        })
                      : prev.executives,
                }
              : prev
          );
        }
      } catch {
        // keep summary company data if detail endpoint fails
      }
    }
  };

  const totalCompaniesCount = hasApiCompanies
    ? (apiCompaniesTotal ?? filteredCompanies.length)
    : isDefaultFilters
    ? 70137
    : filteredCompanies.length;
  const totalContactsCount = hasApiContacts
    ? (apiContactsTotal ?? filteredContacts.length)
    : isDefaultFilters
    ? 4483500
    : filteredContacts.length;

  const totalRevenueLabel = useMemo(() => {
    const sum = filteredCompanies.reduce(
      (acc, c) => acc + (parseFloat(c.revenue.replace(/[^0-9.]/g, '')) || 0),
      0
    );
    if (sum >= 1000) return `$${(sum / 1000).toFixed(1)}T`;
    return `$${sum.toFixed(1)}B`;
  }, [filteredCompanies]);

  const uniqueIndustriesCount = useMemo(
    () => new Set(filteredCompanies.map((c) => c.industry)).size,
    [filteredCompanies]
  );

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const toLookupMap = (res) => {
      const list =
        res?.data?.data ||
        res?.data?.countries ||
        res?.data?.states ||
        res?.data?.cities ||
        res?.data?.industries ||
        res?.data ||
        [];
      const map = {};
      if (Array.isArray(list)) {
        for (const item of list) {
          const id = item?.id ?? item?._id;
          const label =
            item?.name ||
            item?.city_name ||
            item?.state_name ||
            item?.country_name ||
            item?.title ||
            item?.label;
          if (id !== undefined && label) {
            map[String(id)] = label;
          }
        }
      }
      return map;
    };

    const fetchGeography = async () => {
      try {
        const [countriesRes, statesRes, citiesRes, industriesRes] = await Promise.all([
          api.get('/geography/countries').catch(() => null),
          api.get('/geography/states').catch(() => null),
          api.get('/geography/cities', { params: { limit: 500 } }).catch(() => null),
          api.get('/geography/industries').catch(() => null),
        ]);
        if (cancelled) return;
        setGeoLookups({
          countries: toLookupMap(countriesRes),
          states: toLookupMap(statesRes),
          cities: toLookupMap(citiesRes),
          industries: toLookupMap(industriesRes),
        });
      } catch {
        // ignore geography lookup errors
      }
    };

    fetchGeography();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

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

    const mapAccountToCompany = (a, idx) => {
      const addr = Array.isArray(a.addresses) && a.addresses.length > 0 ? a.addresses[0] : null;
      const city =
        extractGeo(addr?.city ?? a.city, geoLookups.cities) ||
        cleanGeo(geoLookups.cities[String(addr?.city_id ?? a.city_id ?? '')]);
      const state =
        extractGeo(addr?.state ?? a.state, geoLookups.states) ||
        cleanGeo(geoLookups.states[String(addr?.state_id ?? a.state_id ?? '')]);
      const country =
        extractGeo(addr?.country ?? a.country, geoLookups.countries) ||
        cleanGeo(geoLookups.countries[String(addr?.country_id ?? a.country_id ?? '')]);
      const locationStr =
        [city, state, country].filter(Boolean).join(', ') ||
        extractGeo(a.location) ||
        '';
      const primaryEmail =
        Array.isArray(a.emails) && a.emails.length > 0 ? a.emails[0]?.email || a.emails[0] : a.email;
      const primaryPhone =
        Array.isArray(a.phones) && a.phones.length > 0 ? a.phones[0]?.phone || a.phones[0] : a.phone;
      const clientsList = Array.isArray(a.clients) ? a.clients : [];
      const firstAssign =
        Array.isArray(a.assignments) && a.assignments.length > 0 ? a.assignments[0] : null;
      const latestDisp =
        a.latest_disposition ||
        a.disposition ||
        (Array.isArray(a.dispositions) && a.dispositions.length > 0 ? a.dispositions[0] : null);

      const assignToName =
        extractGeo(a.assigned_to || a.assign_to_user || a.assign_to_name) ||
        extractGeo(firstAssign?.assigned_to || firstAssign?.user || firstAssign?.assignedTo) ||
        '';
      const assignByName =
        extractGeo(a.assigner || a.assigned_by || a.assign_by_user || a.assign_by_name) ||
        extractGeo(firstAssign?.assigner || firstAssign?.assigned_by || firstAssign?.assignedBy) ||
        '';

      const dispStatus =
        latestDisp?.status?.name ||
        latestDisp?.disposition_status?.name ||
        latestDisp?.status_name ||
        (typeof latestDisp?.status === 'string' ? latestDisp.status : '') ||
        a.disposition_status ||
        '';
      const dispPhone =
        latestDisp?.phone ||
        latestDisp?.phone_number ||
        primaryPhone ||
        '';
      const dispDateRaw = latestDisp?.created_at || latestDisp?.updated_at || latestDisp?.date || '';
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
        id: String(a.id ?? a._id ?? `acc-${idx}`),
        rawId: a.id ?? a._id,
        name: a.company_name || a.name || 'Company',
        website: a.website || a.domain || '',
        location: locationStr,
        hqAddress: addr?.address || addr?.street || a.address || locationStr,
        hqPhone: primaryPhone || '(—)',
        fax: a.fax || a.fax_number || '',
        source: extractGeo(a.source || a.lead_source || a.data_source),
        assignTo: assignToName,
        assignBy: assignByName,
        disposition: dispStatus
          ? { status: dispStatus, phone: dispPhone, date: dispDate }
          : null,
        industry:
          extractGeo(a.industry, geoLookups.industries) ||
          geoLookups.industries[String(a.industry_id ?? '')] ||
          (Array.isArray(a.businesses) && extractGeo(a.businesses[0], geoLookups.industries)) ||
          'Enterprise',
        employees: a.employees || a.employee_count || '10,000+',
        revenue: a.revenue ? String(a.revenue) : '$—',
        accuracy: 95,
        intentTopics: ['AI & Data'],
        engageChannels: ['By email'],
        roles: ['Sales', 'Executive'],
        domainRank: a.domain_rank || 100,
        yearFounded: a.year_founded || 2010,
        ticker: a.ticker || '—',
        description:
          a.description ||
          `${a.company_name || a.name} (${locationStr})${primaryEmail ? ` • ${primaryEmail}` : ''}.`,
        managementLevels: {
          topContacts: clientsList.length || 120,
          nonManager: 80,
          manager: 25,
          director: 10,
          vpLevel: 4,
          cLevel: 2,
        },
        executives: clientsList.map((cl, cIdx) => {
          const cName =
            cl.name ||
            cl.client_name ||
            [cl.first_name, cl.last_name].filter(Boolean).join(' ') ||
            `Contact ${cIdx + 1}`;
          return {
            id: String(cl.id ?? `cl-${cIdx}`),
            name: cName,
            title: cl.designation || cl.title || cl.role || 'Contact',
            initials: cName
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase(),
          };
        }),
        similarCompanies: [],
      };
    };

    const mapClientToContact = (cl, idx) => {
      const emailList = Array.isArray(cl.emails)
        ? cl.emails.map((e) => (typeof e === 'string' ? e : e?.email)).filter(Boolean)
        : Array.isArray(cl.client_emails)
        ? cl.client_emails.map((e) => (typeof e === 'string' ? e : e?.email)).filter(Boolean)
        : [];
      const email = cleanGeo(cl.email) || emailList[0] || '';

      const firstLast = [cl.first_name || cl.fname, cl.middle_name, cl.last_name || cl.lname]
        .filter(Boolean)
        .join(' ');
      const fullName =
        cleanGeo(
          cl.name ||
            cl.client_name ||
            cl.contact_name ||
            cl.full_name ||
            cl.person_name ||
            firstLast ||
            cl.username
        ) ||
        (email ? email.split('@')[0] : '') ||
        `Contact ${idx + 1}`;

      const compObj = cl.company || cl.account || {};
      const compName =
        cleanGeo(compObj.company_name || compObj.name || cl.company_name || (typeof cl.company === 'string' ? cl.company : '')) ||
        '';
      const compId = cl.company_id ?? cl.account_id ?? cl.companyId ?? compObj.id;

      const phoneList = Array.isArray(cl.phones)
        ? cl.phones.map((p) => (typeof p === 'string' ? p : p?.phone || p?.number)).filter(Boolean)
        : Array.isArray(cl.client_phones)
        ? cl.client_phones.map((p) => (typeof p === 'string' ? p : p?.phone || p?.number)).filter(Boolean)
        : [];
      const phone = cleanGeo(cl.phone || cl.direct_phone) || phoneList[0] || '';
      const mobile = cleanGeo(cl.mobile || cl.mobile_phone) || phoneList[1] || phone;

      const city =
        extractGeo(cl.city ?? compObj.city, geoLookups.cities) ||
        cleanGeo(geoLookups.cities[String(cl.city_id ?? compObj.city_id ?? '')]);
      const state =
        extractGeo(cl.state ?? compObj.state, geoLookups.states) ||
        cleanGeo(geoLookups.states[String(cl.state_id ?? compObj.state_id ?? '')]);
      const country =
        extractGeo(cl.country ?? compObj.country, geoLookups.countries) ||
        cleanGeo(geoLookups.countries[String(cl.country_id ?? compObj.country_id ?? '')]);
      const locationStr =
        [city, state, country].filter(Boolean).join(', ') ||
        cleanGeo(cl.location) ||
        '';

      const industryStr =
        extractGeo(cl.industry ?? compObj.industry, geoLookups.industries) ||
        cleanGeo(geoLookups.industries[String(cl.industry_id ?? compObj.industry_id ?? '')]) ||
        '';

      const acc = Number(cl.accuracy) || 95;

      return {
        id: String(cl.id ?? cl._id ?? `client-${idx}`),
        name: fullName,
        email: email || '—',
        phone,
        mobile,
        title: cleanGeo(cl.designation || cl.job_title || cl.title || cl.role) || '',
        company: compName,
        companyId: compId ? String(compId) : 'default',
        industry: industryStr,
        location: locationStr,
        accuracy: acc,
        accuracyGrade: acc >= 95 ? 'A+' : 'A',
        channel: 'By email',
        hotChannels: [...(email ? ['email'] : []), ...(phone ? ['phone'] : []), ...(mobile ? ['mobile'] : [])],
        hasDirectPhone: Boolean(phone),
        hasVerifiedEmail: Boolean(email),
      };
    };

    const serverSearch = (quickSearch || companyFilter || globalFilterSearch || aiPrompt).trim();

    const fetchAccountsAndClients = async () => {
      try {
        const pageSize = 20;
        const [accRes, clientsRes] = await Promise.all([
          api
            .get('/accounts/', {
              params: {
                page: currentPage,
                limit: pageSize,
                ...(serverSearch ? { search: serverSearch } : {}),
              },
            })
            .catch(() => null),
          api
            .get('/accounts/clients', {
              params: {
                page: currentPage,
                limit: pageSize,
                ...(serverSearch ? { search: serverSearch } : {}),
              },
            })
            .catch(() => null),
        ]);

        if (cancelled) return;

        const extractTotal = (res, fallbackLen) => {
          const d = res?.data;
          const p = d?.pagination || d?.meta || d?.data?.pagination || d?.data?.meta;
          const val =
            p?.total ??
            p?.totalCount ??
            p?.total_records ??
            p?.totalRecords ??
            p?.count ??
            d?.total ??
            d?.totalCount ??
            d?.total_records ??
            d?.count ??
            d?.data?.total;
          if (typeof val === 'number' && !Number.isNaN(val)) return val;
          if (typeof val === 'string' && !Number.isNaN(Number(val))) return Number(val);
          if (p?.totalPages && Number(p.totalPages) > 1) return Number(p.totalPages) * pageSize;
          return fallbackLen;
        };

        const rawAccounts =
          accRes?.data?.data?.accounts ||
          accRes?.data?.accounts ||
          accRes?.data?.data ||
          accRes?.data ||
          [];
        if (accRes && Array.isArray(rawAccounts)) {
          setHasApiCompanies(true);
          const mappedCompanies = rawAccounts.map(mapAccountToCompany);
          setCompanies(mappedCompanies);
          setApiCompaniesTotal(extractTotal(accRes, rawAccounts.length));

          // Fetch /api/accounts/{id}/assignments for visible companies
          Promise.all(
            mappedCompanies
              .filter((c) => c.rawId)
              .map(async (c) => {
                try {
                  const assignRes = await api.get(`/accounts/${c.rawId}/assignments`);
                  const payload =
                    assignRes?.data?.data?.assignments ||
                    assignRes?.data?.assignments ||
                    assignRes?.data?.data ||
                    assignRes?.data;
                  const first = Array.isArray(payload) ? payload[0] : payload;
                  if (!first || typeof first !== 'object') return null;

                  const assignTo =
                    extractGeo(
                      first.assigned_to_user ||
                        first.assigned_to ||
                        first.assign_to_user ||
                        first.user ||
                        first.assignedTo ||
                        first.assign_to_name
                    ) || '';
                  const assignBy =
                    extractGeo(
                      first.assigner ||
                        first.assigned_by_user ||
                        first.assigned_by ||
                        first.assign_by_user ||
                        first.assignedBy ||
                        first.assign_by_name
                    ) || '';

                  return { id: c.id, assignTo, assignBy };
                } catch {
                  return null;
                }
              })
          ).then((results) => {
            if (cancelled) return;
            const byId = {};
            for (const r of results) {
              if (r && (r.assignTo || r.assignBy)) {
                byId[r.id] = r;
              }
            }
            if (Object.keys(byId).length > 0) {
              setCompanies((prev) =>
                prev.map((comp) =>
                  byId[comp.id]
                    ? {
                        ...comp,
                        assignTo: byId[comp.id].assignTo || comp.assignTo,
                        assignBy: byId[comp.id].assignBy || comp.assignBy,
                      }
                    : comp
                )
              );
            }
          });
        }

        const rawClients =
          clientsRes?.data?.data?.clients ||
          clientsRes?.data?.clients ||
          clientsRes?.data?.data ||
          clientsRes?.data ||
          [];
        if (clientsRes && Array.isArray(rawClients)) {
          setHasApiContacts(true);
          setContacts(rawClients.map(mapClientToContact));
          setApiContactsTotal(extractTotal(clientsRes, rawClients.length));
        }
      } catch {
        // keep fallback mock data on error
      }
    };

    const timer = setTimeout(fetchAccountsAndClients, serverSearch ? 250 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [user, currentPage, quickSearch, companyFilter, globalFilterSearch, aiPrompt, geoLookups]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const extractList = (res) => {
      const payload =
        res?.data?.data?.organizations ??
        res?.data?.organizations ??
        res?.data?.organization ??
        res?.data?.data ??
        res?.data;
      if (Array.isArray(payload)) return payload;
      if (payload && typeof payload === 'object' && (payload.id || payload.name || payload.organization_name)) {
        return [payload];
      }
      return [];
    };

    const fetchOrgs = async () => {
      try {
        let res = await api.get('/organizations/my').catch(() => null);
        let rawList = extractList(res);

        if (rawList.length === 0) {
          res = await api.get('/organizations/', { params: { page: 1, limit: 20 } }).catch(() => null);
          rawList = extractList(res);
        }

        if (!cancelled && rawList.length > 0) {
          setApiOrganizations(
            rawList.map((o, idx) => ({
              id: o.id ?? o._id ?? `org-${idx + 1}`,
              name: o.name || o.organization_name || o.title || `Organization ${idx + 1}`,
              role: o.role || user.role || 'Member',
              counts: o.counts || null,
            }))
          );
        }
      } catch {
        // ignore fetch errors
      }
    };
    fetchOrgs();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!activeOrgId || !user) return;
    let cancelled = false;
    const fetchOrgWorkspace = async () => {
      setOrgLoading(true);
      try {
        const params = { organization_id: activeOrgId };
        const [leadsRes, accountsRes, calendarRes] = await Promise.all([
          api.get('/leads/', { params }).catch(() => null),
          api.get('/accounts/', { params }).catch(() => null),
          api.get('/calendar/', { params }).catch(() => null),
        ]);

        if (cancelled) return;

        const rawLeads = leadsRes?.data?.data || leadsRes?.data?.leads || leadsRes?.data || [];
        const rawAccounts = accountsRes?.data?.data || accountsRes?.data?.accounts || accountsRes?.data || [];
        const rawEvents = calendarRes?.data?.data || calendarRes?.data?.events || calendarRes?.data || [];

        const mappedLeads = Array.isArray(rawLeads)
          ? rawLeads.map((l, idx) => ({
              id: l.id ?? `lead-${idx}`,
              name: l.name || l.contact_name || l.company_name || 'Lead',
              title: l.designation || l.title || l.lead_source || 'Lead',
              company: l.company_name || l.company || '-',
              email: l.email || '—',
              phone: l.phone || l.mobile || '—',
              stage: l.lead_status || l.status || 'New',
            }))
          : [];

        const mappedCompanies = Array.isArray(rawAccounts)
          ? rawAccounts.map((a, idx) => ({
              id: a.id ?? `acc-${idx}`,
              name: a.company_name || a.name || 'Company',
              location: [a.city, a.state, a.country].filter(Boolean).join(', ') || a.location || '—',
              industry: a.industry || '—',
              revenue: a.revenue || '$—',
              employees: a.employees || '—',
              website: a.website || '',
              hqAddress: a.address || a.location || '—',
              description: a.description || `${a.company_name || a.name} account record.`,
              executives: [],
              similarCompanies: [],
            }))
          : [];

        const mappedMeetings = Array.isArray(rawEvents)
          ? rawEvents.map((ev, idx) => ({
              id: ev.id ?? `ev-${idx}`,
              title: ev.title || ev.summary || 'Meeting',
              date: ev.start_time || ev.start || ev.date || 'Scheduled',
              attendees: ev.attendees || ev.description || 'Team',
              type: ev.meeting_type || 'Calendar Event',
              status: ev.status || 'Scheduled',
            }))
          : [];

        setOrgApiData({
          leads: mappedLeads,
          companies: mappedCompanies,
          meetings: mappedMeetings,
        });
      } finally {
        if (!cancelled) setOrgLoading(false);
      }
    };
    fetchOrgWorkspace();
    return () => {
      cancelled = true;
    };
  }, [activeOrgId, user]);

  const userOrganizations = useMemo(() => {
    if (!user) return [];
    if (apiOrganizations.length > 0) {
      return apiOrganizations;
    }
    if (Array.isArray(user.organizations) && user.organizations.length > 0) {
      return user.organizations;
    }
    return user.company ? [{ id: 'org-1', name: user.company, role: user.role || 'Admin' }] : [];
  }, [user, apiOrganizations]);

  const activeOrg = userOrganizations.find((o) => o.id === activeOrgId) || null;

  const orgData = useMemo(() => {
    if (!activeOrg) return { leads: [], companies: [], meetings: [] };
    if (orgApiData && (orgApiData.leads.length > 0 || orgApiData.companies.length > 0 || orgApiData.meetings.length > 0)) {
      return orgApiData;
    }
    const idx = userOrganizations.findIndex((o) => o.id === activeOrg.id);
    const orgCompanies = companies.filter((_, i) => i % Math.max(userOrganizations.length, 1) === idx);
    const orgLeads = contacts
      .filter((_, i) => i % Math.max(userOrganizations.length, 1) === idx)
      .map((c, i) => ({
        id: c.id,
        name: c.name,
        title: c.title,
        company: c.company,
        email: c.email,
        phone: '(415) 555-019' + i,
        stage: i % 2 === 0 ? 'Qualified' : 'In Progress',
      }));
    const meetings = orgMeetings[activeOrg.id] || orgMeetings['org-2'] || [];
    return {
      leads: orgLeads.length > 0 ? orgLeads : contacts.slice(0, 3).map((c) => ({ ...c, phone: '(415) 555-0100', stage: 'Qualified' })),
      companies: orgCompanies.length > 0 ? orgCompanies : companies.slice(0, 4),
      meetings,
    };
  }, [activeOrg, orgApiData, userOrganizations, companies, contacts, orgMeetings]);

  if (isLandingPath(pathname) || !user) {
    return (
      <LandingPage
        initialTab={pathname.toLowerCase().startsWith('/signup') ? 'signup' : 'login'}
        onAuthSuccess={(authUser) => {
          setUser(authUser);
          if (typeof authUser.credits === 'number') {
            setCredits(authUser.credits);
          }
          try {
            localStorage.setItem('zoominfo_user', JSON.stringify(authUser));
            if (authUser.token) {
              localStorage.setItem('zoominfo_token', authUser.token);
            }
          } catch {
            // ignore storage errors
          }
          setActiveNav('account');
          setProfileCompany(null);
          navigateTo('/');
          showToast(
            authUser.isNew
              ? `Welcome, ${authUser.name}! 10 free credits added.`
              : `Welcome back, ${authUser.name}`
          );
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5FB] text-slate-800 relative overflow-x-hidden">
      {/* Subtle top-right lavender gradient wave */}
      <div className="pointer-events-none fixed top-14 right-0 w-[520px] h-[280px] bg-gradient-to-bl from-[#DDD6FE]/45 via-[#E0E7FF]/30 to-transparent rounded-bl-full blur-2xl z-0" />

      <TopNavbar
        quickSearch={quickSearch}
        onQuickSearchChange={(val) => {
          setQuickSearch(val);
          setCurrentPage(1);
        }}
        onPricingClick={() => setShowPricingModal(true)}
        credits={credits}
        maxCredits={10}
        sidebarCollapsed={sidebarCollapsed}
        userInitials={user.initials}
        userName={user.name}
        userEmail={user.email}
        onOpenProfile={() => setShowProfileModal(true)}
        organizations={userOrganizations}
        activeOrgId={activeOrgId}
        onSelectOrg={(orgId) => {
          setActiveOrgId(orgId);
          setProfileCompany(null);
        }}
        onLogout={() => {
          setUser(null);
          setActiveNav('account');
          setProfileCompany(null);
          try {
            localStorage.removeItem('zoominfo_user');
            localStorage.removeItem('zoominfo_token');
          } catch {
            // ignore storage errors
          }
          navigateTo('/landing');
        }}
      />

      <div className="flex-1 flex min-h-0 relative z-10">
        <Sidebar
          activeNav={activeNav}
          onSelectNav={(nav) => {
            setActiveNav(nav);
            setActiveOrgId(null);
            setProfileCompany(null);
          }}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          onUpgradeClick={() => setShowPricingModal(true)}
        />

        {/* Main Content */}
        {activeOrg ? (
          <OrganizationWorkspaceView
            organization={activeOrg}
            leads={orgData.leads}
            companies={orgData.companies}
            meetings={orgData.meetings}
            loading={orgLoading}
            onBackToAccount={() => setActiveOrgId(null)}
            onOpenCompany={(c) => {
              setActiveOrgId(null);
              openCompanyProfile(c, 'overview');
            }}
            onAddMeeting={(orgId, meeting) => {
              setOrgMeetings((prev) => ({
                ...prev,
                [orgId]: [meeting, ...(prev[orgId] || prev['org-2'] || [])],
              }));
              showToast(`Scheduled "${meeting.title}"`);
            }}
          />
        ) : profileCompany ? (
          <CompanyProfilePage
            key={`${profileCompany.id}-${profileInitialTab}`}
            company={profileCompany}
            initialTab={profileInitialTab}
            onBack={() => setProfileCompany(null)}
            onSelectCompany={(id) => {
              const found = companies.find((c) => c.id === id);
              if (found) openCompanyProfile(found, 'overview');
            }}
            unlockedIds={unlockedIds}
            onUnlock={handleUnlockItem}
            credits={credits}
            onToast={showToast}
          />
        ) : activeNav === 'create-company' ? (
          <CreateCompanyContactPage
            onBack={() => setActiveNav('account')}
            onCreate={handleCreateCompanyAndContacts}
          />
        ) : activeNav !== 'account' ? (
          <main className="flex-1 min-w-0 px-5 py-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h1 className="text-[18px] font-semibold text-slate-900 capitalize">
                {activeNav.replace('-', ' ')}
              </h1>
            </div>
            <SecondaryViews
              view={activeNav}
              savedCompanies={companies.filter((c) => unlockedIds.includes(c.id) || selectedIds.includes(c.id))}
              savedLists={savedLists}
              onOpenCompany={(c) => openCompanyProfile(c, 'overview')}
              onGoToSearch={() => setActiveNav('account')}
              onToast={showToast}
            />
          </main>
        ) : (
          <main className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-4">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[22px] font-bold text-slate-900 tracking-tight capitalize">
                  {activeNav.replace('-', ' ')}
                </h1>
                <p className="text-[13px] text-slate-500 mt-0.5">
                  Find and connect with the right companies and contacts.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="pill"
                  onClick={() => setActiveNav('create-company')}
                  className="border-purple-200 text-[#5B21B6] hover:bg-purple-50 gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Create Company
                </Button>
                <Button
                  size="pill"
                  onClick={() => setShowSaveModal(true)}
                  className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none shadow-sm"
                >
                  Save search
                </Button>
              </div>
            </div>

            {/* Filters + (KPI Cards + Results + Quick View) Grid */}
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-start">
              <FiltersPanel
                collapsed={filtersCollapsed}
                onToggleCollapse={() => setFiltersCollapsed((v) => !v)}
                engagePills={engagePills}
                onRemoveEngagePill={(pill) =>
                  setEngagePills((prev) => prev.filter((p) => p !== pill))
                }
                onAddEngagePill={(pill) =>
                  setEngagePills((prev) => (prev.includes(pill) ? prev : [...prev, pill]))
                }
                rolePills={rolePills}
                onRemoveRolePill={(pill) =>
                  setRolePills((prev) => prev.filter((p) => p !== pill))
                }
                onAddRolePill={(pill) =>
                  setRolePills((prev) => (prev.includes(pill) ? prev : [...prev, pill]))
                }
                companyFilter={companyFilter}
                onCompanyFilterChange={(val) => {
                  setCompanyFilter(val);
                  setCurrentPage(1);
                }}
                contactFilter={contactFilter}
                onContactFilterChange={(val) => {
                  setContactFilter(val);
                  setCurrentPage(1);
                }}
                contactInfo={contactInfo}
                onContactInfoChange={(val) => {
                  setContactInfo(val);
                  setCurrentPage(1);
                }}
                minAccuracy={minAccuracy}
                onMinAccuracyChange={(val) => {
                  setMinAccuracy(val);
                  setCurrentPage(1);
                }}
                intentPills={intentPills}
                onToggleIntentPill={(topic) => {
                  setIntentPills((prev) =>
                    prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
                  );
                  setCurrentPage(1);
                }}
                onClearAll={handleClearAll}
                activeFilterCount={Math.max(0, activeFilterCount)}
                onUploadListClick={() => setShowUploadModal(true)}
                savedSearches={savedSearches}
                onLoadSearch={handleLoadSearch}
                globalFilterSearch={globalFilterSearch}
                onGlobalFilterSearchChange={(val) => {
                  setGlobalFilterSearch(val);
                  setCurrentPage(1);
                }}
              />

              <div className="flex-1 min-w-0 flex flex-col gap-3.5">
                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[17px] font-bold text-slate-900 leading-tight">
                        {totalCompaniesCount.toLocaleString()}
                      </div>
                      <div className="text-[12px] text-slate-500">Companies</div>
                    </div>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[17px] font-bold text-slate-900 leading-tight">
                        {totalContactsCount.toLocaleString()}
                      </div>
                      <div className="text-[12px] text-slate-500">Contacts</div>
                    </div>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[17px] font-bold text-slate-900 leading-tight">
                        {uniqueIndustriesCount}
                      </div>
                      <div className="text-[12px] text-slate-500">Industries</div>
                    </div>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[17px] font-bold text-slate-900 leading-tight">
                        {totalRevenueLabel}
                      </div>
                      <div className="text-[12px] text-slate-500">Total Revenue</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-start">
                  <ResultsTable
                    activeTab={activeTab}
                    onTabChange={(tab) => {
                      setActiveTab(tab);
                      setSelectedIds([]);
                      setQuickViewCompany(null);
                      setQuickViewContact(null);
                    }}
                    aiPrompt={aiPrompt}
                    onAiPromptChange={(val) => {
                      setAiPrompt(val);
                      setCurrentPage(1);
                    }}
                    companies={paginatedCompanies}
                    contacts={filteredContacts}
                    totalCompaniesCount={totalCompaniesCount}
                    totalContactsCount={totalContactsCount}
                    selectedIds={selectedIds}
                    unlockedIds={unlockedIds}
                    onUnlockContact={handleUnlockItem}
                    bookmarkedIds={bookmarkedIds}
                    onToggleBookmark={(id) => {
                      setBookmarkedIds((prev) =>
                        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                      );
                      showToast(
                        bookmarkedIds.includes(id) ? 'Removed from Saved' : 'Saved to My Contacts'
                      );
                    }}
                    onToggleSelect={(id) =>
                      setSelectedIds((prev) =>
                        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                      )
                    }
                    onSelectAll={(ids) => setSelectedIds(ids)}
                    onClearSelection={() => setSelectedIds([])}
                    sortBy={sortBy}
                    onSortChange={(val) => {
                      setSortBy(val);
                      setSortField(null);
                    }}
                    sortField={sortField}
                    sortDir={sortDir}
                    onHeaderSort={handleHeaderSort}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onRowClick={(item) => {
                      if (effectiveTabType === 'companies') {
                        openCompanyProfile(item, 'overview');
                      } else {
                        setActiveItem(item);
                      }
                    }}
                    onQuickView={(item) => {
                      if (effectiveTabType === 'companies') {
                        setQuickViewContact(null);
                        setQuickViewCompany((curr) => (curr?.id === item.id ? null : item));
                      } else {
                        setQuickViewCompany(null);
                        setQuickViewContact((curr) => (curr?.id === item.id ? null : item));
                      }
                    }}
                    quickViewId={
                      effectiveTabType === 'companies'
                        ? quickViewCompany?.id
                        : quickViewContact?.id
                    }
                    onBulkAction={handleBulkAction}
                    customLists={customLists}
                    onOpenCreateList={() => setShowCreateListModal(true)}
                    onDeleteCustomList={handleDeleteCustomList}
                  />

                  {quickViewCompany && effectiveTabType === 'companies' && (
                    <QuickViewSidebar
                      company={quickViewCompany}
                      onClose={() => setQuickViewCompany(null)}
                      onOpenFullProfile={(company, tab = 'overview') =>
                        openCompanyProfile(company, tab)
                      }
                      onShare={(company) => showToast(`Copied share link for ${company.name}`)}
                    />
                  )}

                  {quickViewContact && effectiveTabType === 'contacts' && (
                    <ContactQuickViewSidebar
                      contact={quickViewContact}
                      isRevealed={unlockedIds.includes(quickViewContact.id)}
                      isBookmarked={bookmarkedIds.includes(quickViewContact.id)}
                      status={contactStatuses[quickViewContact.id] || 'New'}
                      notes={contactNotes[quickViewContact.id] || ''}
                      credits={credits}
                      onClose={() => setQuickViewContact(null)}
                      onReveal={handleUnlockItem}
                      onToggleBookmark={(id) => {
                        setBookmarkedIds((prev) =>
                          prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                        );
                        showToast(
                          bookmarkedIds.includes(id) ? 'Removed from Saved' : 'Saved to My Contacts'
                        );
                      }}
                      onShare={(c) => showToast(`Copied share link for ${c.name}`)}
                      onStatusChange={(id, val) => {
                        setContactStatuses((prev) => ({ ...prev, [id]: val }));
                        showToast(`Updated status to "${val}"`);
                      }}
                      onNotesChange={(id, val) =>
                        setContactNotes((prev) => ({ ...prev, [id]: val }))
                      }
                      onOpenModal={(c) => setActiveItem(c)}
                    />
                  )}
                </div>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* Floating Right Edge Feedback Tab */}
      <button
        type="button"
        onClick={() => showToast('Feedback panel opened')}
        title="Feedback"
        className="fixed right-0 top-1/4 -translate-y-1/2 bg-[#7C00FF] hover:bg-[#6900d9] text-white text-[11px] font-semibold px-1.5 py-3 rounded-l-md shadow-md cursor-pointer z-30 [writing-mode:vertical-rl] rotate-180"
      >
        Feedback
      </button>

      {/* Floating Bottom-Right Chat Button (DaisyUI btn-circle) */}
      <button
        type="button"
        onClick={() => showToast('Support chat opened')}
        title="Chat with support"
        className="btn btn-circle fixed right-4 bottom-4 w-11 h-11 min-h-11 bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] hover:opacity-95 border-none text-white shadow-lg z-30"
      >
        <MessageSquare className="w-5 h-5" />
      </button>

      {/* Detail Modal */}
      <DetailModal
        item={activeItem}
        type={effectiveTabType}
        isUnlocked={activeItem ? unlockedIds.includes(activeItem.id) : false}
        onUnlock={handleUnlockItem}
        onClose={() => setActiveItem(null)}
        credits={credits}
      />

      {/* Save Search, Pricing & Upload Modals */}
      <SaveSearchModal
        open={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={handleSaveSearch}
        activePills={[...engagePills, ...rolePills, ...(companyFilter ? [companyFilter] : [])]}
      />
      <PricingModal
        open={showPricingModal}
        onClose={() => setShowPricingModal(false)}
        onSelectPlan={(plan) => showToast(`Selected ${plan} plan`)}
      />
      <UploadListModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={(fileName) => showToast(`Uploaded "${fileName}" to target lists`)}
      />
      <CreateListModal
        open={showCreateListModal}
        onClose={() => setShowCreateListModal(false)}
        onCreate={handleCreateList}
        selectedCount={selectedIds.length}
        entityType={effectiveTabType}
      />
      <ProfileModal
        open={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        credits={credits}
        onLogout={() => {
          setUser(null);
          setActiveNav('account');
          setProfileCompany(null);
          try {
            localStorage.removeItem('zoominfo_user');
            localStorage.removeItem('zoominfo_token');
          } catch {
            // ignore storage errors
          }
          navigateTo('/landing');
        }}
      />

      {/* DaisyUI Toast Notification */}
      {toastMessage && (
        <div className="toast toast-bottom toast-center z-50">
          <div className="alert bg-slate-900 text-white border-none rounded-full px-4 py-2 text-[13px] font-medium shadow-lg">
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
