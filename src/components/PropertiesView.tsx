import React, { useState } from 'react';
import { Property, UserSession } from '../types';
import { formatCurrency } from '../utils/dateUtils';
import { 
  Building, 
  MapPin, 
  Users, 
  Bed, 
  Bath, 
  Maximize2, 
  Wifi, 
  Key, 
  Plus, 
  Edit3, 
  Radio, 
  ShieldCheck, 
  Sparkles,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

interface PropertiesViewProps {
  properties: Property[];
  currentUser: UserSession;
  onSaveProperty: (property: Property) => void;
  onOpenCreateProperty: () => void;
}

export const PropertiesView: React.FC<PropertiesViewProps> = ({
  properties,
  currentUser,
  onSaveProperty,
  onOpenCreateProperty,
}) => {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Property | null>(null);

  // Filter properties based on role
  const visibleProperties = properties.filter((prop) => {
    if (currentUser.role === 'property_owner' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(prop.id);
    }
    if (currentUser.role === 'co_host' && currentUser.assignedPropertyIds) {
      return currentUser.assignedPropertyIds.includes(prop.id);
    }
    return true;
  });

  const handleEditClick = (prop: Property) => {
    setSelectedProperty(prop);
    setFormData({ ...prop });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onSaveProperty(formData);
      setIsEditing(false);
      setSelectedProperty(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Parc Immobilier & Logements ({visibleProperties.length})</h2>
          <p className="text-xs text-slate-500">
            Gestion centralisée des unités, tarifs de base, frais de ménage, équipements et mapping OTA.
          </p>
        </div>

        {currentUser.role === 'agency_admin' && (
          <button
            onClick={onOpenCreateProperty}
            id="btn-add-new-property"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un logement</span>
          </button>
        )}
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleProperties.map((prop) => (
          <div
            key={prop.id}
            className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden hover:shadow-md transition flex flex-col group"
          >
            {/* Photo Header */}
            <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
              <img
                src={prop.photos[0]}
                alt={prop.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded">
                {prop.code}
              </div>
              <div className="absolute top-2.5 right-2.5 bg-indigo-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-xs">
                {prop.defaultBaseRate}€ <span className="text-[10px] font-normal">/ nuit</span>
              </div>
              <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
                {prop.otaMappings.airbnb && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white" title="Airbnb Synchro">Ab</span>
                )}
                {prop.otaMappings.booking && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white" title="Booking.com Synchro">Bk</span>
                )}
                {prop.otaMappings.vrbo && (
                  <span className="w-5 h-5 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white" title="Vrbo Synchro">Vr</span>
                )}
                {prop.otaMappings.expedia && (
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white" title="Expedia Synchro">Ex</span>
                )}
              </div>
            </div>

            {/* Property Body */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium mb-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{prop.address.city}, {prop.address.country}</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1 mb-2" title={prop.name}>
                  {prop.name}
                </h3>

                {/* Capacity & Specs */}
                <div className="grid grid-cols-4 gap-2 py-2 border-y border-slate-100 text-center text-xs text-slate-600 mb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Capacité</span>
                    <span className="font-semibold text-slate-800">{prop.maxGuests} pers.</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Chambres</span>
                    <span className="font-semibold text-slate-800">{prop.bedrooms} ch.</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Bains</span>
                    <span className="font-semibold text-slate-800">{prop.bathrooms} sdb</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Surface</span>
                    <span className="font-semibold text-slate-800">{prop.squareMeters} m²</span>
                  </div>
                </div>

                {/* Rates & Commission */}
                <div className="space-y-1 text-xs text-slate-600 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Tarif weekend :</span>
                    <span className="font-medium text-slate-800">{prop.weekendRate}€ / nuit</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Ménage de départ :</span>
                    <span className="font-medium text-slate-800">{prop.cleaningFee}€</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Commission Conciergerie :</span>
                    <span className="font-bold text-emerald-600">{prop.commissionRatePercent}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Propriétaire :</span>
                    <span className="font-medium text-slate-800 truncate max-w-[140px]">{prop.ownerName}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => handleEditClick(prop)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Détails & Tarifs</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Inspect Property Modal */}
      {isEditing && formData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-base text-slate-900">Configuration du Logement: {formData.name}</h3>
                <p className="text-xs text-slate-500">Paramètres tarifaires, codes d'accès et mapping des canaux OTA.</p>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nom du logement (PMS)</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Code Référence</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Prix Nuitée Base (€)</label>
                  <input
                    type="number"
                    value={formData.defaultBaseRate}
                    onChange={(e) => setFormData({ ...formData, defaultBaseRate: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Prix Nuitée Weekend (€)</label>
                  <input
                    type="number"
                    value={formData.weekendRate}
                    onChange={(e) => setFormData({ ...formData, weekendRate: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Frais de ménage (€)</label>
                  <input
                    type="number"
                    value={formData.cleaningFee}
                    onChange={(e) => setFormData({ ...formData, cleaningFee: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Caution Garantie (€)</label>
                  <input
                    type="number"
                    value={formData.securityDeposit}
                    onChange={(e) => setFormData({ ...formData, securityDeposit: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Commission Conciergerie (%)</label>
                  <input
                    type="number"
                    value={formData.commissionRatePercent}
                    onChange={(e) => setFormData({ ...formData, commissionRatePercent: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden text-emerald-600 font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Taxe de séjour (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.cityTaxPercent}
                    onChange={(e) => setFormData({ ...formData, cityTaxPercent: Number(e.target.value) })}
                    className="w-full border border-slate-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Access credentials */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs">Accès Voyageurs & WiFi</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-600 block mb-1">Code Boîte à Clés</label>
                    <input
                      type="text"
                      value={formData.keyBoxCode}
                      onChange={(e) => setFormData({ ...formData, keyBoxCode: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-1.5 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-600 block mb-1">Nom Réseau WiFi</label>
                    <input
                      type="text"
                      value={formData.wifiName}
                      onChange={(e) => setFormData({ ...formData, wifiName: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-1.5 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-600 block mb-1">Mot de Passe WiFi</label>
                    <input
                      type="text"
                      value={formData.wifiPassword}
                      onChange={(e) => setFormData({ ...formData, wifiPassword: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-1.5 bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* OTA Mapping Summary */}
              <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <span className="font-bold text-indigo-900 block text-xs mb-2">Identifiants de Synchronisation OTA</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="font-bold text-rose-600 block">Airbnb</span>
                    <span className="font-mono text-slate-600 truncate block">{formData.otaMappings.airbnb?.externalListingId || 'Non lié'}</span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="font-bold text-blue-700 block">Booking.com</span>
                    <span className="font-mono text-slate-600 truncate block">{formData.otaMappings.booking?.externalListingId || 'Non lié'}</span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="font-bold text-cyan-700 block">Vrbo</span>
                    <span className="font-mono text-slate-600 truncate block">{formData.otaMappings.vrbo?.externalListingId || 'Non lié'}</span>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="font-bold text-amber-700 block">Expedia</span>
                    <span className="font-mono text-slate-600 truncate block">{formData.otaMappings.expedia?.externalListingId || 'Non lié'}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
