import { useState } from 'react';
import {
  ChevronLeft,
  Building2,
  UserPlus,
  Plus,
  Trash2,
  Globe,
  MapPin,
  DollarSign,
  Users,
  Mail,
  Phone,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { INTENT_SUGGESTIONS, ENGAGE_SUGGESTIONS } from '../data/mockData';

const EMPTY_CONTACT = () => ({
  tempId: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  title: '',
  email: '',
  channel: 'By email',
  accuracy: 96,
  accuracyGrade: 'A+',
  hasDirectPhone: true,
  hasVerifiedEmail: true,
});

export function CreateCompanyContactPage({ onBack, onCreate }) {
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState('');
  const [hqAddress, setHqAddress] = useState('');
  const [hqPhone, setHqPhone] = useState('');
  const [industry, setIndustry] = useState('Enterprise Software, SaaS');
  const [employees, setEmployees] = useState('1,001-5,000');
  const [revenue, setRevenue] = useState('$12.5 Billion');
  const [yearFounded, setYearFounded] = useState('2018');
  const [description, setDescription] = useState('');
  const [intentTopics, setIntentTopics] = useState(['AI & Data']);

  const [contacts, setContacts] = useState([EMPTY_CONTACT()]);
  const [error, setError] = useState('');

  const toggleIntent = (topic) => {
    setIntentTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const updateContact = (tempId, field, value) => {
    setContacts((prev) =>
      prev.map((c) => (c.tempId === tempId ? { ...c, [field]: value } : c))
    );
  };

  const addContactRow = () => {
    setContacts((prev) => [...prev, EMPTY_CONTACT()]);
  };

  const removeContactRow = (tempId) => {
    setContacts((prev) => (prev.length > 1 ? prev.filter((c) => c.tempId !== tempId) : prev));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!companyName.trim() || !location.trim() || !industry.trim()) {
      setError('Please fill in Company Name, City/State, and Industry.');
      return;
    }

    const validContacts = contacts.filter((c) => c.name.trim() && c.title.trim());
    if (validContacts.length === 0) {
      setError('Please add at least one contact with a Name and Job Title.');
      return;
    }

    setError('');
    const companyId = `comp-${Date.now()}`;
    const cleanWebsite =
      website.trim() || `www.${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

    const newContacts = validContacts.map((c, idx) => ({
      id: `contact-${Date.now()}-${idx}`,
      name: c.name.trim(),
      email:
        c.email.trim() ||
        `${c.name.trim().toLowerCase().replace(/\s+/g, '.')}@${cleanWebsite.replace(/^www\./, '')}`,
      title: c.title.trim(),
      company: companyName.trim(),
      companyId,
      industry: industry.trim(),
      location: location.trim(),
      accuracy: Number(c.accuracy) || 95,
      accuracyGrade: Number(c.accuracy) >= 95 ? 'A+' : 'A',
      channel: c.channel,
      hotChannels: c.channel === 'High intent' ? ['email', 'mobile'] : ['email'],
      hasDirectPhone: c.hasDirectPhone,
      hasVerifiedEmail: c.hasVerifiedEmail,
    }));

    const newCompany = {
      id: companyId,
      name: companyName.trim(),
      website: cleanWebsite,
      location: location.trim(),
      hqAddress: hqAddress.trim() || `${location.trim()}, United States`,
      hqPhone: hqPhone.trim() || '(415) 555-0199',
      industry: industry.trim(),
      employees,
      revenue: revenue.trim() || '$1.0 Billion',
      accuracy: 96,
      intentTopics,
      engageChannels: [...new Set(newContacts.map((c) => c.channel))],
      roles: ['Sales', 'Executive'],
      domainRank: 120,
      yearFounded: Number(yearFounded) || 2020,
      ticker: 'PRIVATE',
      description:
        description.trim() ||
        `${companyName.trim()} is a leading ${industry.trim()} organization headquartered in ${location.trim()}.`,
      managementLevels: {
        topContacts: newContacts.length * 120,
        nonManager: 840,
        manager: 210,
        director: 45,
        vpLevel: 12,
        cLevel: 4,
      },
      executives: newContacts.map((c) => ({
        id: c.id,
        name: c.name,
        title: c.title,
        initials: c.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase(),
      })),
      similarCompanies: [
        { id: 'cisco', name: 'Cisco' },
        { id: 'microsoft', name: 'Microsoft' },
        { id: 'salesforce', name: 'Salesforce' },
      ],
    };

    onCreate({ company: newCompany, contacts: newContacts });
  };

  const initials = companyName.trim()
    ? companyName
        .trim()
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : 'NC';

  return (
    <div className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-500 hover:text-[#6D28D9] mb-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to Account Search</span>
          </button>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Create New Company &amp; Contact
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Add a new company profile and link its key contacts directly into your search directory.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-[13px]">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Company + Contacts Forms */}
        <div className="xl:col-span-8 space-y-5">
          {/* Company Details Card */}
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
                <Building2 className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">Company Information</h2>
                <p className="text-[12px] text-slate-500">Core firmographic and HQ details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Robotics"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  Website
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="e.g. www.acmerobotics.com"
                    className="pl-8"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  City, State <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Austin, Texas"
                    className="pl-8"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  Industry <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g. Enterprise Software, SaaS"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  Employees
                </label>
                <select
                  value={employees}
                  onChange={(e) => setEmployees(e.target.value)}
                  className="select select-sm h-9 min-h-9 w-full bg-white border-slate-300 text-[13px] text-slate-700 focus:outline-none focus:border-[#6D28D9]"
                >
                  <option value="1-50">1-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-1,000">201-1,000</option>
                  <option value="1,001-5,000">1,001-5,000</option>
                  <option value="10,000+">10,000+</option>
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  Annual Revenue
                </label>
                <div className="relative">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={revenue}
                    onChange={(e) => setRevenue(e.target.value)}
                    placeholder="e.g. $12.5 Billion"
                    className="pl-8"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                  HQ Address
                </label>
                <Input
                  value={hqAddress}
                  onChange={(e) => setHqAddress(e.target.value)}
                  placeholder="e.g. 500 Congress Ave, Austin, TX 78701"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                    HQ Phone
                  </label>
                  <Input
                    value={hqPhone}
                    onChange={(e) => setHqPhone(e.target.value)}
                    placeholder="(512) 555-0140"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                    Year Founded
                  </label>
                  <Input
                    value={yearFounded}
                    onChange={(e) => setYearFounded(e.target.value)}
                    placeholder="2018"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of products, services, and market focus..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-purple-500/15 resize-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-slate-700 mb-2">
                Buyer Intent Topics
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTENT_SUGGESTIONS.map((topic) => {
                  const active = intentTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleIntent(topic)}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium border transition cursor-pointer ${
                        active
                          ? 'bg-[#EDE9FE] border-purple-300 text-[#5B21B6]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Contacts for this Company Card */}
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center">
                  <UserPlus className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Contacts at {companyName.trim() || 'this Company'}
                  </h2>
                  <p className="text-[12px] text-slate-500">
                    Add decision-makers and key contacts linked to this company
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addContactRow}
                className="gap-1.5 text-[#4F46E5] border-indigo-200 hover:bg-indigo-50"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Contact
              </Button>
            </div>

            <div className="space-y-3">
              {contacts.map((contact, idx) => (
                <div
                  key={contact.tempId}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-slate-700">
                      Contact #{idx + 1}
                    </span>
                    {contacts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeContactRow(contact.tempId)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Remove contact"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-slate-600 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <Input
                        value={contact.name}
                        onChange={(e) => updateContact(contact.tempId, 'name', e.target.value)}
                        placeholder="e.g. Alex Rivera"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-600 mb-1">
                        Job Title <span className="text-rose-500">*</span>
                      </label>
                      <Input
                        value={contact.title}
                        onChange={(e) => updateContact(contact.tempId, 'title', e.target.value)}
                        placeholder="e.g. VP of Enterprise Sales"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-slate-600 mb-1">
                        Business Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          value={contact.email}
                          onChange={(e) => updateContact(contact.tempId, 'email', e.target.value)}
                          placeholder="alex@company.com"
                          className="pl-8"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[12px] font-medium text-slate-600 mb-1">
                          Engagement
                        </label>
                        <select
                          value={contact.channel}
                          onChange={(e) => updateContact(contact.tempId, 'channel', e.target.value)}
                          className="select select-sm h-9 min-h-9 w-full bg-white border-slate-300 text-[12.5px] text-slate-700"
                        >
                          {ENGAGE_SUGGESTIONS.map((ch) => (
                            <option key={ch} value={ch}>
                              {ch}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-medium text-slate-600 mb-1">
                          Accuracy (%)
                        </label>
                        <Input
                          type="number"
                          min="50"
                          max="99"
                          value={contact.accuracy}
                          onChange={(e) => updateContact(contact.tempId, 'accuracy', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Live Preview & Submit */}
        <div className="xl:col-span-4 space-y-4 sticky top-5">
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#6D28D9]" />
                Live Profile Preview
              </span>
              <Badge variant="purple" className="text-[11px]">
                New Record
              </Badge>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-[#F8FAFC] to-[#F4F5FB] border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-slate-900 truncate">
                    {companyName.trim() || 'New Company Name'}
                  </div>
                  <div className="text-[12px] text-[#4F46E5] truncate">
                    {website.trim() || 'www.company.com'}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-[12px] text-slate-600 pt-1">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{location.trim() || 'City, State'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{industry || 'Industry'}</span>
                </div>
                <div className="flex items-center gap-4 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {employees}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    {revenue || '$1.0B'}
                  </span>
                </div>
              </div>
            </div>

            {/* Linked Contacts Preview */}
            <div className="space-y-2">
              <div className="text-[12px] font-semibold text-slate-700">
                Linked Contacts ({contacts.filter((c) => c.name.trim()).length})
              </div>
              {contacts.filter((c) => c.name.trim()).length === 0 ? (
                <div className="text-[12px] text-slate-400 italic">
                  Enter a contact name and job title to preview...
                </div>
              ) : (
                <div className="space-y-1.5">
                  {contacts
                    .filter((c) => c.name.trim())
                    .map((c) => (
                      <div
                        key={c.tempId}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[12px]"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 truncate">{c.name}</div>
                          <div className="text-slate-500 truncate">{c.title || 'Job Title'}</div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Button
                type="submit"
                className="w-full h-10 bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none font-semibold shadow-sm"
              >
                Create Company &amp; Contact
              </Button>
              <Button type="button" variant="outline" onClick={onBack} className="w-full">
                Cancel
              </Button>
            </div>
          </Card>

          <div className="text-[11.5px] text-slate-500 px-1 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>New records are immediately searchable in both Companies and Contacts tabs.</span>
          </div>
        </div>
      </form>
    </div>
  );
}
