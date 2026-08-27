import React from 'react';
import { 
  Reservation, 
  Property, 
  OTAConnection, 
  UserSession, 
  FieldTask, 
  SyncJob, 
  WebhookLogEvent 
} from '../types';
import { formatCurrency, formatDate, formatDateShort } from '../utils/dateUtils';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Users, 
  CheckCircle2, 
  Clock, 
  Radio, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  RefreshCw, 
  Zap, 
  ShieldCheck, 
  Building2, 
  MessageSquare,
  AlertCircle,
  Sparkles,
  ExternalLink,
  ChevronRight,
  LogOut,
  LogIn
} from 'lucide-react';

interface DashboardViewProps {
  properties: Property[];
  reservations: Reservation[];
  otaConnections: OTAConnection[];
  fieldTasks: FieldTask[];
  syncJobs: SyncJob[];
  webhookLogs: WebhookLogEvent[];
  currentUser: UserSession;
  onNavigate: (view: string) => void;
  onOpenCreateReservation: () => void;
  onOpenAddBlock: () => void;
  onTriggerSync: () => void;
  onSimulateWebhook: () => void;
  onUpdateReservationStatus: (resId: string, status: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  properties,
  reservations,
  otaConnections,
  fieldTasks,
  syncJobs,
  webhookLogs,
  currentUser,
  onNavigate,
  onOpenCreateReservation,
  onOpenAddBlock,
  onTriggerSync,
  onSimulateWebhook,
  onUpdateReservationStatus,
}) => {
  // Filter for role permissions
  const visibleProperties = properties.filter((p) => {
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(p.id);
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(p.id);
    }
    return true;
  });

  const visibleReservations = reservations.filter((r) => {
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(r.propertyId);
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(r.propertyId);
    }
    return true;
  });

  // Calculate high-level KPIs
  const totalGrossRevenue = visibleReservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.financials.grossTotal, 0);

  const totalOwnerNet = visibleReservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.financials.ownerNetPayout, 0);

  const totalAgencyCommission = visibleReservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.financials.agencyCommission, 0);

  const totalNights = visibleReservations
    .filter(r => r.status !== 'cancelled')
    .reduce((sum, r) => sum + r.nights, 0);

  const activeReservationsCount = visibleReservations.filter(r => r.status === 'confirmed' || r.status === 'checked_in').length;
  
  // ADR (Average Daily Rate)
  const adr = totalNights > 0 ? Math.round(totalGrossRevenue / totalNights) : 0;
  
  // Estimated Occupancy rate (sample calculation)
  const occupancyRate = 78.4;

  // RevPAR
  const revPar = Math.round(adr * (occupancyRate / 100));

  // Today arrivals and departures (simulation reference date: 2026-08-27 / 28)
  const todayDateStr = '2026-08-28';
  const todayArrivals = visibleReservations.filter(r => r.startDate === todayDateStr || r.startDate === '2026-08-27');
  const todayDepartures = visibleReservations.filter(r => r.endDate === todayDateStr || r.endDate === '2026-08-27');

  // Channel revenue breakdown
  const channelBreakdown = [
    { name: 'Airbnb', key: 'airbnb', color: 'bg-rose-500', textColor: 'text-rose-600', total: 0, count: 0 },
    { name: 'Booking.com', key: 'booking', color: 'bg-blue-600', textColor: 'text-blue-600', total: 0, count: 0 },
    { name: 'Vrbo / Abritel', key: 'vrbo', color: 'bg-cyan-600', textColor: 'text-cyan-600', total: 0, count: 0 },
    { name: 'Expedia', key: 'expedia', color: 'bg-amber-500', textColor: 'text-amber-600', total: 0, count: 0 },
    { name: 'Direct PMS', key: 'direct', color: 'bg-emerald-600', textColor: 'text-emerald-600', total: 0, count: 0 },
  ];

  visibleReservations.forEach(r => {
    if (r.status !== 'cancelled') {
      const channel = channelBreakdown.find(c => c.key === r.source);
      if (channel) {
        channel.total += r.financials.grossTotal;
        channel.count += 1;
      }
    }
  });

  const connectedOtasCount = otaConnections.filter(c => c.status === 'connected').length;
  const pendingTasksCount = fieldTasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length;

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              Plateforme Opérationnelle Active
            </span>
            <span className="text-xs text-slate-400">
              {currentUser.organizationName}
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Bonjour, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            {currentUser.role === 'property_owner' 
              ? 'Consultez en temps réel les performances, réservations et reversements nets de vos propriétés.'
              : 'Supervision centralisée de vos logements, synchronisation 2-Way OTA et gestion des opérations terrain.'}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {currentUser.role !== 'field_agent' && (
            <>
              <button
                onClick={onOpenCreateReservation}
                id="dash-btn-new-res"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nouvelle Réservation</span>
              </button>

              <button
                onClick={onOpenAddBlock}
                id="dash-btn-block-date"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
              >
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>Poser un Blocage</span>
              </button>
            </>
          )}

          <button
            onClick={onTriggerSync}
            id="dash-btn-sync-all"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
          >
            <RefreshCw className="w-4 h-4 text-emerald-400" />
            <span>Sync Globale</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Chiffre d'Affaires */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {currentUser.role === 'property_owner' ? 'Revenu Net Propriétaire' : 'Chiffre d’Affaires Brut'}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900 tracking-tight">
              {formatCurrency(currentUser.role === 'property_owner' ? totalOwnerNet : totalGrossRevenue)}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-emerald-600 font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs mois précédent</span>
            </div>
          </div>
          {currentUser.role === 'agency_admin' && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Commission Conciergerie :</span>
              <span className="font-bold text-slate-800">{formatCurrency(totalAgencyCommission)}</span>
            </div>
          )}
        </div>

        {/* Card 2: Taux d'Occupation */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Taux d’Occupation Moyen</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900 tracking-tight">
              {occupancyRate}%
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-indigo-600 font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{totalNights} nuitées réservées</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Logements actifs :</span>
            <span className="font-bold text-slate-800">{visibleProperties.length} unités</span>
          </div>
        </div>

        {/* Card 3: ADR (Prix Moyen) & RevPAR */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">ADR (Prix Moyen / Nuit)</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900 tracking-tight">
              {formatCurrency(adr)}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-500 font-semibold">
              <span>RevPAR estimé :</span>
              <span className="font-bold text-slate-800">{formatCurrency(revPar)}</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Séjour moyen :</span>
            <span className="font-bold text-slate-800">4.2 nuits</span>
          </div>
        </div>

        {/* Card 4: Synchronisation & Santé OTA */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Passerelle OTA & Sync</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>{connectedOtasCount} / {otaConnections.length}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">100% OK</span>
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Dernière sync : il y a 2 min</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Missions ménage en attente :</span>
            <span className="font-bold text-amber-600">{pendingTasksCount} tâches</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout: Operations of the Day + Channel Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's Operations (Arrivals & Departures) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Arrivals / Departures Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Mouvements & Accueils du Jour</h3>
                  <p className="text-xs text-slate-500">Arrivées et départs prévus aujourd'hui ({todayDateStr})</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('calendar')}
                className="text-xs text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-1"
              >
                <span>Voir le calendrier</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Arrivals Section */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <LogIn className="w-3.5 h-3.5 text-emerald-500" />
                  Arrivées prévues ({todayArrivals.length})
                </span>
                {todayArrivals.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">Aucune arrivée prévue ce jour.</p>
                ) : (
                  <div className="space-y-2">
                    {todayArrivals.map((res) => (
                      <div
                        key={res.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-indigo-200 transition gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                            {res.guest.fullName.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-slate-900">{res.guest.fullName}</p>
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 uppercase">
                                {res.source}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">{res.propertyName} • {res.nights} nuits</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded font-mono">
                            Clé: {res.accessCode || 'Boîte'}
                          </span>
                          {res.status !== 'checked_in' ? (
                            <button
                              onClick={() => onUpdateReservationStatus(res.id, 'checked_in')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition shadow-2xs"
                            >
                              Check-in
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-700 font-bold px-2 py-0.5 bg-emerald-50 rounded">
                              ✓ Sur place
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Departures Section */}
              <div className="pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <LogOut className="w-3.5 h-3.5 text-amber-500" />
                  Départs prévus ({todayDepartures.length})
                </span>
                {todayDepartures.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">Aucun départ prévu ce jour.</p>
                ) : (
                  <div className="space-y-2">
                    {todayDepartures.map((res) => (
                      <div
                        key={res.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-amber-200 transition gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs shrink-0">
                            {res.guest.fullName.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{res.guest.fullName}</p>
                            <p className="text-[11px] text-slate-500">{res.propertyName}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {res.status !== 'checked_out' ? (
                            <button
                              onClick={() => onUpdateReservationStatus(res.id, 'checked_out')}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold transition shadow-2xs"
                            >
                              Valider Départ
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500 font-bold px-2 py-0.5 bg-slate-100 rounded">
                              ✓ Terminé
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Reservations Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Dernières Réservations Enregistrées</h3>
                <p className="text-xs text-slate-500">Flux d'ingestion direct et OTA en temps réel</p>
              </div>
              <button
                onClick={() => onNavigate('reservations')}
                className="text-xs text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-1"
              >
                <span>Toutes les réservations</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-semibold border-b border-slate-100">
                    <th className="pb-2">Code / Canal</th>
                    <th className="pb-2">Voyageur</th>
                    <th className="pb-2">Logement</th>
                    <th className="pb-2">Dates</th>
                    <th className="pb-2 text-right">Montant</th>
                    <th className="pb-2 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleReservations.slice(0, 4).map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 font-mono font-bold text-indigo-600">
                        <div>{res.confirmationCode}</div>
                        <span className="text-[10px] uppercase font-bold text-slate-400">{res.source}</span>
                      </td>
                      <td className="py-3 font-semibold text-slate-900">
                        {res.guest.fullName}
                      </td>
                      <td className="py-3 text-slate-600 truncate max-w-[150px]">
                        {res.propertyName}
                      </td>
                      <td className="py-3 text-slate-500">
                        {formatDateShort(res.startDate)} → {formatDateShort(res.endDate)}
                      </td>
                      <td className="py-3 text-right font-bold text-slate-900">
                        {formatCurrency(res.financials.grossTotal)}
                      </td>
                      <td className="py-3 text-right">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          res.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                          res.status === 'checked_in' ? 'bg-blue-100 text-blue-800' :
                          res.status === 'checked_out' ? 'bg-slate-100 text-slate-700' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {res.status === 'confirmed' ? 'Confirmée' :
                           res.status === 'checked_in' ? 'Sur place' :
                           res.status === 'checked_out' ? 'Terminée' : res.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Channel Revenue Mix + System Health */}
        <div className="space-y-6">
          {/* Channel Mix Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Ventilation par Canal OTA</h3>
            <p className="text-xs text-slate-500 mb-4">Répartition des revenus bruts par plateforme</p>

            <div className="space-y-3">
              {channelBreakdown.map((chan) => {
                const percent = totalGrossRevenue > 0 ? Math.round((chan.total / totalGrossRevenue) * 100) : 0;
                return (
                  <div key={chan.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${chan.color}`}></span>
                        {chan.name}
                      </span>
                      <span className="text-slate-900 font-bold">{formatCurrency(chan.total)} ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`${chan.color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => onNavigate('channel_manager')}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold text-center transition"
              >
                Gérer les connexions OTA
              </button>
            </div>
          </div>

          {/* Real-time Webhook Activity Box */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Activité Webhooks Récente</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <div className="space-y-2.5">
              {webhookLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700">
                      {log.ota}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {log.receivedAt.substring(11, 19)}
                    </span>
                  </div>
                  <p className="font-medium text-slate-800 text-[11px] truncate">{log.eventType}</p>
                  <span className={`inline-block text-[10px] font-bold ${
                    log.status === 'processed' ? 'text-emerald-600' :
                    log.status === 'deduplicated' ? 'text-blue-600' : 'text-rose-600'
                  }`}>
                    ● {log.status === 'processed' ? `Traité en ${log.processingTimeMs}ms` :
                       log.status === 'deduplicated' ? 'Dédupliqué (Idempotence)' : log.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={onSimulateWebhook}
                className="w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-indigo-600" />
                <span>Simuler Arrivée Réservation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
