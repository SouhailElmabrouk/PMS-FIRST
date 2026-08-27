import React, { useState } from 'react';
import { 
  SystemAuditLog, 
  WebhookLogEvent, 
  SyncJob, 
  UserSession, 
  SupportTier 
} from '../types';
import { 
  ShieldCheck, 
  Activity, 
  RotateCcw, 
  Search, 
  Filter, 
  Terminal, 
  Server, 
  Cpu, 
  Database, 
  Eye, 
  Lock,
  Layers,
  AlertOctagon,
  Sparkles,
  Users
} from 'lucide-react';

interface AdminSupportViewProps {
  auditLogs: SystemAuditLog[];
  webhookLogs: WebhookLogEvent[];
  syncJobs: SyncJob[];
  currentUser: UserSession;
  onReplayWebhook: (webhookId: string) => void;
}

export const AdminSupportView: React.FC<AdminSupportViewProps> = ({
  auditLogs,
  webhookLogs,
  syncJobs,
  currentUser,
  onReplayWebhook,
}) => {
  const [selectedTier, setSelectedTier] = useState<SupportTier>('L3_CORE_ENGINEER');
  const [auditSearch, setAuditSearch] = useState('');
  const [replayingId, setReplayingId] = useState<string | null>(null);

  const filteredAudits = auditLogs.filter(log => {
    if (!auditSearch) return true;
    const q = auditSearch.toLowerCase();
    return (
      log.actorName.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q)
    );
  });

  const handleReplay = (id: string) => {
    setReplayingId(id);
    setTimeout(() => {
      onReplayWebhook(id);
      setReplayingId(null);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Top Admin Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-rose-500 animate-pulse" />
              <h2 className="text-base font-bold">Console SuperAdmin & Diagnostic Support HostFlow</h2>
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                Niveau Support : {selectedTier}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Supervision des flux multi-tenants, diagnostic des incidents OTA, rejeu d'événements et audit trails de conformité.
            </p>
          </div>

          {/* Tier Selector */}
          <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700 text-xs">
            <span className="text-[11px] text-slate-400 font-semibold pl-2">Rôle Support :</span>
            {(['L1_SUPPORT', 'L2_TECHNICAL', 'L3_CORE_ENGINEER'] as SupportTier[]).map((tier) => (
              <button
                key={tier}
                onClick={() => setSelectedTier(tier)}
                className={`px-2.5 py-1 rounded-lg font-bold transition text-[11px] ${
                  selectedTier === tier
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tier === 'L1_SUPPORT' ? 'L1 Client' : tier === 'L2_TECHNICAL' ? 'L2 Tech' : 'L3 Ingénieur'}
              </button>
            ))}
          </div>
        </div>

        {/* Live Cluster Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px]">Latence Moyenne Webhooks</span>
            <span className="font-mono text-base font-bold text-emerald-400">42 ms</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px]">Queue Depth (BullMQ)</span>
            <span className="font-mono text-base font-bold text-indigo-400">0 en attente</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px]">Taux Succès Sync 2-Way</span>
            <span className="font-mono text-base font-bold text-emerald-400">99.82%</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px]">Pool Connexions PostgreSQL</span>
            <span className="font-mono text-base font-bold text-indigo-300">12 / 100</span>
          </div>
        </div>
      </div>

      {/* Replay Webhooks & Failed Events Console (For L2 and L3) */}
      {(selectedTier === 'L2_TECHNICAL' || selectedTier === 'L3_CORE_ENGINEER') && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                Console de Rejeu des Webhooks OTA (Dead-Letter Queue Replay)
              </h3>
              <p className="text-xs text-slate-500">
                Permet aux ingénieurs support de rejouer un événement webhook manqué sans modifier les horodatages originaux.
              </p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-lg font-mono">
              Idempotency Safe
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="p-3">Event ID</th>
                  <th className="p-3">Canal</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Clé d'Idempotence</th>
                  <th className="p-3">Statut Actuel</th>
                  <th className="p-3 text-right">Action Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {webhookLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-semibold text-slate-800">{log.externalEventId}</td>
                    <td className="p-3 uppercase font-bold">{log.ota}</td>
                    <td className="p-3 font-sans text-slate-700">{log.eventType}</td>
                    <td className="p-3 text-slate-500 truncate max-w-[180px]">{log.idempotencyKey}</td>
                    <td className="p-3 font-sans">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-sans">
                      <button
                        onClick={() => handleReplay(log.id)}
                        disabled={replayingId === log.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-md font-semibold transition border border-slate-200"
                      >
                        <RotateCcw className={`w-3 h-3 ${replayingId === log.id ? 'animate-spin' : ''}`} />
                        <span>Rejouer Webhook</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* System Audit Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50">
          <div>
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
              Piste d'Audit Immuable du Système (Audit Logs RBAC)
            </h3>
            <p className="text-xs text-slate-500">
              Traçabilité exhaustive de toutes les actions effectuées par les administrateurs, propriétaires et workers OTA.
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filtrer par acteur, action..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white w-60"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="p-3">Horodatage (UTC)</th>
                <th className="p-3">Acteur / Rôle</th>
                <th className="p-3">Action Système</th>
                <th className="p-3">Entité & ID</th>
                <th className="p-3">Détails de l'Opération</th>
                <th className="p-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAudits.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{log.actorName}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">{log.actorRole}</div>
                  </td>
                  <td className="p-3 font-mono text-indigo-700 font-bold text-[11px]">
                    {log.action}
                  </td>
                  <td className="p-3 font-mono text-slate-600 text-[11px]">
                    {log.entityType} • {log.entityId}
                  </td>
                  <td className="p-3 text-slate-700 max-w-xs leading-relaxed">
                    {log.details}
                  </td>
                  <td className="p-3 font-mono text-[10px] text-slate-400">
                    {log.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
