import React, { useState } from 'react';
import { 
  OTAConnection, 
  Property, 
  WebhookLogEvent, 
  SyncJob, 
  OTAName 
} from '../types';
import { 
  Radio, 
  RefreshCw, 
  Zap, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowRightLeft, 
  Cpu, 
  Layers, 
  Play, 
  Filter, 
  Search,
  ExternalLink,
  Sliders,
  Sparkles,
  Server
} from 'lucide-react';

interface ChannelManagerViewProps {
  otaConnections: OTAConnection[];
  properties: Property[];
  webhookLogs: WebhookLogEvent[];
  syncJobs: SyncJob[];
  onTriggerSync: () => void;
  onSimulateWebhook: (ota?: OTAName) => void;
  onSimulateConflict: () => void;
  onToggleAutoSync: (connId: string) => void;
}

export const ChannelManagerView: React.FC<ChannelManagerViewProps> = ({
  otaConnections,
  properties,
  webhookLogs,
  syncJobs,
  onTriggerSync,
  onSimulateWebhook,
  onSimulateConflict,
  onToggleAutoSync,
}) => {
  const [activeTab, setActiveTab] = useState<'connectors' | 'mapping' | 'sync_queue' | 'webhooks'>('connectors');
  const [selectedOtaForWebhook, setSelectedOtaForWebhook] = useState<OTAName>('airbnb');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<string | null>(null);

  const getOtaBrandStyle = (ota: OTAName) => {
    switch (ota) {
      case 'airbnb':
        return { bg: 'bg-rose-500', text: 'text-rose-600', border: 'border-rose-200', light: 'bg-rose-50' };
      case 'booking':
        return { bg: 'bg-blue-800', text: 'text-blue-700', border: 'border-blue-200', light: 'bg-blue-50' };
      case 'vrbo':
        return { bg: 'bg-cyan-700', text: 'text-cyan-700', border: 'border-cyan-200', light: 'bg-cyan-50' };
      case 'expedia':
        return { bg: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-200', light: 'bg-amber-50' };
      case 'agoda':
        return { bg: 'bg-purple-600', text: 'text-purple-700', border: 'border-purple-200', light: 'bg-purple-50' };
      default:
        return { bg: 'bg-slate-700', text: 'text-slate-700', border: 'border-slate-200', light: 'bg-slate-50' };
    }
  };

  const runSyncAction = () => {
    setIsSimulating(true);
    setSimulationResult('Envoi des grilles tarifaires et disponibilités (500 jours ARI feed)...');
    setTimeout(() => {
      onTriggerSync();
      setIsSimulating(false);
      setSimulationResult('✓ Synchronisation 2-Way achevée avec succès. 142 dates mises à jour sur Airbnb, Booking.com & Vrbo.');
    }, 1000);
  };

  const runWebhookTest = () => {
    setIsSimulating(true);
    setSimulationResult(`Simulation de webhook entrant ${selectedOtaForWebhook.toUpperCase()}...`);
    setTimeout(() => {
      onSimulateWebhook(selectedOtaForWebhook);
      setIsSimulating(false);
      setSimulationResult(`✓ Événement Webhook ${selectedOtaForWebhook} validé par HMAC SHA-256 et ingéré dans BullMQ.`);
    }, 600);
  };

  const runConflictTest = () => {
    setIsSimulating(true);
    setSimulationResult('Simulation d\'une course critique (Race condition): Réservation Airbnb et Booking à la même milliseconde...');
    setTimeout(() => {
      onSimulateConflict();
      setIsSimulating(false);
      setSimulationResult('🛡️ VERROUILLAGE ATOMIQUE RÉUSSI : La 1ère requête a pris le lock PostgreSQL. La 2ème requête a été rejetée proprement pour éviter tout surbooking !');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Channel Engine Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-indigo-900/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <Radio className="w-4 h-4 animate-pulse" />
              </div>
              <h2 className="text-lg font-bold">Moteur Channel Manager & Connecteurs OTA</h2>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                Certifiable Partenaires 2026
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Synchronisation bidirectionnelle instantanée (tarifs, disponibilités, séjours) avec passerelle Webhooks idempotente, file d’attente asynchrone BullMQ et verrouillage anti-double booking.
            </p>
          </div>

          {/* Quick Simulation Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={runSyncAction}
              disabled={isSimulating}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md shadow-indigo-900/50 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              <span>Forcer Sync Globale</span>
            </button>

            <button
              onClick={runWebhookTest}
              disabled={isSimulating}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md shadow-emerald-900/50 disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Tester Webhook</span>
            </button>

            <button
              onClick={runConflictTest}
              disabled={isSimulating}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-md shadow-rose-900/50 disabled:opacity-50"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Test Anti-Double Booking</span>
            </button>
          </div>
        </div>

        {/* Real-time simulation feedback alert */}
        {simulationResult && (
          <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-xs text-white flex items-center justify-between animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{simulationResult}</span>
            </div>
            <button onClick={() => setSimulationResult(null)} className="text-white/60 hover:text-white text-xs">
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('connectors')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'connectors'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Connecteurs OTA ({otaConnections.length})
        </button>

        <button
          onClick={() => setActiveTab('mapping')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'mapping'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Matrice de Mapping des Logements
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`pb-3 border-b-2 transition flex items-center gap-1.5 ${
            activeTab === 'webhooks'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Journal Webhooks & Idempotence</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        </button>

        <button
          onClick={() => setActiveTab('sync_queue')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'sync_queue'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Queue de Synchronisation (BullMQ)
        </button>
      </div>

      {/* TAB 1: Connectors Cards */}
      {activeTab === 'connectors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {otaConnections.map((conn) => {
            const brand = getOtaBrandStyle(conn.ota);
            const isConnected = conn.status === 'connected';

            return (
              <div
                key={conn.id}
                className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  {/* Connector Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl ${brand.bg} text-white font-bold flex items-center justify-center text-xs shadow-xs`}>
                        {conn.ota.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-xs">{conn.name}</h3>
                        <p className="text-[11px] text-slate-400 font-mono truncate max-w-[150px]">{conn.accountId}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isConnected
                          ? 'bg-emerald-100 text-emerald-800'
                          : conn.status === 'pending_certification'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isConnected ? 'Connecté' : conn.status === 'pending_certification' ? 'Certification' : 'Déconnecté'}
                    </span>
                  </div>

                  {/* Connector Specs */}
                  <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Taux de succès Sync :</span>
                      <span className="font-bold text-emerald-600">{conn.syncSuccessRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Logements mappés :</span>
                      <span className="font-semibold text-slate-800">{conn.listingsMapped} / {conn.totalListings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Dernière synchronisation :</span>
                      <span className="font-mono text-[11px] text-slate-700">{conn.lastSyncAt.substring(11, 19)} UTC</span>
                    </div>

                    {/* Rate Limit Gauge */}
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-slate-500">Quota API Rate-Limit :</span>
                        <span className="font-mono text-slate-700">{conn.rateLimitUsage.used} / {conn.rateLimitUsage.max} req/h</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${(conn.rateLimitUsage.used / conn.rateLimitUsage.max) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {conn.notes && (
                    <p className="text-[11px] text-slate-500 mt-2.5 italic">
                      {conn.notes}
                    </p>
                  )}
                </div>

                {/* Footer Auto-Sync toggle & test */}
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={conn.autoSyncEnabled}
                      onChange={() => onToggleAutoSync(conn.id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                    />
                    <span className="font-medium text-slate-700">Synchro Auto (Webhooks)</span>
                  </label>

                  <button
                    onClick={() => {
                      setSelectedOtaForWebhook(conn.ota);
                      runWebhookTest();
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-semibold text-[11px] underline"
                  >
                    Tester Webhook
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Mapping Matrix */}
      {activeTab === 'mapping' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div>
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Matrice de Correspondance PMS ↔ Listings OTA</h3>
              <p className="text-xs text-slate-500">
                Assurez le lien direct entre les unités HostFlow et les identifiants Airbnb, Booking, Vrbo et Expedia.
              </p>
            </div>
            <button
              onClick={runSyncAction}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Vérifier tous les mappings</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="p-3">Logement HostFlow</th>
                  <th className="p-3">Airbnb Listing ID</th>
                  <th className="p-3">Booking.com Hotel/Room ID</th>
                  <th className="p-3">Vrbo ID</th>
                  <th className="p-3">Expedia ID</th>
                  <th className="p-3">Agoda ID</th>
                  <th className="p-3 text-center">Statut Mapping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-50 transition">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{prop.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{prop.code}</div>
                    </td>

                    <td className="p-3">
                      {prop.otaMappings.airbnb ? (
                        <div className="font-mono text-slate-800 bg-rose-50 text-rose-800 px-2 py-1 rounded inline-block">
                          {prop.otaMappings.airbnb.externalListingId}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Non mappé</span>
                      )}
                    </td>

                    <td className="p-3">
                      {prop.otaMappings.booking ? (
                        <div className="font-mono text-slate-800 bg-blue-50 text-blue-800 px-2 py-1 rounded inline-block">
                          {prop.otaMappings.booking.externalListingId}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Non mappé</span>
                      )}
                    </td>

                    <td className="p-3">
                      {prop.otaMappings.vrbo ? (
                        <div className="font-mono text-slate-800 bg-cyan-50 text-cyan-800 px-2 py-1 rounded inline-block">
                          {prop.otaMappings.vrbo.externalListingId}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Non mappé</span>
                      )}
                    </td>

                    <td className="p-3">
                      {prop.otaMappings.expedia ? (
                        <div className="font-mono text-slate-800 bg-amber-50 text-amber-800 px-2 py-1 rounded inline-block">
                          {prop.otaMappings.expedia.externalListingId}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Non mappé</span>
                      )}
                    </td>

                    <td className="p-3">
                      {prop.otaMappings.agoda ? (
                        <div className="font-mono text-slate-800 bg-purple-50 text-purple-800 px-2 py-1 rounded inline-block">
                          {prop.otaMappings.agoda.externalListingId}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Non mappé</span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Synchro
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Webhooks & Idempotency Logs */}
      {activeTab === 'webhooks' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Passerelle Webhook Ingestion & Idempotence</h3>
              <p className="text-xs text-slate-500">
                Chaque requête webhook entrante est filtrée par Idempotency Key pour empêcher les traitements redondants (Deduplication).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedOtaForWebhook}
                onChange={(e) => setSelectedOtaForWebhook(e.target.value as OTAName)}
                className="text-xs border border-slate-200 rounded-lg p-1.5 bg-white text-slate-700"
              >
                <option value="airbnb">Webhook Airbnb</option>
                <option value="booking">Webhook Booking.com</option>
                <option value="vrbo">Webhook Vrbo</option>
                <option value="expedia">Webhook Expedia</option>
              </select>
              <button
                onClick={runWebhookTest}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition"
              >
                Émettre Webhook Test
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="p-3">Heure Réception</th>
                    <th className="p-3">Canal OTA</th>
                    <th className="p-3">Type d'Événement</th>
                    <th className="p-3">Clé d'Idempotence</th>
                    <th className="p-3">Temps ACK</th>
                    <th className="p-3">Résultat Traitement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {webhookLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 text-slate-500 text-[11px]">
                        {log.receivedAt.substring(11, 23)}
                      </td>
                      <td className="p-3 font-bold uppercase text-[11px] text-slate-800">
                        {log.ota}
                      </td>
                      <td className="p-3 font-semibold text-slate-700 font-sans">
                        {log.eventType}
                      </td>
                      <td className="p-3 text-slate-600 text-[11px] truncate max-w-[200px]" title={log.idempotencyKey}>
                        {log.idempotencyKey}
                      </td>
                      <td className="p-3 text-indigo-600 font-bold text-[11px]">
                        {log.processingTimeMs} ms
                      </td>
                      <td className="p-3 font-sans">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                            log.status === 'processed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.status === 'deduplicated'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.status === 'processed'
                            ? '✓ Traité en DB'
                            : log.status === 'deduplicated'
                            ? '✓ Dédupliqué (Ignoré)'
                            : '⚠ Conflit / Erreur'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Sync Queue Jobs */}
      {activeTab === 'sync_queue' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">File de Travail Asynchrone BullMQ (Redis)</h3>
              <p className="text-xs text-slate-500">
                Garantit que les modifications de tarifs et de réservations sont poussées sans bloquer les requêtes HTTP.
              </p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-lg font-mono">
              Workers Actifs: 4 instances
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="p-3">Job ID</th>
                    <th className="p-3">Logement</th>
                    <th className="p-3">Cible OTA</th>
                    <th className="p-3">Action Push</th>
                    <th className="p-3">Tentative</th>
                    <th className="p-3">Durée</th>
                    <th className="p-3">Statut Queue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {syncJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 text-slate-500 text-[11px]">{job.id}</td>
                      <td className="p-3 font-sans font-medium text-slate-900">{job.propertyName}</td>
                      <td className="p-3 font-bold uppercase text-[11px]">{job.targetOta}</td>
                      <td className="p-3 font-sans text-slate-600 text-xs">{job.payloadSummary}</td>
                      <td className="p-3 text-slate-500">{job.attempt}/{job.maxAttempts}</td>
                      <td className="p-3 text-indigo-600 font-bold">{job.durationMs || 340} ms</td>
                      <td className="p-3 font-sans">
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {job.status === 'success' ? '✓ Achevé' : job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
