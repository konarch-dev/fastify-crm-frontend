import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Users,
  KeyRound,
  Save,
  Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function RolesPage({ onToast }) {
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [roleSearch, setRoleSearch] = useState('');
  const [permSearch, setPermSearch] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [draftPermissionIds, setDraftPermissionIds] = useState([]);
  const [savingPerms, setSavingPerms] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = useCallback(async (preserveSelectedId = null) => {
    setLoading(true);
    setError('');
    try {
      const [rolesRes, permsRes] = await Promise.all([
        api.get('/roles'),
        api.get('/permissions'),
      ]);
      const rList = rolesRes?.data?.data || rolesRes?.data || [];
      const pList = permsRes?.data?.data || permsRes?.data || [];
      setRoles(Array.isArray(rList) ? rList : []);
      setAllPermissions(Array.isArray(pList) ? pList : []);

      if (Array.isArray(rList) && rList.length > 0) {
        const found =
          (preserveSelectedId ? rList.find((r) => r.id === preserveSelectedId) : null) ||
          rList[0];
        setSelectedRoleId(found.id);
        setDraftPermissionIds((found.permissions || []).map((p) => p.id));
        setEditNameValue(found.name);
      } else {
        setSelectedRoleId(null);
        setDraftPermissionIds([]);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load roles and permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [rolesRes, permsRes] = await Promise.all([
          api.get('/roles'),
          api.get('/permissions'),
        ]);
        if (cancelled) return;
        const rList = rolesRes?.data?.data || rolesRes?.data || [];
        const pList = permsRes?.data?.data || permsRes?.data || [];
        setRoles(Array.isArray(rList) ? rList : []);
        setAllPermissions(Array.isArray(pList) ? pList : []);
        if (Array.isArray(rList) && rList.length > 0) {
          setSelectedRoleId(rList[0].id);
          setDraftPermissionIds((rList[0].permissions || []).map((p) => p.id));
          setEditNameValue(rList[0].name);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load roles and permissions.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  const handleSelectRole = (role) => {
    setSelectedRoleId(role.id);
    setDraftPermissionIds((role.permissions || []).map((p) => p.id));
    setEditNameValue(role.name);
    setEditingName(false);
  };

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((r) => r.name.toLowerCase().includes(q));
  }, [roles, roleSearch]);

  const filteredPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    if (!q) return allPermissions;
    return allPermissions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.groups || []).some((g) => g.name.toLowerCase().includes(q))
    );
  }, [allPermissions, permSearch]);

  const groupedPermissions = useMemo(() => {
    const map = new Map();
    filteredPermissions.forEach((p) => {
      const groupName = p.groups && p.groups.length > 0 ? p.groups[0].name : 'General';
      if (!map.has(groupName)) map.set(groupName, []);
      map.get(groupName).push(p);
    });
    return Array.from(map.entries());
  }, [filteredPermissions]);

  const originalPermIds = useMemo(
    () => new Set((selectedRole?.permissions || []).map((p) => p.id)),
    [selectedRole]
  );

  const hasPermChanges = useMemo(() => {
    if (!selectedRole) return false;
    if (draftPermissionIds.length !== originalPermIds.size) return true;
    return draftPermissionIds.some((id) => !originalPermIds.has(id));
  }, [selectedRole, draftPermissionIds, originalPermIds]);

  const togglePermission = (permId) => {
    setDraftPermissionIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const handleAllocateAllFiltered = () => {
    const filteredIds = filteredPermissions.map((p) => p.id);
    setDraftPermissionIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  };

  const handleUnassignAllFiltered = () => {
    const filteredSet = new Set(filteredPermissions.map((p) => p.id));
    setDraftPermissionIds((prev) => prev.filter((id) => !filteredSet.has(id)));
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    const trimmed = newRoleName.trim();
    if (trimmed.length < 2) return;
    setCreating(true);
    try {
      const res = await api.post('/roles', { name: trimmed, guard_name: 'api' });
      const created = res?.data?.role;
      setNewRoleName('');
      setShowCreate(false);
      onToast?.(`Role "${trimmed}" created.`);
      await fetchData(created?.id ?? null);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to create role.');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveRoleName = async () => {
    if (!selectedRole) return;
    const trimmed = editNameValue.trim();
    if (trimmed.length < 2 || trimmed === selectedRole.name) {
      setEditingName(false);
      return;
    }
    setSavingName(true);
    try {
      await api.patch(`/roles/${selectedRole.id}`, { name: trimmed });
      setRoles((prev) =>
        prev.map((r) => (r.id === selectedRole.id ? { ...r, name: trimmed } : r))
      );
      setEditingName(false);
      onToast?.(`Role renamed to "${trimmed}".`);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to update role.');
    } finally {
      setSavingName(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSavingPerms(true);
    try {
      const res = await api.put(`/roles/${selectedRole.id}/permissions`, {
        permission_ids: draftPermissionIds,
      });
      const updatedRole = res?.data?.role;
      if (updatedRole) {
        setRoles((prev) =>
          prev.map((r) => (r.id === selectedRole.id ? { ...r, ...updatedRole } : r))
        );
      } else {
        await fetchData(selectedRole.id);
      }
      onToast?.(`Permissions updated for "${selectedRole.name}".`);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to update role permissions.');
    } finally {
      setSavingPerms(false);
    }
  };

  const handleDeleteRole = async (role) => {
    if (!role || role.name === 'Super Admin') return;
    setDeletingId(role.id);
    try {
      await api.delete(`/roles/${role.id}`);
      onToast?.(`Role "${role.name}" deleted.`);
      await fetchData(role.id === selectedRoleId ? null : selectedRoleId);
    } catch (err) {
      onToast?.(err?.response?.data?.message || 'Failed to delete role.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#6D28D9]" />
            Roles &amp; Permission Allocation
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Select a role to edit its name or allocate and unassign permissions.
          </p>
        </div>
        <Button
          size="pill"
          onClick={() => setShowCreate((v) => !v)}
          className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none gap-1.5"
        >
          <Plus className="w-4 h-4" />
          New Role
        </Button>
      </div>

      {showCreate && (
        <Card className="p-4 rounded-2xl border-purple-200 bg-purple-50/30">
          <form onSubmit={handleCreateRole} className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="Enter new role name (e.g. Sales Manager)..."
              className="flex-1 min-w-[220px] h-9 px-3 text-[13px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
              required
              minLength={2}
            />
            <Button
              type="submit"
              disabled={creating}
              className="bg-[#6D28D9] hover:bg-[#5B21B6] text-white h-9 px-4"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Role'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreate(false)}
              className="h-9"
            >
              Cancel
            </Button>
          </form>
        </Card>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Roles List */}
        <Card className="lg:col-span-4 p-4 rounded-2xl border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-bold text-slate-900">
              Roles ({filteredRoles.length})
            </span>
          </div>

          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={roleSearch}
              onChange={(e) => setRoleSearch(e.target.value)}
              placeholder="Search roles..."
              className="w-full h-8.5 pl-8 pr-3 text-[12.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
            />
          </div>

          {loading ? (
            <div className="py-10 flex items-center justify-center text-slate-400 gap-2 text-[13px]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
              Loading roles...
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-slate-500">No roles found.</div>
          ) : (
            <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
              {filteredRoles.map((role) => {
                const isSelected = role.id === selectedRoleId;
                return (
                  <div
                    key={role.id}
                    onClick={() => handleSelectRole(role)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#EDE9FE]/70 border-[#6D28D9] text-[#4C1D95]'
                        : 'bg-white border-slate-200/80 hover:border-purple-300 hover:bg-slate-50/70 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{role.name}</div>
                      <div className="flex items-center gap-3 mt-1 text-[11.5px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <KeyRound className="w-3 h-3" />
                          {(role.permissions || []).length} perms
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {role.users_count ?? 0} users
                        </span>
                      </div>
                    </div>
                    {role.name !== 'Super Admin' && (
                      <button
                        type="button"
                        disabled={deletingId === role.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(role);
                        }}
                        title="Delete role"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
                      >
                        {deletingId === role.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Selected Role Editor & Permission Allocation */}
        <Card className="lg:col-span-8 p-5 rounded-2xl border-slate-200/80 shadow-xs">
          {!selectedRole ? (
            <div className="py-16 text-center text-slate-400 text-[13.5px]">
              Select a role from the left to view and manage its permissions.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Role Header + Edit Name */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editNameValue}
                        onChange={(e) => setEditNameValue(e.target.value)}
                        className="h-9 px-3 text-[14px] font-semibold border border-[#6D28D9] rounded-lg focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        disabled={savingName}
                        onClick={handleSaveRoleName}
                        className="p-2 rounded-lg bg-[#6D28D9] text-white hover:bg-[#5B21B6] cursor-pointer"
                        title="Save name"
                      >
                        {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingName(false);
                          setEditNameValue(selectedRole.name);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-[18px] font-bold text-slate-900 truncate">
                        {selectedRole.name}
                      </h2>
                      <Badge variant="purple" className="text-[11px]">
                        {draftPermissionIds.length} / {allPermissions.length} assigned
                      </Badge>
                      {selectedRole.name !== 'Super Admin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditNameValue(selectedRole.name);
                            setEditingName(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#6D28D9] hover:bg-purple-50 cursor-pointer"
                          title="Edit role name"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                <Button
                  onClick={handleSavePermissions}
                  disabled={!hasPermChanges || savingPerms}
                  className="bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] hover:opacity-95 text-white border-none h-9 px-4 gap-1.5 disabled:opacity-45"
                >
                  {savingPerms ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Permissions
                </Button>
              </div>

              {/* Permission Search + Bulk Allocate / Unassign */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    placeholder="Filter permissions by name or group..."
                    className="w-full h-8.5 pl-8 pr-3 text-[12.5px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAllocateAllFiltered}
                    className="h-8 text-[12px] border-purple-200 text-[#5B21B6] hover:bg-purple-50"
                  >
                    Allocate All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleUnassignAllFiltered}
                    className="h-8 text-[12px] text-slate-600 hover:bg-slate-50"
                  >
                    Unassign All
                  </Button>
                </div>
              </div>

              {/* Grouped Permissions Grid */}
              <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {groupedPermissions.length === 0 ? (
                  <div className="py-8 text-center text-[13px] text-slate-500">
                    No permissions match your search.
                  </div>
                ) : (
                  groupedPermissions.map(([groupName, perms]) => (
                    <div key={groupName} className="space-y-2">
                      <div className="text-[12px] font-bold uppercase tracking-wider text-slate-500">
                        {groupName} ({perms.filter((p) => draftPermissionIds.includes(p.id)).length}/{perms.length})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {perms.map((perm) => {
                          const assigned = draftPermissionIds.includes(perm.id);
                          return (
                            <label
                              key={perm.id}
                              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[12.5px] cursor-pointer transition ${
                                assigned
                                  ? 'bg-purple-50/70 border-purple-300 text-[#4C1D95] font-medium'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={assigned}
                                  onChange={() => togglePermission(perm.id)}
                                  className="checkbox checkbox-xs checkbox-primary rounded shrink-0"
                                />
                                <span className="truncate">{perm.name}</span>
                              </span>
                              <span
                                className={`text-[10.5px] px-1.5 py-0.5 rounded-full shrink-0 ${
                                  assigned
                                    ? 'bg-[#6D28D9] text-white'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {assigned ? 'Assigned' : 'Unassigned'}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
