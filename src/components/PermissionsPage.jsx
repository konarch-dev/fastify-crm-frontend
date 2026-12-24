import { useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  Search,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function PermissionsPage({ onToast }) {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [newName, setNewName] = useState('');
  const [newGuard, setNewGuard] = useState('api');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchPermissions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/permissions');
      const list = res?.data?.data || res?.data || [];
      setPermissions(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/permissions');
        if (cancelled) return;
        const list = res?.data?.data || res?.data || [];
        setPermissions(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load permissions.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPermissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return permissions;
    return permissions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.guard_name || '').toLowerCase().includes(q) ||
        (p.groups || []).some((g) => g.name.toLowerCase().includes(q))
    );
  }, [permissions, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2) return;
    setCreating(true);
    try {
      const res = await api.post('/permissions', {
        name: trimmed,
        guard_name: newGuard.trim() || 'api',
      });
      const created = res?.data?.permission;
      setNewName('');
      onToast?.(`Permission "${trimmed}" added.`);
      if (created) {
        setPermissions((prev) => [...prev, { ...created, groups: [] }].sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        await fetchPermissions();
      }
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to add permission.');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (perm) => {
    const trimmed = editName.trim();
    if (trimmed.length < 2 || trimmed === perm.name) {
      setEditingId(null);
      return;
    }
    setSavingId(perm.id);
    try {
      await api.patch(`/permissions/${perm.id}`, { name: trimmed });
      setPermissions((prev) =>
        prev.map((p) => (p.id === perm.id ? { ...p, name: trimmed } : p))
      );
      setEditingId(null);
      onToast?.(`Permission updated to "${trimmed}".`);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to update permission.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (perm) => {
    setDeletingId(perm.id);
    try {
      await api.delete(`/permissions/${perm.id}`);
      setPermissions((prev) => prev.filter((p) => p.id !== perm.id));
      onToast?.(`Permission "${perm.name}" removed.`);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to remove permission.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-[#6D28D9]" />
            Permissions
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            View all permissions, add new ones, or edit and remove existing permissions.
          </p>
        </div>
        <Badge variant="purple" className="text-[12px] px-3 py-1 rounded-full">
          {permissions.length} Total Permissions
        </Badge>
      </div>

      {/* Add Permission Form */}
      <Card className="p-4 rounded-2xl border-slate-200/80 shadow-xs">
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New permission name (e.g. Can Export Leads)..."
            className="flex-1 min-w-[240px] h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
            required
            minLength={2}
          />
          <input
            type="text"
            value={newGuard}
            onChange={(e) => setNewGuard(e.target.value)}
            placeholder="Guard (api)"
            className="w-28 h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
          />
          <Button
            type="submit"
            disabled={creating}
            className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none h-9 px-4 gap-1.5"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Permission
          </Button>
        </form>
      </Card>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
          {error}
        </div>
      )}

      {/* Permissions Table */}
      <Card className="p-4 rounded-2xl border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search permissions..."
              className="w-full h-8.5 pl-8 pr-3 text-[12.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
            />
          </div>
          <span className="text-[12px] text-slate-500">
            Showing {filteredPermissions.length} of {permissions.length}
          </span>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center text-slate-400 gap-2 text-[13px]">
            <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
            Loading permissions...
          </div>
        ) : filteredPermissions.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-slate-500">
            No permissions found.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[12px] font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Permission Name</th>
                  <th className="px-4 py-2.5">Groups</th>
                  <th className="px-4 py-2.5">Guard</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filteredPermissions.map((perm) => {
                  const isEditing = editingId === perm.id;
                  return (
                    <tr key={perm.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="h-8 px-2.5 text-[12.5px] border border-[#6D28D9] rounded-md focus:outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              disabled={savingId === perm.id}
                              onClick={() => handleSaveEdit(perm)}
                              className="p-1.5 rounded-md bg-[#6D28D9] text-white hover:bg-[#5B21B6] cursor-pointer"
                            >
                              {savingId === perm.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          perm.name
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {perm.groups && perm.groups.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {perm.groups.map((g) => (
                              <span
                                key={g.id}
                                className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                              >
                                {g.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[12px] text-slate-400">General</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{perm.guard_name || 'api'}</td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(perm.id);
                              setEditName(perm.name);
                            }}
                            title="Edit permission"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === perm.id}
                            onClick={() => handleDelete(perm)}
                            title="Remove permission"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            {deletingId === perm.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
