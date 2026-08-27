import React, { useState } from 'react';
import { Property, PricingRule, UserSession, OTAName } from '../types';
import { formatCurrency, getDaysArray, toISODateString, getDayOfWeekFr, isWeekend } from '../utils/dateUtils';
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  Sparkles, 
  Plus, 
  Check, 
  RefreshCw, 
  ArrowUpRight, 
  Sliders, 
  Trash2, 
  ShieldCheck,
  AlertCircle,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface RatesAndAvailabilityViewProps {
  properties: Property[];
  pricingRules: PricingRule[];
  currentUser: UserSession;
  onSavePricingRule: (rule: PricingRule) => void;
  onDeletePricingRule: (ruleId: string) => void;
  onPushBulkRates: (propertyId: string, multiplierPercent: number, minStay: number, channels: OTAName[]) => void;
}

export const RatesAndAvailabilityView: React.FC<RatesAndAvailabilityViewProps> = ({
  properties,
  pricingRules,
  currentUser,
  onSavePricingRule,
  onDeletePricingRule,
  onPushBulkRates,
}) => {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(properties[0]?.id || '');
  const [startDate, setStartDate] = useState<Date>(new Date(2026, 7, 27)); // 27 Aug 2026
  const [daysCount, setDaysCount] = useState<number>(14);
  const [showNewRuleModal, setShowNewRuleModal] = useState<boolean>(false);
  const [showBulkModal, setShowBulkModal] = useState<boolean>(false);

  // Bulk push form state
  const [bulkMultiplier, setBulkMultiplier] = useState<number>(15);
  const [bulkMinStay, setBulkMinStay] = useState<number>(2);
  const [bulkChannels, setBulkChannels] = useState<OTAName[]>(['airbnb', 'booking', 'vrbo']);

  // New Rule form state
  const [newRule, setNewRule] = useState<Partial<PricingRule>>({
    name: 'Surcôte Haute Saison',
    propertyId: 'all',
    startDate: '2026-09-01',
    endDate: '2026-09-30',
    adjustmentType: 'percentage',
    adjustmentValue: 15,
    minStayNights: 2,
    channelsApplied: ['airbnb', 'booking', 'vrbo', 'expedia', 'direct'],
    isActive: true,
    notes: 'Ajustement tarifaire saisonnier'
  });

  const selectedProperty = properties.find(p => p.id === selectedPropertyId) || properties[0];
  const days = getDaysArray(startDate, daysCount);

  // Filter properties based on user permissions
  const visibleProperties = properties.filter((p) => {
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(p.id);
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(p.id);
    }
    return true;
  });

  const handleNextDays = () => {
    const next = new Date(startDate);
    next.setDate(next.getDate() + 7);
    setStartDate(next);
  };

  const handlePrevDays = () => {
    const prev = new Date(startDate);
    prev.setDate(prev.getDate() - 7);
    setStartDate(prev);
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRule.name && newRule.startDate && newRule.endDate) {
      const created: PricingRule = {
        id: `prule_${Date.now()}`,
        name: newRule.name,
        propertyId: newRule.propertyId || 'all',
        propertyName: newRule.propertyId === 'all' ? 'Tous les logements' : properties.find(p => p.id === newRule.propertyId)?.name,
        startDate: newRule.startDate,
        endDate: newRule.endDate,
        adjustmentType: newRule.adjustmentType || 'percentage',
        adjustmentValue: Number(newRule.adjustmentValue) || 0,
        minStayNights: Number(newRule.minStayNights) || 1,
        channelsApplied: newRule.channelsApplied || ['airbnb', 'booking', 'vrbo'],
        isActive: true,
        notes: newRule.notes
      };
      onSavePricingRule(created);
      setShowNewRuleModal(false);
    }
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPushBulkRates(selectedPropertyId, bulkMultiplier, bulkMinStay, bulkChannels);
    setShowBulkModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Tarification Dynamique & Disponibilités</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Moteur ARI 500 jours
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Ajustez vos prix par nuitée, appliquez des règles saisonnières et poussez les restrictions en temps réel vers Airbnb, Booking et Vrbo.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowBulkModal(true)}
            id="btn-bulk-pricing-push"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs transition"
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Pousser Majoration / Remise</span>
          </button>

          <button
            onClick={() => setShowNewRuleModal(true)}
            id="btn-add-pricing-rule"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle Règle Tarifaire</span>
          </button>
        </div>
      </div>

      {/* Property Selector & Timeline Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-700">Sélectionner un Logement :</span>
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {visibleProperties.map((prop) => (
              <option key={prop.id} value={prop.id}>
                {prop.name} (Base: {formatCurrency(prop.defaultBaseRate)} / WE: {formatCurrency(prop.weekendRate)})
              </option>
            ))}
          </select>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevDays}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-800 px-2 font-mono">
            {toISODateString(startDate)} (+{daysCount} jours)
          </span>
          <button
            onClick={handleNextDays}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Daily Pricing Matrix Grid */}
      {selectedProperty && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{selectedProperty.name}</h3>
              <p className="text-xs text-slate-500">Grille des tarifs par nuitée et séjours minimums calculés</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-600">
                <span className="w-3 h-3 rounded bg-indigo-100 border border-indigo-300"></span> Tarif Semaine ({formatCurrency(selectedProperty.defaultBaseRate)})
              </span>
              <span className="flex items-center gap-1 text-slate-600">
                <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300"></span> Tarif Week-end ({formatCurrency(selectedProperty.weekendRate)})
              </span>
            </div>
          </div>

          {/* Matrix Columns */}
          <div className="overflow-x-auto">
            <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 min-w-[700px]">
              {days.map((d) => {
                const dateStr = toISODateString(d);
                const weekend = isWeekend(d);
                const basePrice = weekend ? selectedProperty.weekendRate : selectedProperty.defaultBaseRate;
                const minStay = weekend ? 2 : 1;

                return (
                  <div
                    key={dateStr}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-between text-center transition ${
                      weekend
                        ? 'bg-amber-50/70 border-amber-200 hover:border-amber-400'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {getDayOfWeekFr(d)}
                    </span>
                    <span className="text-xs font-black text-slate-900 my-0.5">
                      {d.getDate()}
                    </span>
                    <div className="my-1.5">
                      <span className={`text-xs font-black px-1.5 py-0.5 rounded ${
                        weekend ? 'bg-amber-200/60 text-amber-900' : 'bg-indigo-100 text-indigo-900'
                      }`}>
                        {formatCurrency(basePrice)}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Min: {minStay}n
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Pricing Rules List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Règles Tarifaires Automatisées & Saisons ({pricingRules.length})</h3>
            <p className="text-xs text-slate-500">Règles actives appliquées lors de la synchronisation vers les OTA</p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {pricingRules.map((rule) => (
            <div
              key={rule.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-xl transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{rule.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    rule.adjustmentValue >= 0 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {rule.adjustmentValue >= 0 ? `+${rule.adjustmentValue}%` : `${rule.adjustmentValue}%`}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    {rule.propertyName || 'Tous les logements'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Période : {rule.startDate} au {rule.endDate} • Min. {rule.minStayNights || 1} nuits • Canaux : {rule.channelsApplied.join(', ')}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onDeletePricingRule(rule.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Supprimer cette règle"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Bulk Push Multiplier */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">Pousser un Ajustement de Masse vers les OTA</h3>
            <p className="text-xs text-slate-500 mb-4">
              Augmentez ou réduisez les prix de <strong>{selectedProperty.name}</strong> et envoyez le flux ARI immédiatement.
            </p>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ajustement en Pourcentage (+% ou -%)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={bulkMultiplier}
                    onChange={(e) => setBulkMultiplier(Number(e.target.value))}
                    className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="+15 pour +15%"
                  />
                  <span className="text-xs font-bold text-slate-500">%</span>
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Ex: +15% sur Booking.com pour compenser la commission de la plateforme.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Séjour Minimum (Nuitées)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={bulkMinStay}
                  onChange={(e) => setBulkMinStay(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
                >
                  Pousser sur les OTA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Pricing Rule */}
      {showNewRuleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">Créer une Règle Tarifaire Automatique</h3>
            <p className="text-xs text-slate-500 mb-4">
              Configurez une majoration ou minoration de prix pour une saison ou un événement spécifique.
            </p>

            <form onSubmit={handleCreateRule} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom de la règle</label>
                <input
                  type="text"
                  required
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Ex: Vacances de Noël & Nouvel An"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date Début</label>
                  <input
                    type="date"
                    required
                    value={newRule.startDate}
                    onChange={(e) => setNewRule({ ...newRule, startDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date Fin</label>
                  <input
                    type="date"
                    required
                    value={newRule.endDate}
                    onChange={(e) => setNewRule({ ...newRule, endDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ajustement (%)</label>
                  <input
                    type="number"
                    value={newRule.adjustmentValue}
                    onChange={(e) => setNewRule({ ...newRule, adjustmentValue: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Ex: 20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Séjour Min (nuits)</label>
                  <input
                    type="number"
                    min="1"
                    value={newRule.minStayNights}
                    onChange={(e) => setNewRule({ ...newRule, minStayNights: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewRuleModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
                >
                  Créer la Règle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
