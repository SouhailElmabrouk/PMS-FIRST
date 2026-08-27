import React, { useState } from 'react';
import { 
  Property, 
  Reservation, 
  BlockedDate, 
  UserSession, 
  OTAName 
} from '../types';
import { 
  getDaysArray, 
  toISODateString, 
  getDayOfWeekFr, 
  isWeekend, 
  formatCurrency, 
  formatDateShort 
} from '../utils/dateUtils';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Lock, 
  Calendar as CalendarIcon, 
  Filter, 
  Search, 
  AlertCircle, 
  CheckCircle,
  Eye,
  Sparkles,
  Info
} from 'lucide-react';

interface CalendarViewProps {
  properties: Property[];
  reservations: Reservation[];
  blockedDates: BlockedDate[];
  currentUser: UserSession;
  onOpenReservationModal: (propertyId?: string, startDate?: string) => void;
  onOpenBlockModal: (propertyId?: string, startDate?: string) => void;
  onSelectReservation: (res: Reservation) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  properties,
  reservations,
  blockedDates,
  currentUser,
  onOpenReservationModal,
  onOpenBlockModal,
  onSelectReservation,
}) => {
  // Calendar base date state (Defaults to 2026-08-27 as the reference date)
  const [baseDate, setBaseDate] = useState<Date>(new Date(2026, 7, 27)); // Aug 27, 2026
  const [viewDaysCount, setViewDaysCount] = useState<number>(14);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedChannelFilter, setSelectedChannelFilter] = useState<string>('all');
  const [selectedPropertyFilter, setSelectedPropertyFilter] = useState<string>('all');

  // Filter properties based on user role assignments
  const visibleProperties = properties.filter((prop) => {
    // Role permission filtering
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      if (!currentUser.assignedPropertyIds.includes(prop.id)) return false;
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      if (!currentUser.assignedPropertyIds.includes(prop.id)) return false;
    }
    // Search query
    if (searchQuery) {
      const matchName = prop.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCity = prop.address.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCode = prop.code.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchName && !matchCity && !matchCode) return false;
    }
    // Property filter
    if (selectedPropertyFilter !== 'all' && prop.id !== selectedPropertyFilter) {
      return false;
    }
    return true;
  });

  const days = getDaysArray(baseDate, viewDaysCount);

  const handlePrev = () => {
    const next = new Date(baseDate);
    next.setDate(next.getDate() - viewDaysCount);
    setBaseDate(next);
  };

  const handleNext = () => {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + viewDaysCount);
    setBaseDate(next);
  };

  const handleToday = () => {
    setBaseDate(new Date(2026, 7, 27));
  };

  const getSourceBadge = (source: OTAName) => {
    switch (source) {
      case 'airbnb':
        return { bg: 'bg-rose-500 text-white', border: 'border-rose-600', label: 'Airbnb' };
      case 'booking':
        return { bg: 'bg-blue-600 text-white', border: 'border-blue-700', label: 'Booking' };
      case 'vrbo':
        return { bg: 'bg-cyan-600 text-white', border: 'border-cyan-700', label: 'Vrbo' };
      case 'expedia':
        return { bg: 'bg-amber-500 text-white', border: 'border-amber-600', label: 'Expedia' };
      case 'agoda':
        return { bg: 'bg-purple-600 text-white', border: 'border-purple-700', label: 'Agoda' };
      case 'direct':
        return { bg: 'bg-emerald-600 text-white', border: 'border-emerald-700', label: 'Direct' };
    }
  };

  return (
    <div className="space-y-4">
      {/* Calendar Header Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={handlePrev}
              id="btn-calendar-prev"
              className="p-1.5 hover:bg-white text-slate-600 hover:text-slate-900 rounded transition"
              title="Période précédente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              id="btn-calendar-today"
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white rounded transition"
            >
              Aujourd'hui
            </button>
            <button
              onClick={handleNext}
              id="btn-calendar-next"
              className="p-1.5 hover:bg-white text-slate-600 hover:text-slate-900 rounded transition"
              title="Période suivante"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm font-bold text-slate-800">
            {formatDateShort(toISODateString(days[0]))} — {formatDateShort(toISODateString(days[days.length - 1]))} (2026)
          </div>

          {/* View count toggles */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setViewDaysCount(14)}
              className={`px-2 py-1 rounded font-medium transition ${
                viewDaysCount === 14 ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              14 jours
            </button>
            <button
              onClick={() => setViewDaysCount(30)}
              className={`px-2 py-1 rounded font-medium transition ${
                viewDaysCount === 30 ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 jours
            </button>
          </div>
        </div>

        {/* Quick Actions & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher logement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 w-36 sm:w-48"
            />
          </div>

          {/* Channel legend filter */}
          <select
            value={selectedChannelFilter}
            onChange={(e) => setSelectedChannelFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 py-1.5 px-2 bg-white text-slate-700 focus:outline-hidden focus:border-indigo-500"
          >
            <option value="all">Toutes sources OTA</option>
            <option value="airbnb">Airbnb</option>
            <option value="booking">Booking.com</option>
            <option value="vrbo">Vrbo / Abritel</option>
            <option value="expedia">Expedia</option>
            <option value="agoda">Agoda</option>
            <option value="direct">Réservations directes</option>
          </select>

          {currentUser.role !== 'field_agent' && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenReservationModal()}
                id="btn-calendar-add-reservation"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouvelle Résa</span>
              </button>

              <button
                onClick={() => onOpenBlockModal()}
                id="btn-calendar-add-block"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition border border-slate-200"
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Bloquer dates</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Channel Color Legend */}
      <div className="flex flex-wrap items-center gap-2 px-1 text-xs text-slate-600">
        <span className="font-semibold text-slate-500 mr-1">Canaux connectés :</span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span> Airbnb
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
          <span className="w-2 h-2 rounded-full bg-blue-600"></span> Booking.com
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200">
          <span className="w-2 h-2 rounded-full bg-cyan-600"></span> Vrbo / Abritel
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span> Expedia
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
          <span className="w-2 h-2 rounded-full bg-purple-600"></span> Agoda
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Direct (0% com)
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
          <Lock className="w-2.5 h-2.5 text-slate-500" /> Bloqué (Propriétaire/Travaux)
        </span>
      </div>

      {/* Main Multi-Property Multi-Day Timeline Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse select-none min-w-[900px]">
            {/* Header: Days row */}
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200">
                <th className="sticky left-0 z-20 bg-slate-100/95 w-56 sm:w-64 p-3 text-left border-r border-slate-200">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Logements ({visibleProperties.length})
                  </div>
                  <div className="text-[11px] text-slate-400 font-normal">Cliquez sur une case pour ajouter</div>
                </th>

                {days.map((d) => {
                  const iso = toISODateString(d);
                  const isToday = iso === '2026-08-27';
                  const weekend = isWeekend(d);
                  return (
                    <th
                      key={iso}
                      className={`p-2 text-center border-r border-slate-200 min-w-[54px] max-w-[64px] ${
                        isToday ? 'bg-indigo-50/80 font-bold text-indigo-900' : weekend ? 'bg-slate-100/60' : ''
                      }`}
                    >
                      <div className="text-[10px] uppercase font-semibold text-slate-400">{getDayOfWeekFr(d)}</div>
                      <div className={`text-xs font-bold ${isToday ? 'text-indigo-600' : 'text-slate-700'}`}>
                        {d.getDate()}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Body: Property rows */}
            <tbody className="divide-y divide-slate-100">
              {visibleProperties.map((property) => {
                const propReservations = reservations.filter(r => r.propertyId === property.id && r.status !== 'cancelled');
                const propBlocks = blockedDates.filter(b => b.propertyId === property.id);

                return (
                  <tr key={property.id} className="hover:bg-slate-50/50 transition group">
                    {/* Sticky Property Title Column */}
                    <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50/90 p-3 border-r border-slate-200 align-top">
                      <div className="flex items-start gap-2.5">
                        <img
                          src={property.photos[0]}
                          alt={property.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate" title={property.name}>
                            {property.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                            <span className="font-mono text-[10px] bg-slate-100 px-1 rounded">{property.code}</span>
                            <span>•</span>
                            <span>{property.bedrooms} ch.</span>
                            <span>•</span>
                            <span className="font-semibold text-indigo-600">{property.defaultBaseRate}€/n</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Timeline Cells for each day */}
                    {days.map((day) => {
                      const isoDate = toISODateString(day);
                      const weekend = isWeekend(day);
                      const dailyRate = weekend ? property.weekendRate : property.defaultBaseRate;

                      // Check if there is an active reservation covering this night
                      const matchingRes = propReservations.find(r => {
                        if (selectedChannelFilter !== 'all' && r.source !== selectedChannelFilter) return false;
                        return isoDate >= r.startDate && isoDate < r.endDate;
                      });

                      // Check if there is a blocked date
                      const matchingBlock = propBlocks.find(b => isoDate >= b.startDate && isoDate < b.endDate);

                      if (matchingRes) {
                        const isFirstDay = isoDate === matchingRes.startDate;
                        const isLastDayNight = isoDate === matchingRes.endDate; // night before checkout
                        const badge = getSourceBadge(matchingRes.source);

                        return (
                          <td
                            key={isoDate}
                            onClick={() => onSelectReservation(matchingRes)}
                            className={`p-0 border-r border-slate-200 cursor-pointer relative h-16 ${badge.bg} hover:brightness-105 transition`}
                            title={`Réservation ${badge.label}: ${matchingRes.guest.fullName} (${formatCurrency(matchingRes.financials.grossTotal)})`}
                          >
                            <div className="h-full w-full p-1 flex flex-col justify-between overflow-hidden">
                              {isFirstDay && (
                                <div className="text-[10px] font-bold leading-tight truncate text-white drop-shadow-xs">
                                  {matchingRes.guest.fullName}
                                </div>
                              )}
                              <div className="flex items-center justify-between text-[9px] text-white/90">
                                <span>{badge.label}</span>
                                <span>{matchingRes.numberOfGuests.adults}p</span>
                              </div>
                            </div>
                          </td>
                        );
                      }

                      if (matchingBlock) {
                        return (
                          <td
                            key={isoDate}
                            className="p-0 border-r border-slate-200 bg-slate-200/80 cursor-not-allowed relative h-16"
                            title={`Bloqué: ${matchingBlock.notes} (par ${matchingBlock.createdByName})`}
                          >
                            <div className="h-full w-full p-1 flex flex-col items-center justify-center text-slate-600 bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%,transparent_50%,#e2e8f0_50%,#e2e8f0_75%,transparent_75%,transparent)] bg-[size:10px_10px]">
                              <Lock className="w-3.5 h-3.5 text-slate-500" />
                              <span className="text-[9px] font-bold mt-0.5 truncate max-w-[45px]">Bloqué</span>
                            </div>
                          </td>
                        );
                      }

                      // Empty / Available cell
                      return (
                        <td
                          key={isoDate}
                          onClick={() => {
                            if (currentUser.role !== 'field_agent') {
                              onOpenReservationModal(property.id, isoDate);
                            }
                          }}
                          className={`p-1 border-r border-slate-200 cursor-pointer transition hover:bg-indigo-50/70 text-center align-middle h-16 ${
                            weekend ? 'bg-slate-50/40' : 'bg-white'
                          }`}
                          title={`Disponible : ${dailyRate}€/nuit. Cliquez pour réserver ou bloquer.`}
                        >
                          <div className="text-[10px] font-semibold text-slate-500 hover:text-indigo-600">
                            {dailyRate}€
                          </div>
                          <div className="text-[8px] text-slate-400 mt-1">Dispo</div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
