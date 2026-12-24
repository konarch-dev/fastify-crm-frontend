import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  XCircle,
  Save,
  Loader2,
  Mail,
  Clock,
  Power,
} from 'lucide-react';
import { api } from '../lib/api';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

const STATUS_STYLE = {
  online: { dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', label: 'Online' },
  idle: { dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', label: 'Idle' },
  offline: { dot: 'bg-slate-400', text: 'text-slate-600', bg: 'bg-slate-100 border-slate-200', label: 'Offline' },
};

export function UsersPage({ onToast }) {
  const [users, setUsers] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | online | offline | active | inactive
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [draftRoleIds, setDraftRoleIds] = useState([]);
  const [draftDirectPermIds, setDraftDirectPermIds] = useState([]);
  const [effectivePermNames, setEffectivePermNames] = useState([]);
  const [permSearch, setPermSearch] = useState('');
  const [savingAccess, setSavingAccess] = useState(false);
  const [togglingActive, setTogglingActive] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    is_active: true,
    role_ids: [],
  });
  const [creating, setCreating] = useState(false);

  const loadUserDetail = useCallback(async (userId, fallbackUser = null, permsOverride = null, rolesOverride = null) => {
    setDetailLoading(true);
    try {
      const [detailRes, rbacRes] = await Promise.all([
        api.get(`/users/${userId}`).catch(() => null),
        api.get(`/permissions/user/${userId}`).catch(() => null),
      ]);
      const u = detailRes?.data?.user || fallbackUser;
      setSelectedUserDetail(u);

      const rolesSource = rolesOverride || allRoles;
      const roleByName = new Map(
        rolesSource.map((r) => [String(r.name || '').toLowerCase(), r.id])
      );
      const rbacData = rbacRes?.data || {};
      const rawRoles =
        (Array.isArray(fallbackUser?.roles) && fallbackUser.roles.length > 0 ? fallbackUser.roles : null) ||
        rbacData.roles ||
        u?.roles ||
        [];
      const roleIds = rawRoles
        .map((r) => {
          if (typeof r === 'object' && r !== null) return r.id ?? roleByName.get(String(r.name || '').toLowerCase()) ?? null;
          if (typeof r === 'string') return roleByName.get(r.toLowerCase()) ?? null;
          return null;
        })
        .filter((id) => id !== null);
      setDraftRoleIds([...new Set(roleIds)]);

      const permsSource = permsOverride || allPermissions;
      const permByName = new Map(
        permsSource.map((p) => [String(p.name || '').toLowerCase(), p.id])
      );
      const directList =
        rbacData.directPermissions ||
        rbacData.direct_permissions ||
        u?.directPermissions ||
        u?.direct_permissions ||
        [];
      const directIds = directList
        .map((p) => {
          if (typeof p === 'object' && p !== null) return p.id;
          if (typeof p === 'string') return permByName.get(p.toLowerCase()) ?? null;
          return null;
        })
        .filter((id) => id !== null);
      setDraftDirectPermIds([...new Set(directIds)]);

      const effList = rbacData.permissions || u?.permissions || [];
      setEffectivePermNames(
        effList.map((p) => (typeof p === 'string' ? p : p?.name)).filter(Boolean)
      );
    } finally {
      setDetailLoading(false);
    }
  }, [allPermissions, allRoles]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [usersRes, rolesRes, permsRes] = await Promise.all([
          api.get('/users/', { params: { limit: 200 } }),
          api.get('/roles').catch(() => null),
          api.get('/permissions').catch(() => null),
        ]);
        if (cancelled) return;
        const uList = usersRes?.data?.data || usersRes?.data?.users || usersRes?.data || [];
        const rList = rolesRes?.data?.data || rolesRes?.data || [];
        const pList = permsRes?.data?.data || permsRes?.data || [];
        setUsers(Array.isArray(uList) ? uList : []);
        setAllRoles(Array.isArray(rList) ? rList : []);
        setAllPermissions(Array.isArray(pList) ? pList : []);
        if (Array.isArray(uList) && uList.length > 0) {
          setSelectedUserId(uList[0].id);
          const [detailRes, rbacRes] = await Promise.all([
            api.get(`/users/${uList[0].id}`).catch(() => null),
            api.get(`/permissions/user/${uList[0].id}`).catch(() => null),
          ]);
          if (cancelled) return;
          const u = detailRes?.data?.user || uList[0];
          setSelectedUserDetail(u);
          const rolesSource = Array.isArray(rList) ? rList : [];
          const roleByName = new Map(
            rolesSource.map((r) => [String(r.name || '').toLowerCase(), r.id])
          );
          const rbacData = rbacRes?.data || {};
          const rawRoles =
            (Array.isArray(uList[0]?.roles) && uList[0].roles.length > 0 ? uList[0].roles : null) ||
            rbacData.roles ||
            u?.roles ||
            [];
          setDraftRoleIds([
            ...new Set(
              rawRoles
                .map((r) =>
                  typeof r === 'object' && r !== null
                    ? r.id ?? roleByName.get(String(r.name || '').toLowerCase()) ?? null
                    : typeof r === 'string'
                    ? roleByName.get(r.toLowerCase()) ?? null
                    : null
                )
                .filter((id) => id !== null)
            ),
          ]);
          const permsSource = Array.isArray(pList) ? pList : [];
          const permByName = new Map(
            permsSource.map((p) => [String(p.name || '').toLowerCase(), p.id])
          );
          const directList =
            rbacData.directPermissions ||
            rbacData.direct_permissions ||
            u?.directPermissions ||
            u?.direct_permissions ||
            [];
          setDraftDirectPermIds([
            ...new Set(
              directList
                .map((p) =>
                  typeof p === 'object' && p !== null
                    ? p.id
                    : typeof p === 'string'
                    ? permByName.get(p.toLowerCase()) ?? null
                    : null
                )
                .filter((id) => id !== null)
            ),
          ]);
          const effList = rbacData.permissions || u?.permissions || [];
          setEffectivePermNames(
            effList.map((p) => (typeof p === 'string' ? p : p?.name)).filter(Boolean)
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load users.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUsers = async (preserveId = selectedUserId) => {
    const res = await api.get('/users/', { params: { limit: 200 } });
    const uList = res?.data?.data || res?.data?.users || res?.data || [];
    setUsers(Array.isArray(uList) ? uList : []);
    if (preserveId) {
      const found = uList.find((u) => u.id === preserveId);
      if (found) {
        setSelectedUserId(found.id);
        await loadUserDetail(found.id, found);
      }
    }
  };

  const handleSelectUser = (u) => {
    setSelectedUserId(u.id);
    loadUserDetail(u.id, u);
  };

  const onlineCount = useMemo(
    () => users.filter((u) => u.online_status === 'online' || u.online_status === 'idle').length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesText =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.roles || []).some((r) => r.name.toLowerCase().includes(q));
      if (!matchesText) return false;
      if (statusFilter === 'online') return u.online_status === 'online' || u.online_status === 'idle';
      if (statusFilter === 'offline') return !u.online_status || u.online_status === 'offline';
      if (statusFilter === 'active') return u.is_active !== false;
      if (statusFilter === 'inactive') return u.is_active === false;
      return true;
    });
  }, [users, search, statusFilter]);

  const filteredPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    if (!q) return allPermissions;
    return allPermissions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.groups || []).some((g) => g.name.toLowerCase().includes(q))
    );
  }, [allPermissions, permSearch]);

  const activeUser =
    selectedUserDetail || users.find((u) => u.id === selectedUserId) || null;

  const rolePermNamesSet = useMemo(() => {
    const set = new Set();
    allRoles
      .filter((r) => draftRoleIds.includes(r.id))
      .forEach((r) => {
        (r.permissions || []).forEach((p) => {
          if (p?.name) set.add(p.name);
        });
      });
    return set;
  }, [allRoles, draftRoleIds]);

  const extraDirectPerms = useMemo(
    () => allPermissions.filter((p) => draftDirectPermIds.includes(p.id)),
    [allPermissions, draftDirectPermIds]
  );

  const handleToggleActive = async () => {
    if (!activeUser) return;
    setTogglingActive(true);
    try {
      const res = await api.patch(`/users/${activeUser.id}/toggle-active`);
      const nextActive = res?.data?.is_active ?? !activeUser.is_active;
      setUsers((prev) =>
        prev.map((u) => (u.id === activeUser.id ? { ...u, is_active: nextActive } : u))
      );
      setSelectedUserDetail((prev) => (prev ? { ...prev, is_active: nextActive } : prev));
      onToast?.(`User "${activeUser.name}" marked ${nextActive ? 'Active' : 'Inactive'}.`);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to update user status.');
    } finally {
      setTogglingActive(false);
    }
  };

  const handleSaveRolesAndPermissions = async () => {
    if (!activeUser) return;
    setSavingAccess(true);
    try {
      await Promise.all([
        api.post('/roles/assign-user', {
          user_id: activeUser.id,
          role_ids: draftRoleIds,
        }),
        api.put(`/permissions/user/${activeUser.id}`, {
          permission_ids: draftDirectPermIds,
        }),
      ]);
      onToast?.(`Roles & permissions updated for "${activeUser.name}".`);
      await refreshUsers(activeUser.id);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to update user roles/permissions.');
    } finally {
      setSavingAccess(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/users/', {
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        password: newUser.password,
        is_active: newUser.is_active,
        ...(newUser.role_ids.length > 0 ? { role_ids: newUser.role_ids } : {}),
      });
      const created = res?.data?.user;
      setNewUser({ name: '', email: '', password: '', is_active: true, role_ids: [] });
      setShowCreate(false);
      onToast?.(`User "${created?.name || newUser.name}" created.`);
      await refreshUsers(created?.id ?? null);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to create user.');
    } finally {
      setCreating(false);
    }
  };

  const toggleRoleId = (id) => {
    setDraftRoleIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const toggleDirectPermId = (id) => {
    setDraftDirectPermIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#6D28D9]" />
            Users &amp; Access Control
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            View online/offline status, manage active state, and edit user roles &amp; permissions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Badge variant="purple" className="px-3 py-1 rounded-full text-[12px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 inline-block" />
            {onlineCount} Online / {users.length} Total
          </Badge>
          <Button
            size="pill"
            onClick={() => setShowCreate((v) => !v)}
            className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none gap-1.5"
          >
            <Plus className="w-4 h-4" />
            New User
          </Button>
        </div>
      </div>

      {/* Create User Form */}
      {showCreate && (
        <Card className="p-4 rounded-2xl border-purple-200 bg-purple-50/30">
          <form onSubmit={handleCreateUser} className="space-y-3">
            <div className="text-[13.5px] font-bold text-slate-900">Create New User</div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={newUser.name}
                onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                placeholder="Full Name"
                className="h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                required
                minLength={2}
              />
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email Address"
                className="h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                required
              />
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                placeholder="Password (min 8 chars)"
                className="h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                required
                minLength={8}
              />
              <label className="flex items-center gap-2 px-3 h-9 bg-white border border-slate-300 rounded-lg text-[13px] text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newUser.is_active}
                  onChange={(e) => setNewUser((p) => ({ ...p, is_active: e.target.checked }))}
                  className="checkbox checkbox-xs checkbox-primary rounded"
                />
                <span>Active on creation</span>
              </label>
            </div>
            {allRoles.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] font-semibold text-slate-600 mr-1">Assign Roles:</span>
                {allRoles.map((r) => {
                  const selected = newUser.role_ids.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        setNewUser((p) => ({
                          ...p,
                          role_ids: selected
                            ? p.role_ids.filter((id) => id !== r.id)
                            : [...p.role_ids, r.id],
                        }))
                      }
                      className={`text-[11.5px] px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        selected
                          ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
                      }`}
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                disabled={creating}
                className="bg-[#6D28D9] hover:bg-[#5B21B6] text-white h-9 px-4"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create User'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)} className="h-9">
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Users List */}
        <Card className="lg:col-span-5 p-4 rounded-2xl border-slate-200/80 shadow-xs">
          <div className="relative mb-2.5">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user by name, email, or role..."
              className="w-full h-8.5 pl-8 pr-3 text-[12.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
            />
          </div>

          <div className="flex flex-wrap gap-1 mb-3">
            {[
              ['all', 'All'],
              ['online', 'Online'],
              ['offline', 'Offline'],
              ['active', 'Active'],
              ['inactive', 'Inactive'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition cursor-pointer ${
                  statusFilter === key
                    ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-purple-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 flex items-center justify-center text-slate-400 gap-2 text-[13px]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-slate-500">No users found.</div>
          ) : (
            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
              {filteredUsers.map((u) => {
                const isSelected = u.id === selectedUserId;
                const st = STATUS_STYLE[u.online_status] || STATUS_STYLE.offline;
                const initials = (u.name || u.email || 'U')
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase();
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUser(u)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#EDE9FE]/70 border-[#6D28D9]'
                        : 'bg-white border-slate-200/80 hover:border-purple-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                        {initials}
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${st.dot} ring-2 ring-white absolute -bottom-0.5 -right-0.5`}
                          title={st.label}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                          {u.name}
                        </div>
                        <div className="text-[11.5px] text-slate-500 truncate">{u.email}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(u.roles || []).map((r) => (
                            <span
                              key={r.id}
                              className="text-[10.5px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                            >
                              {r.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-[10.5px] px-2 py-0.5 rounded-full border font-medium ${st.bg} ${st.text}`}>
                        {st.label}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                          u.is_active === false
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {u.is_active === false ? 'Inactive' : 'Active'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Selected User Details + Roles & Permissions Editor */}
        <Card className="lg:col-span-7 p-5 rounded-2xl border-slate-200/80 shadow-xs">
          {!activeUser ? (
            <div className="py-16 text-center text-slate-400 text-[13.5px]">
              Select a user from the list to view details and manage roles &amp; permissions.
            </div>
          ) : detailLoading ? (
            <div className="py-16 flex items-center justify-center text-slate-400 gap-2 text-[13px]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
              Loading user details...
            </div>
          ) : (
            <div className="space-y-5">
              {/* User Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[19px] font-bold text-slate-900">{activeUser.name}</h2>
                    {(() => {
                      const st = STATUS_STYLE[activeUser.online_status] || STATUS_STYLE.offline;
                      return (
                        <span className={`inline-flex items-center gap-1.5 text-[11.5px] px-2.5 py-0.5 rounded-full border font-medium ${st.bg} ${st.text}`}>
                          <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      );
                    })()}
                    <span
                      className={`inline-flex items-center gap-1 text-[11.5px] px-2.5 py-0.5 rounded-full font-medium ${
                        activeUser.is_active === false
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {activeUser.is_active === false ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {activeUser.is_active === false ? 'Inactive' : 'Active'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      {activeUser.email}
                    </span>
                    {activeUser.last_seen_at && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Last seen: {new Date(activeUser.last_seen_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={togglingActive}
                    onClick={handleToggleActive}
                    className={`h-9 px-3.5 gap-1.5 ${
                      activeUser.is_active === false
                        ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                        : 'border-rose-300 text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    {togglingActive ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Power className="w-4 h-4" />
                    )}
                    {activeUser.is_active === false ? 'Make Active' : 'Make Inactive'}
                  </Button>
                  <Button
                    type="button"
                    disabled={savingAccess}
                    onClick={handleSaveRolesAndPermissions}
                    className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none h-9 px-4 gap-1.5"
                  >
                    {savingAccess ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Access
                  </Button>
                </div>
              </div>

              {/* Assigned Roles & Permissions Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80">
                <div>
                  <div className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Permissions From Roles ({rolePermNamesSet.size})
                  </div>
                  {rolePermNamesSet.size === 0 ? (
                    <div className="text-[12px] text-slate-400">No role permissions assigned.</div>
                  ) : (
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {Array.from(rolePermNamesSet).map((name) => (
                        <span
                          key={name}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Extra (Direct) Permissions ({extraDirectPerms.length})
                  </div>
                  {extraDirectPerms.length === 0 ? (
                    <div className="text-[12px] text-slate-400">No extra direct permissions.</div>
                  ) : (
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {extraDirectPerms.map((p) => (
                        <span
                          key={p.id}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21B6] border border-purple-200 font-medium"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Roles Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#6D28D9]" />
                    Assigned Roles ({draftRoleIds.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allRoles.map((role) => {
                    const checked = draftRoleIds.includes(role.id);
                    return (
                      <label
                        key={role.id}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[12.5px] cursor-pointer transition ${
                          checked
                            ? 'bg-purple-50/70 border-purple-300 text-[#4C1D95] font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRoleId(role.id)}
                            className="checkbox checkbox-xs checkbox-primary rounded shrink-0"
                          />
                          <span className="truncate">{role.name}</span>
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {(role.permissions || []).length} perms
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Direct & Effective Permissions */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold text-slate-900 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-[#6D28D9]" />
                    Direct Permission Overrides ({draftDirectPermIds.length})
                  </h3>
                  <span className="text-[11.5px] text-slate-500">
                    {effectivePermNames.length} total effective permissions
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    placeholder="Filter permissions..."
                    className="w-full h-8.5 pl-8 pr-3 text-[12.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {filteredPermissions.map((perm) => {
                    const isDirect = draftDirectPermIds.includes(perm.id);
                    const isFromRole = rolePermNamesSet.has(perm.name) || effectivePermNames.includes(perm.name);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[12px] cursor-pointer transition ${
                          isDirect
                            ? 'bg-purple-50/70 border-purple-300 text-[#4C1D95] font-medium'
                            : isFromRole
                            ? 'bg-emerald-50/40 border-emerald-200 text-slate-700'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={isDirect}
                            onChange={() => toggleDirectPermId(perm.id)}
                            className="checkbox checkbox-xs checkbox-primary rounded shrink-0"
                          />
                          <span className="truncate">{perm.name}</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0 bg-slate-100 text-slate-600">
                          {isDirect ? 'Extra' : isFromRole ? 'Via Role' : 'None'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
