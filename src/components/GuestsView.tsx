import React, { useState } from 'react';
import { Reservation, ReservationGuest, UserSession } from '../types';
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  ShieldCheck, 
  MessageSquare, 
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/dateUtils';

interface GuestsViewProps {
  reservations: Reservation[];
  currentUser: UserSession;
}

export const GuestsView: React.FC<GuestsViewProps> = ({ reservations, currentUser }) => {
  const [search, setSearch] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<ReservationGuest | null>(null);
  const [guestNotes, setGuestNotes] = useState<{ [id: string]: string }>({});

  // Deduplicate guests from reservations
  const guestsMap = new Map<string, { guest: ReservationGuest; stays: Reservation[] }>();

  reservations.forEach(res => {
    const gid = res.guest.id || res.guest.email;
    if (!guestsMap.has(gid)) {
      guestsMap.set(gid, { guest: res.guest, stays: [] });
    }
    guestsMap.get(gid)!.stays.push(res);
  });

  const guestEntries = Array.from(guestsMap.values()).filter(({ guest }) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      guest.fullName.toLowerCase().includes(q) ||
      guest.email.toLowerCase().includes(q) ||
      guest.country.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">CRM Voyageurs & Fidélité ({guestEntries.length})</h2>
          </div>
          <p className="text-xs text-slate-500">
            Historique des séjours, statuts VIP, préférences et pièces d'identité vérifiées.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher voyageur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-indigo-500 w-64"
          />
        </div>
      </div>

      {/* Guests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {guestEntries.map(({ guest, stays }) => {
          const totalSpend = stays.reduce((sum, s) => sum + s.financials.grossTotal, 0);

          return (
            <div
              key={guest.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {/* Guest Profile Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {guest.avatar ? (
                      <img src={guest.avatar} alt="" className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                        {guest.fullName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                        <span>{guest.fullName}</span>
                        {guest.isVIP && (
                          <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                            VIP
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{guest.country}</span>
                      </p>
                    </div>
                  </div>

                  {guest.passportIdVerified && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-medium flex items-center gap-1" title="Passeport / CNI vérifié">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> ID Vérifié
                    </span>
                  )}
                </div>

                {/* Contact details */}
                <div className="space-y-1 text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{guest.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono">{guest.phone}</span>
                  </div>
                </div>

                {/* Lifetime spend & stays */}
                <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-100 text-xs text-slate-600 mb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Total Séjours</span>
                    <span className="font-bold text-slate-800">{stays.length + (guest.totalPastStays || 0)} séjour(s)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Total Dépenses</span>
                    <span className="font-bold text-indigo-600">{formatCurrency(totalSpend)}</span>
                  </div>
                </div>

                {guest.notes && (
                  <p className="text-[11px] text-slate-500 italic bg-amber-50/60 p-2 rounded border border-amber-100">
                    "{guest.notes}"
                  </p>
                )}
              </div>

              {/* Action */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => alert(`Envoi d'un message direct à ${guest.fullName} (${guest.email})...`)}
                  className="flex items-center gap-1 text-indigo-600 font-semibold hover:text-indigo-800"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Envoyer Message</span>
                </button>

                <span className="text-[11px] text-slate-400">
                  Dernier séjour : {formatDate(stays[0]?.startDate || '2026-08-28')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
