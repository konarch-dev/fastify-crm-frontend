import { useState } from 'react';
import {
  Building2,
  Users,
  Calendar,
  Plus,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  Video,
  ArrowLeft,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { CompanyLogo } from './CompanyLogos';

export function OrganizationWorkspaceView({
  organization,
  leads,
  companies,
  meetings,
  loading = false,
  onBackToAccount,
  onOpenCompany,
  onAddMeeting,
}) {
  const [subTab, setSubTab] = useState('leads');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [showNewMeeting, setShowNewMeeting] = useState(false);

  if (!organization) return null;

  const handleSchedule = (e) => {
    e.preventDefault();
    if (!meetingTitle.trim()) return;
    onAddMeeting?.(organization.id, {
      id: `m-${Date.now()}`,
      title: meetingTitle.trim(),
      date: meetingDate.trim() || 'Tomorrow, 2:00 PM',
      attendees: `${leads[0]?.name || 'Key Stakeholder'}`,
      type: 'Video Call',
      status: 'Scheduled',
    });
    setMeetingTitle('');
    setMeetingDate('');
    setShowNewMeeting(false);
  };

  return (
    <div className="flex-1 min-w-0 px-6 py-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToAccount}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-500 hover:text-[#6D28D9] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Account Search</span>
          </button>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
              {organization.name}
            </h1>
            <Badge variant="purple" className="text-[11.5px]">
              {organization.role || 'Organization'}
            </Badge>
          </div>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Leads, target companies, and meetings associated with {organization.name}.
          </p>
        </div>

        <Button
          size="pill"
          onClick={() => {
            setSubTab('meetings');
            setShowNewMeeting(true);
          }}
          className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Schedule Meeting
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="px-4 py-3 flex items-center gap-3 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[18px] font-bold text-slate-900">
              {(organization.counts?.leads ?? leads.length).toLocaleString()}
            </div>
            <div className="text-[12px] text-slate-500">Associated Leads</div>
          </div>
        </Card>

        <Card className="px-4 py-3 flex items-center gap-3 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4F46E5] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[18px] font-bold text-slate-900">
              {(organization.counts?.companies ?? companies.length).toLocaleString()}
            </div>
            <div className="text-[12px] text-slate-500">Related Companies</div>
          </div>
        </Card>

        <Card className="px-4 py-3 flex items-center gap-3 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[18px] font-bold text-slate-900">
              {(organization.counts?.calendars ?? meetings.length).toLocaleString()}
            </div>
            <div className="text-[12px] text-slate-500">Scheduled Meetings</div>
          </div>
        </Card>
      </div>

      {/* Sub-tabs: Leads | Companies | Meetings */}
      <Card className="rounded-2xl border-slate-200/80 shadow-xs overflow-hidden">
        {loading && (
          <div className="px-5 py-2 bg-[#EEF2FF]/70 border-b border-indigo-100 text-[12px] text-[#4F46E5] font-medium flex items-center gap-2">
            <span className="loading loading-spinner loading-xs" />
            <span>Loading {organization.name} leads, companies, and meetings...</span>
          </div>
        )}
        <Tabs value={subTab} onValueChange={setSubTab} className="w-full">
          <TabsList className="px-5">
            <TabsTrigger
              value="leads"
              className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900"
            >
              <span>Leads</span>
              <Badge variant="purple" className="text-[11px] rounded-md px-1.5">
                {leads.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="companies"
              className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900"
            >
              <span>Companies</span>
              <Badge variant="purple" className="text-[11px] rounded-md px-1.5">
                {companies.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="meetings"
              className="data-[state=active]:border-[#6D28D9] data-[state=active]:text-slate-900"
            >
              <span>Meetings</span>
              <Badge variant="purple" className="text-[11px] rounded-md px-1.5">
                {meetings.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Leads Tab */}
          <TabsContent value="leads" className="mt-0">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="table w-full min-w-[720px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-y border-slate-200/80 text-[12.5px] font-semibold text-slate-700">
                    <th className="px-4 py-2.5">Lead Name</th>
                    <th className="px-3 py-2.5">Title &amp; Company</th>
                    <th className="px-3 py-2.5">Contact</th>
                    <th className="px-3 py-2.5">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/90">
                      <td className="px-4 py-3.5 font-semibold text-slate-900">{lead.name}</td>
                      <td className="px-3 py-3.5 text-slate-600">
                        {lead.title} • <span className="font-medium text-slate-800">{lead.company}</span>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-[#4F46E5]">
                            <Mail className="w-3.5 h-3.5" />
                            {lead.email}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Phone className="w-3.5 h-3.5" />
                            {lead.phone}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge
                          variant={lead.stage === 'Qualified' ? 'success' : 'purple'}
                          className="text-[11.5px]"
                        >
                          {lead.stage}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Companies Tab */}
          <TabsContent value="companies" className="mt-0">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="table w-full min-w-[680px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-y border-slate-200/80 text-[12.5px] font-semibold text-slate-700">
                    <th className="px-4 py-2.5">Company Name</th>
                    <th className="px-3 py-2.5">Location</th>
                    <th className="px-3 py-2.5">Industry</th>
                    <th className="px-3 py-2.5">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {companies.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onOpenCompany?.(c)}
                      className="hover:bg-slate-50/90 cursor-pointer"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogo id={c.id} name={c.name} />
                          <span className="font-semibold text-slate-900 hover:text-[#6D28D9]">
                            {c.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">{c.location}</td>
                      <td className="px-3 py-3.5 text-slate-600">{c.industry}</td>
                      <td className="px-3 py-3.5 font-semibold text-slate-900">
                        {c.revenue.replace(' Billion', 'B')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Meetings Tab */}
          <TabsContent value="meetings" className="mt-0 p-5 space-y-4">
            {showNewMeeting && (
              <form
                onSubmit={handleSchedule}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Meeting Title
                  </label>
                  <input
                    type="text"
                    value={meetingTitle}
                    onChange={(e) => setMeetingTitle(e.target.value)}
                    placeholder="e.g. Q1 Discovery Call with Cisco"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-[13px]"
                  />
                </div>
                <div className="w-48">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Date &amp; Time
                  </label>
                  <input
                    type="text"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    placeholder="Tomorrow, 2:00 PM"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-[13px]"
                  />
                </div>
                <Button type="submit" size="sm">
                  Save Meeting
                </Button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {meetings.map((m) => (
                <div
                  key={m.id}
                  className="border border-slate-200 rounded-xl p-4 bg-white flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-[14px] text-slate-900">{m.title}</div>
                    <div className="text-[12.5px] text-slate-600 flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {m.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-[#4F46E5]" />
                        {m.type}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-500">Attendees: {m.attendees}</div>
                  </div>

                  <Badge
                    variant={m.status === 'Completed' ? 'success' : 'purple'}
                    className="text-[11px] shrink-0"
                  >
                    {m.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                    {m.status}
                  </Badge>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
