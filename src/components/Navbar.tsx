import React from 'react';
import { 
  UserRole, 
  UserSession, 
  OTAConnection, 
  WebhookLogEvent 
} from '../types';
import { 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  Users, 
  Sparkles, 
  Bell, 
  Zap, 
  RefreshCw, 
  AlertTriangle,
  Layers,
  ChevronDown
} from 'lucide-react';

interface NavbarProps {
  currentUser: UserSession;
  allUsers: UserSession[];
  onSwitchUser: (user: UserSession) => void;
  otaConnections: OTAConnection[];
  onTriggerSync: () => void;
  onSimulateWebhook: () => void;
  onSimulateConflict: () => void;
  webhookLogs: WebhookLogEvent[];
  activeTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers,
  onSwitchUser,
  otaConnections,
  onTriggerSync,
  onSimulateWebhook,
  onSimulateConflict,
  webhookLogs,
}) => {
  const [showRoleMenu, setShowRoleMenu] = React.useState(false);
  const [showNotifications, setShowNotifications] = React.useState(false);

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

  const currentBadge = getRoleBadge(currentUser.role);
  const connectedCount = otaConnections.filter(c => c.status === 'connected').length;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* SuperAdmin Impersonation Banner if active */}
      {currentUser.role === 'platform_admin' && (
        <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-amber-600 text-white text-xs px-4 py-1.5 flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 animate-pulse" />
            <span>
              <strong>Mode Support & Console SuperAdmin L3 HostFlow</strong> — Audit trails actifs, accès direct aux Webhooks, Queues BullMQ et certifications OTA.
            </span>
          </div>
          <span className="bg-white/20 px-2 py-0.5 rounded text-[11px] font-mono">Tenant ID: {currentUser.organizationId}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Org Name */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-indigo-200">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-slate-900 tracking-tight">HostFlow</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    PMS & Channel Engine
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium truncate max-w-[200px] sm:max-w-xs">
                  {currentUser.organizationName}
                </p>
              </div>
            </div>

            {/* Live OTA Status Indicator */}
            <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-slate-200 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 -ml-3.5"></span>
                <span>{connectedCount}/{otaConnections.length} OTA Connectées</span>
              </span>
              <div className="flex items-center -space-x-1.5">
                <span title="Airbnb Connecté" className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">Ab</span>
                <span title="Booking.com Connecté" className="w-6 h-6 rounded-full bg-blue-900 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">Bk</span>
                <span title="Vrbo Connecté" className="w-6 h-6 rounded-full bg-cyan-700 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">Vr</span>
                <span title="Expedia Connecté" className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">Ex</span>
                <span title="Agoda Sandbox" className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">Ag</span>
              </div>
            </div>
          </div>

          {/* Quick Simulation & Simulator Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Action simulation buttons */}
            <div className="hidden md:flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={onTriggerSync}
                id="btn-quick-sync"
                title="Déclencher un push immédiat des tarifs & disponibilités vers Airbnb, Booking, Vrbo"
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-indigo-600 hover:bg-white rounded transition shadow-2xs"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                <span>Sync 2-Way</span>
              </button>

              <button
                onClick={onSimulateWebhook}
                id="btn-quick-webhook"
                title="Simuler l'arrivée d'une nouvelle réservation via Webhook avec vérification d'idempotence"
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-emerald-600 hover:bg-white rounded transition shadow-2xs"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>Simuler Webhook</span>
              </button>

              <button
                onClick={onSimulateConflict}
                id="btn-quick-conflict"
                title="Tester la prévention d'un double booking instantané entre Airbnb et Booking.com"
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded transition shadow-2xs"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>Test Anti-Double Booking</span>
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="btn-notifications-bell"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-3 z-50">
                  <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">Notifications & Événements OTA</span>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">Temps réel</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {webhookLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="p-3 hover:bg-slate-50 transition text-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-1">
                          <span className="font-bold uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {log.ota}
                          </span>
                          <span>{log.receivedAt.substring(11, 19)}</span>
                        </div>
                        <p className="font-medium text-slate-800">{log.eventType}</p>
                        <p className="text-slate-500 truncate text-[11px]">Idempotency: {log.idempotencyKey}</p>
                        <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
                          log.status === 'processed' ? 'bg-emerald-50 text-emerald-700' :
                          log.status === 'deduplicated' ? 'bg-blue-50 text-blue-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {log.status === 'processed' ? '✓ Traité en ' + log.processingTimeMs + 'ms' :
                           log.status === 'deduplicated' ? '✓ Dédupliqué (Idempotence)' : '⚠ ' + log.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Role & User Switcher */}
            <div className="relative">
              <button
                id="btn-role-switcher-dropdown"
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition bg-white"
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/20"
                />
                <div className="hidden sm:flex flex-col text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[120px]">{currentUser.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${currentBadge.bg}`}>
                    {currentBadge.label}
                  </span>
                </div>
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Changer de rôle (RBAC Testing) :</p>
                    <p className="text-[11px] text-slate-400">Passez d'un profil à un autre pour tester les vues et permissions.</p>
                  </div>
                  <div className="py-1">
                    {allUsers.map((user) => {
                      const badge = getRoleBadge(user.role);
                      const isSelected = user.id === currentUser.id;
                      return (
                        <button
                          key={user.id}
                          onClick={() => {
                            onSwitchUser(user);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-slate-50 transition ${
                            isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-600' : ''
                          }`}
                        >
                          <img
                            src={user.avatarUrl}
                            alt={user.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                              {isSelected && <span className="text-[10px] text-indigo-600 font-bold">Actif</span>}
                            </div>
                            <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border mt-0.5 ${badge.bg}`}>
                              {badge.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
