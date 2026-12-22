import { useState } from 'react';
import { Bookmark, ListChecks, Send, Globe, GitCompareArrows, Check, ArrowRight } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CompanyLogo } from './CompanyLogos';

export function SecondaryViews({
  view,
  savedCompanies,
  savedLists,
  onOpenCompany,
  onGoToSearch,
  onToast,
}) {
  const [connectedCrms, setConnectedCrms] = useState(['HubSpot']);

  if (view === 'saved') {
    return (
      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4.5 h-4.5 text-[#0B63F6]" />
              <h2 className="text-[15px] font-semibold text-slate-900">Saved Companies & Contacts</h2>
            </div>
            <Button variant="outline" size="sm" onClick={onGoToSearch}>
              Back to Search
            </Button>
          </div>

          {savedCompanies.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-slate-500">
              No saved items yet. Select companies in Search or reveal executive details to see them here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedCompanies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onOpenCompany(c)}
                  className="border border-slate-200 rounded-lg p-3.5 bg-white hover:border-[#0B63F6] transition flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyLogo id={c.id} name={c.name} />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-slate-900 truncate">{c.name}</div>
                      <div className="text-[12px] text-slate-500 truncate">{c.location}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  if (view === 'lists') {
    return (
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="w-4.5 h-4.5 text-[#0B63F6]" />
            <h2 className="text-[15px] font-semibold text-slate-900">My Target Lists</h2>
          </div>
          <Button size="sm" onClick={onGoToSearch}>
            Build New List
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {savedLists.map((list) => (
            <div
              key={list.id}
              className="border border-slate-200 rounded-lg p-4 bg-white flex items-center justify-between"
            >
              <div>
                <div className="text-[14px] font-semibold text-slate-900">{list.name}</div>
                <div className="text-[12px] text-slate-500 mt-0.5">
                  {list.count} companies • Updated {list.updated}
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onGoToSearch}>
                Open
              </Button>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (view === 'scheduled-emails') {
    return (
      <Card className="p-8 text-center space-y-3">
        <div className="w-11 h-11 rounded-full bg-[#EEF4FF] text-[#0B63F6] flex items-center justify-center mx-auto">
          <Send className="w-5 h-5" />
        </div>
        <h2 className="text-[16px] font-semibold text-slate-900">Scheduled Emails</h2>
        <p className="text-[13px] text-slate-500 max-w-md mx-auto">
          Automate personalized outreach sequences to revealed contacts directly from ZoomInfo Lite.
        </p>
        <Button size="sm" onClick={onGoToSearch}>
          Find Contacts to Sequence
        </Button>
      </Card>
    );
  }

  if (view === 'web-visits') {
    return (
      <Card className="p-8 text-center space-y-3">
        <div className="w-11 h-11 rounded-full bg-[#EEF4FF] text-[#0B63F6] flex items-center justify-center mx-auto">
          <Globe className="w-5 h-5" />
        </div>
        <h2 className="text-[16px] font-semibold text-slate-900">Website Visitor Tracking</h2>
        <p className="text-[13px] text-slate-500 max-w-md mx-auto">
          Install the ZoomInfo tracking snippet to identify companies visiting your pricing and product pages.
        </p>
        <Button size="sm" onClick={() => onToast('Tracking script copied to clipboard')}>
          Copy Tracking Snippet
        </Button>
      </Card>
    );
  }

  if (view === 'crm-integrations') {
    const crms = [
      { name: 'Salesforce', desc: 'Sync leads, accounts, and contact activities bi-directionally.' },
      { name: 'HubSpot', desc: 'Push enriched companies and contacts into HubSpot workflows.' },
      { name: 'Pipedrive', desc: 'Export verified prospects directly into deal pipelines.' },
    ];

    return (
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="w-4.5 h-4.5 text-[#0B63F6]" />
          <h2 className="text-[15px] font-semibold text-slate-900">CRM Integrations</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {crms.map((crm) => {
            const connected = connectedCrms.includes(crm.name);
            return (
              <div key={crm.name} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-900 text-[14.5px]">{crm.name}</span>
                    {connected && (
                      <Badge variant="success" className="text-[11px]">
                        <Check className="w-3 h-3" /> Connected
                      </Badge>
                    )}
                  </div>
                  <p className="text-[12.5px] text-slate-500">{crm.desc}</p>
                </div>
                <Button
                  variant={connected ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => {
                    setConnectedCrms((prev) =>
                      prev.includes(crm.name) ? prev.filter((c) => c !== crm.name) : [...prev, crm.name]
                    );
                    onToast(connected ? `Disconnected ${crm.name}` : `Connected ${crm.name}`);
                  }}
                >
                  {connected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    );
  }

  return null;
}
