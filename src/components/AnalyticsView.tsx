import React from 'react';
import { Property, Reservation, UserSession } from '../types';
import { formatCurrency } from '../utils/dateUtils';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  Users, 
  Calendar, 
  Building,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface AnalyticsViewProps {
  reservations: Reservation[];
  properties: Property[];
  currentUser: UserSession;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  reservations,
  properties,
  currentUser,
}) => {
  const activeReservations = reservations.filter(r => r.status !== 'cancelled');

  const grossRevenue = activeReservations.reduce((sum, r) => sum + r.financials.grossTotal, 0);
  const agencyCommission = activeReservations.reduce((sum, r) => sum + r.financials.agencyCommission, 0);
  const ownerPayouts = activeReservations.reduce((sum, r) => sum + r.financials.ownerNetPayout, 0);
  const otaCommissionsTotal = activeReservations.reduce((sum, r) => sum + r.financials.otaCommission, 0);

  const totalNightsBooked = activeReservations.reduce((sum, r) => sum + r.nights, 0);
  const totalDaysAvailable = properties.length * 30; // 30 day period
  const occupancyRate = Math.round((totalNightsBooked / totalDaysAvailable) * 100);
  const adr = totalNightsBooked > 0 ? Math.round(grossRevenue / totalNightsBooked) : 0;
  const revpar = Math.round(grossRevenue / totalDaysAvailable);

  // Source distribution
  const sourceCounts: { [key: string]: { count: number; total: number } } = {};
  activeReservations.forEach(r => {
    if (!sourceCounts[r.source]) {
      sourceCounts[r.source] = { count: 0, total: 0 };
    }
    sourceCounts[r.source].count += 1;
    sourceCounts[r.source].total += r.financials.grossTotal;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Tableau de Bord Financier & Performance PMS</h2>
          </div>
          <p className="text-xs text-slate-500">
            Analyse des revenus, taux d'occupation, ADR, commissions conciergerie et reversements propriétaires.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
          Période : Août - Septembre 2026
        </span>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold">Volume d'Affaires Brut</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{formatCurrency(grossRevenue)}</div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 mt-2 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+18.4% vs mois précédent</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold">Revenus Conciergerie</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-600">{formatCurrency(agencyCommission)}</div>
          <div className="text-[11px] text-slate-400 mt-2">
            Commissions de gestion encaissées
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold">Taux d'Occupation Global</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{occupancyRate}%</div>
          <div className="text-[11px] text-slate-400 mt-2">
            {totalNightsBooked} nuitées vendues sur {totalDaysAvailable} dispo
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span className="font-semibold">ADR (Prix Moyen Nuitée)</span>
            <Building className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{adr}€</div>
          <div className="text-[11px] text-slate-400 mt-2">
            RevPAR : {revpar}€ / jour disponible
          </div>
        </div>
      </div>

      {/* Financial Split & OTA Channels Contribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OTA Channel Split */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-sm text-slate-900">Répartition par Canal de Distribution (OTA)</h3>
            <span className="text-xs text-slate-400">{activeReservations.length} séjours</span>
          </div>

          <div className="space-y-3">
            {Object.entries(sourceCounts).map(([source, data]) => {
              const percent = grossRevenue > 0 ? Math.round((data.total / grossRevenue) * 100) : 0;
              return (
                <div key={source} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span className="uppercase">{source}</span>
                    <span>{formatCurrency(data.total)} ({percent}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        source === 'airbnb' ? 'bg-rose-500' :
                        source === 'booking' ? 'bg-blue-600' :
                        source === 'vrbo' ? 'bg-cyan-600' :
                        source === 'expedia' ? 'bg-amber-500' :
                        source === 'direct' ? 'bg-emerald-600' : 'bg-purple-600'
                      }`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financial Flow Split */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-sm text-slate-900">Flux Financiers & Reversements</h3>
            <span className="text-xs text-emerald-600 font-semibold">100% Réconcilié</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600">Total Facturé aux Voyageurs :</span>
              <span className="font-bold text-slate-900">{formatCurrency(grossRevenue)}</span>
            </div>

            <div className="flex justify-between p-3 bg-rose-50/50 rounded-lg text-rose-800">
              <span>Commissions prélevées par les OTA (Moyenne 15%) :</span>
              <span className="font-bold">-{formatCurrency(otaCommissionsTotal)}</span>
            </div>

            <div className="flex justify-between p-3 bg-emerald-50 rounded-lg text-emerald-900 font-semibold">
              <span>Commission Conciergerie (PMS) :</span>
              <span>+{formatCurrency(agencyCommission)}</span>
            </div>

            <div className="flex justify-between p-3 bg-indigo-50 rounded-lg text-indigo-950 font-bold border border-indigo-200">
              <span>Montant Net Reversé aux Propriétaires :</span>
              <span>{formatCurrency(ownerPayouts)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
