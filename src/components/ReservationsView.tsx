import React, { useState } from 'react';
import { Reservation, Property, UserSession, OTAName, ReservationStatus } from '../types';
import { formatCurrency, formatDate, formatDateShort } from '../utils/dateUtils';
import { 
  Search, 
  Filter, 
  Download, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  User, 
  Mail, 
  Phone, 
  ShieldAlert, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Eye
} from 'lucide-react';

interface ReservationsViewProps {
  reservations: Reservation[];
  properties: Property[];
  currentUser: UserSession;
  onUpdateStatus: (resId: string, status: ReservationStatus) => void;
  onSelectReservation: (res: Reservation) => void;
}

export const ReservationsView: React.FC<ReservationsViewProps> = ({
  reservations,
  properties,
  currentUser,
  onUpdateStatus,
  onSelectReservation,
}) => {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);

  // Filter reservations based on role assignments & search
  const filteredReservations = reservations.filter((res) => {
    // Role filter
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      if (!currentUser.assignedPropertyIds.includes(res.propertyId)) return false;
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      if (!currentUser.assignedPropertyIds.includes(res.propertyId)) return false;
    }

    // Source filter
    if (sourceFilter !== 'all' && res.source !== sourceFilter) return false;

    // Status filter
    if (statusFilter !== 'all' && res.status !== statusFilter) return false;

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      const matchCode = res.confirmationCode.toLowerCase().includes(q);
      const matchGuest = res.guest.fullName.toLowerCase().includes(q);
      const matchProp = res.propertyName.toLowerCase().includes(q);
      const matchExt = res.externalId?.toLowerCase().includes(q);
      if (!matchCode && !matchGuest && !matchProp && !matchExt) return false;
    }

    return true;
  });

  const getSourceBadge = (source: OTAName) => {
    switch (source) {
      case 'airbnb':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Airbnb' };
      case 'booking':
        return { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Booking.com' };
      case 'vrbo':
        return { bg: 'bg-cyan-50 text-cyan-700 border-cyan-200', label: 'Vrbo / Abritel' };
      case 'expedia':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Expedia' };
      case 'agoda':
        return { bg: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Agoda' };
      case 'direct':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Direct (Site)' };
    }
  };

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case 'confirmed':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Confirmée' };
      case 'checked_in':
        return { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'En cours (Sur place)' };
      case 'checked_out':
        return { bg: 'bg-slate-100 text-slate-700 border-slate-200', label: 'Terminée (Départ)' };
      case 'cancelled':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Annulée' };
      case 'inquiry':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Demande / Option' };
      default:
        return { bg: 'bg-slate-100 text-slate-700 border-slate-200', label: status };
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls & Filter bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Code résa, nom voyageur, logement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 w-52 sm:w-64"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 py-1.5 px-2.5 bg-white text-slate-700 focus:outline-hidden focus:border-indigo-500"
          >
            <option value="all">Tous les canaux (OTA)</option>
            <option value="airbnb">Airbnb</option>
            <option value="booking">Booking.com</option>
            <option value="vrbo">Vrbo / Abritel</option>
            <option value="expedia">Expedia</option>
            <option value="agoda">Agoda</option>
            <option value="direct">Réservations directes</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 py-1.5 px-2.5 bg-white text-slate-700 focus:outline-hidden focus:border-indigo-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="confirmed">Confirmées</option>
            <option value="checked_in">Sur place (Checked-In)</option>
            <option value="checked_out">Terminées</option>
            <option value="cancelled">Annulées</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          {filteredReservations.length} réservation(s) trouvée(s)
        </div>
      </div>

      {/* Main Reservations Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[10px] tracking-wider">
                <th className="p-3">Référence & Source</th>
                <th className="p-3">Logement</th>
                <th className="p-3">Voyageur</th>
                <th className="p-3">Dates & Nuitées</th>
                <th className="p-3">Total Brut</th>
                <th className="p-3">Com. Conciergerie</th>
                <th className="p-3">Net Propriétaire</th>
                <th className="p-3">Statut</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReservations.map((res) => {
                const sourceBadge = getSourceBadge(res.source);
                const statusBadge = getStatusBadge(res.status);

                return (
                  <tr
                    key={res.id}
                    className="hover:bg-slate-50/70 transition cursor-pointer group"
                    onClick={() => setSelectedRes(res)}
                  >
                    <td className="p-3">
                      <div className="font-bold text-slate-900 font-mono">{res.confirmationCode}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${sourceBadge.bg}`}>
                          {sourceBadge.label}
                        </span>
                        {res.externalId && (
                          <span className="text-[10px] text-slate-400 font-mono truncate max-w-[80px]" title={res.externalId}>
                            {res.externalId}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-800 line-clamp-1 max-w-[180px]" title={res.propertyName}>
                        {res.propertyName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {res.numberOfGuests.adults + res.numberOfGuests.children} voyageur(s)
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {res.guest.avatar ? (
                          <img src={res.guest.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                            {res.guest.fullName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1">
                            <span>{res.guest.fullName}</span>
                            {res.guest.isVIP && (
                              <span className="text-[9px] bg-amber-100 text-amber-800 px-1 rounded font-bold">VIP</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">{res.guest.country}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="font-medium text-slate-800">
                        {formatDateShort(res.startDate)} → {formatDateShort(res.endDate)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {res.nights} nuit(s)
                      </div>
                    </td>

                    <td className="p-3 font-bold text-slate-900">
                      {formatCurrency(res.financials.grossTotal, res.financials.currency)}
                    </td>

                    <td className="p-3 font-semibold text-emerald-600">
                      {formatCurrency(res.financials.agencyCommission, res.financials.currency)}
                    </td>

                    <td className="p-3 font-bold text-indigo-700">
                      {formatCurrency(res.financials.ownerNetPayout, res.financials.currency)}
                    </td>

                    <td className="p-3">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${statusBadge.bg}`}>
                        {statusBadge.label}
                      </span>
                    </td>

                    <td className="p-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRes(res);
                        }}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition"
                        title="Voir détails"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reservation Details Drawer Modal */}
      {selectedRes && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-slate-900">{selectedRes.confirmationCode}</span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getSourceBadge(selectedRes.source).bg}`}>
                    {getSourceBadge(selectedRes.source).label}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{selectedRes.propertyName}</p>
              </div>
              <button
                onClick={() => setSelectedRes(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            <div className="space-y-4 my-4 text-xs">
              {/* Guest & Stay snapshot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-1">Voyageur</span>
                  <div className="flex items-center gap-2">
                    {selectedRes.guest.avatar && (
                      <img src={selectedRes.guest.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                    )}
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{selectedRes.guest.fullName}</p>
                      <p className="text-slate-500 text-xs">{selectedRes.guest.email}</p>
                      <p className="text-slate-500 text-xs font-mono">{selectedRes.guest.phone}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider mb-1">Détails du Séjour</span>
                  <div className="space-y-0.5 text-slate-700">
                    <p><strong>Arrivée :</strong> {formatDate(selectedRes.startDate)}</p>
                    <p><strong>Départ :</strong> {formatDate(selectedRes.endDate)} ({selectedRes.nights} nuits)</p>
                    <p><strong>Voyageurs :</strong> {selectedRes.numberOfGuests.adults} adulte(s), {selectedRes.numberOfGuests.children} enfant(s)</p>
                    <p><strong>Méthode d'accès :</strong> {selectedRes.checkInMethod} (Code: {selectedRes.accessCode || 'Non défini'})</p>
                  </div>
                </div>
              </div>

              {/* Financial Statement Breakdown */}
              <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100">
                <span className="font-bold text-indigo-900 block text-xs mb-3">Décomposition Financière & Reversement Propriétaire</span>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between">
                    <span>Sous-total Nuitées ({selectedRes.nights} nuits) :</span>
                    <span className="font-medium">{formatCurrency(selectedRes.financials.nightlySubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frais de ménage de départ :</span>
                    <span className="font-medium">{formatCurrency(selectedRes.financials.cleaningFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxe de séjour reversée :</span>
                    <span className="font-medium">{formatCurrency(selectedRes.financials.cityTax)}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Commission OTA ({selectedRes.source.toUpperCase()}) :</span>
                    <span className="font-medium">-{formatCurrency(selectedRes.financials.otaCommission)}</span>
                  </div>
                  <div className="border-t border-slate-200 my-1 pt-1 flex justify-between font-bold text-slate-900">
                    <span>Montant Brut Total Voyageur :</span>
                    <span className="text-sm">{formatCurrency(selectedRes.financials.grossTotal)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-700 pt-1">
                    <span>Commission Conciergerie (PMS) :</span>
                    <span>+{formatCurrency(selectedRes.financials.agencyCommission)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-indigo-700 pt-1 bg-white p-2 rounded border border-indigo-200 text-sm">
                    <span>Net Reversé au Propriétaire :</span>
                    <span>{formatCurrency(selectedRes.financials.ownerNetPayout)}</span>
                  </div>
                </div>
              </div>

              {/* Special request / Notes */}
              {selectedRes.specialRequests && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                  <strong>Demande spécifique du voyageur :</strong>
                  <p className="mt-0.5">{selectedRes.specialRequests}</p>
                </div>
              )}

              {/* Status change actions */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-xs mb-2">Changer le statut du séjour</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      onUpdateStatus(selectedRes.id, 'confirmed');
                      setSelectedRes({ ...selectedRes, status: 'confirmed' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-semibold transition"
                  >
                    Marquer Confirmée
                  </button>
                  <button
                    onClick={() => {
                      onUpdateStatus(selectedRes.id, 'checked_in');
                      setSelectedRes({ ...selectedRes, status: 'checked_in' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 font-semibold transition"
                  >
                    Check-in Effectué (Sur place)
                  </button>
                  <button
                    onClick={() => {
                      onUpdateStatus(selectedRes.id, 'checked_out');
                      setSelectedRes({ ...selectedRes, status: 'checked_out' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 hover:bg-slate-300 font-semibold transition"
                  >
                    Check-out (Départ)
                  </button>
                  <button
                    onClick={() => {
                      onUpdateStatus(selectedRes.id, 'cancelled');
                      setSelectedRes({ ...selectedRes, status: 'cancelled' });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 font-semibold transition"
                  >
                    Annuler Réservation
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-xs">
              <button
                onClick={() => alert(`Téléchargement de la facture et du bon d'accueil pour ${selectedRes.confirmationCode}...`)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Facture PDF / Reçu</span>
              </button>

              <button
                onClick={() => setSelectedRes(null)}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
