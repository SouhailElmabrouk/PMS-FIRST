import React, { useState } from 'react';
import { UserSession, UserRole, Property } from '../types';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Mail, 
  Check, 
  Building2, 
  Trash2, 
  Shield, 
  Sparkles,
  Home,
  UserCheck,
  ClipboardList
} from 'lucide-react';

interface TeamViewProps {
  users: UserSession[];
  properties: Property[];
  currentUser: UserSession;
  onAddUser: (user: UserSession) => void;
  onDeleteUser: (userId: string) => void;
}

export const TeamView: React.FC<TeamViewProps> = ({
  users,
  properties,
  currentUser,
  onAddUser,
  onDeleteUser,
}) => {
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  const [newUser, setNewUser] = useState<{
    name: string;
    email: string;
    role: UserRole;
    assignedPropertyIds: string[];
  }>({
    name: '',
    email: '',
    role: 'property_owner',
    assignedPropertyIds: [],
  });

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'agency_admin':
        return { label: 'Conciergerie (Admin PMS)', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'property_owner':
        return { label: 'Hôte / Propriétaire', bg: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'co_host':
        return { label: 'Co-hôte Délégué', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'field_agent':
        return { label: 'Agent Terrain / Ménage', bg: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'platform_admin':
        return { label: 'SuperAdmin Support L3', bg: 'bg-rose-100 text-rose-800 border-rose-300' };
    }
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUser.name && newUser.email) {
      const created: UserSession = {
        id: `user_${Date.now()}`,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
        organizationId: currentUser.organizationId,
        organizationName: currentUser.organizationName,
        assignedPropertyIds: newUser.assignedPropertyIds,
      };
      onAddUser(created);
      setShowInviteModal(false);
      setNewUser({
        name: '',
        email: '',
        role: 'property_owner',
        assignedPropertyIds: [],
      });
    }
  };

  const togglePropertyAssign = (propId: string) => {
    setNewUser(prev => ({
      ...prev,
      assignedPropertyIds: prev.assignedPropertyIds.includes(propId)
        ? prev.assignedPropertyIds.filter(id => id !== propId)
        : [...prev.assignedPropertyIds, propId]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Équipe, Utilisateurs & Rôles (RBAC)</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {users.length} membres
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Gérez les accès sécurisés pour vos propriétaires de biens, co-hôtes, agents de ménage et administrateurs.
          </p>
        </div>

        {currentUser.role === 'agency_admin' && (
          <button
            onClick={() => setShowInviteModal(true)}
            id="btn-invite-user"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Inviter un utilisateur</span>
          </button>
        )}
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {users.map((user) => {
          const badge = getRoleBadge(user.role);
          const assignedProps = properties.filter(p => user.assignedPropertyIds?.includes(p.id));

          return (
            <div
              key={user.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/20"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{user.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{user.email}</span>
                      </p>
                    </div>
                  </div>

                  {user.id !== currentUser.id && currentUser.role === 'agency_admin' && (
                    <button
                      onClick={() => onDeleteUser(user.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition"
                      title="Supprimer l'accès"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="mt-3">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Assigned Properties */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Logements assignés :
                  </span>
                  {user.role === 'agency_admin' || user.role === 'platform_admin' ? (
                    <span className="text-xs font-semibold text-slate-700">
                      Accès global à tous les {properties.length} logements
                    </span>
                  ) : assignedProps.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {assignedProps.map(p => (
                        <span key={p.id} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                          {p.name.substring(0, 24)}...
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Aucun logement assigné</span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Statut du compte :</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Actif
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Invite User */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">Inviter un Nouvel Utilisateur</h3>
            <p className="text-xs text-slate-500 mb-4">
              Attribuez un rôle RBAC et configurez les autorisations d'accès aux logements.
            </p>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom Complet</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Ex: Hélène de Rohan"
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Professionnel</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="helene@example.com"
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rôle & Permissions</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  <option value="property_owner">Hôte / Propriétaire (Accès aux revenus et calendrier de ses biens)</option>
                  <option value="co_host">Co-hôte Délégué (Gestion séjours & messagerie)</option>
                  <option value="field_agent">Agent Terrain / Ménage (Checklists & interventions)</option>
                  <option value="agency_admin">Administrateur Conciergerie (Accès complet)</option>
                </select>
              </div>

              {newUser.role !== 'agency_admin' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Assigner des logements :
                  </label>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 border border-slate-200 p-2 rounded-xl bg-slate-50">
                    {properties.map((p) => {
                      const isChecked = newUser.assignedPropertyIds.includes(p.id);
                      return (
                        <label
                          key={p.id}
                          className="flex items-center gap-2 text-xs p-1.5 rounded hover:bg-white cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePropertyAssign(p.id)}
                            className="rounded text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-slate-800 font-medium truncate">{p.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
                >
                  Créer l'Accès
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
