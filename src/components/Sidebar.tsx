import React from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  CalendarDays,
  Home,
  BookOpenCheck,
  Radio,
  Sparkles,
  Users,
  CheckCircle2,
  FileCode2,
  ShieldCheck,
  BarChart3,
  Settings,
  ChevronRight,
  ClipboardList,
  MessageSquare,
  DollarSign,
  UserCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  unreadTasksCount?: number;
  unreadMessagesCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  userRole,
  unreadTasksCount = 2,
  unreadMessagesCount = 1,
}) => {
  // Complete Navigation menu definition
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Tableau de Bord & KPIs',
      description: 'Vue d’ensemble et opérations du jour',
      icon: LayoutDashboard,
      roles: ['agency_admin', 'property_owner', 'co_host', 'platform_admin'],
      badge: null
    },
    {
      id: 'calendar',
      label: 'Calendrier Multi-Logements',
      description: 'Disponibilités, tarifs & réservations',
      icon: CalendarDays,
      roles: ['agency_admin', 'property_owner', 'co_host', 'platform_admin'],
      badge: null
    },
    {
      id: 'properties',
      label: 'Logements & Propriétés',
      description: 'Inventaire, équipements & prix',
      icon: Home,
      roles: ['agency_admin', 'property_owner', 'co_host', 'platform_admin'],
      badge: null
    },
    {
      id: 'reservations',
      label: 'Réservations & Séjours',
      description: 'Gestion des flux OTA & direct',
      icon: BookOpenCheck,
      roles: ['agency_admin', 'property_owner', 'co_host', 'platform_admin'],
      badge: null
    },
    {
      id: 'messages',
      label: 'Messagerie Voyageurs',
      description: 'Airbnb, Booking, Vrbo unifiés',
      icon: MessageSquare,
      roles: ['agency_admin', 'co_host', 'property_owner', 'platform_admin'],
      badge: unreadMessagesCount > 0 ? `${unreadMessagesCount} non lu` : null
    },
    {
      id: 'pricing_rules',
      label: 'Tarifs & Moteur ARI',
      description: 'Règles dynamiques & majorations',
      icon: DollarSign,
      roles: ['agency_admin', 'co_host', 'platform_admin'],
      badge: 'ARI 500j'
    },
    {
      id: 'channel_manager',
      label: 'Channel Manager & OTA',
      description: 'Airbnb, Booking, Vrbo, Expedia',
      icon: Radio,
      roles: ['agency_admin', 'co_host', 'platform_admin'],
      badge: '2-Way Sync'
    },
    {
      id: 'operations',
      label: 'Ménage & Opérations',
      description: 'Checklists terrain & check-in/out',
      icon: ClipboardList,
      roles: ['agency_admin', 'co_host', 'field_agent', 'platform_admin'],
      badge: unreadTasksCount > 0 ? `${unreadTasksCount} tâches` : null
    },
    {
      id: 'guests',
      label: 'CRM Voyageurs',
      description: 'Fiches clients, VIP & historique',
      icon: Users,
      roles: ['agency_admin', 'co_host', 'property_owner', 'platform_admin'],
      badge: null
    },
    {
      id: 'team',
      label: 'Équipe & Accès RBAC',
      description: 'Gestion des rôles & permissions',
      icon: UserCheck,
      roles: ['agency_admin', 'platform_admin'],
      badge: null
    },
    {
      id: 'ota_certification',
      label: 'Certification OTA & Sandbox',
      description: 'Banc de test officiel Partenaire',
      icon: CheckCircle2,
      roles: ['agency_admin', 'platform_admin'],
      badge: 'Tests OTA'
    },
    {
      id: 'architecture_docs',
      label: 'Spécifications 14 Étapes',
      description: 'Architecture & Conformité Juridique',
      icon: FileCode2,
      roles: ['agency_admin', 'property_owner', 'co_host', 'field_agent', 'platform_admin'],
      badge: '14 Phases'
    },
    {
      id: 'admin_support',
      label: 'Console SuperAdmin L3',
      description: 'Diagnostic, Queues, Idempotence',
      icon: ShieldCheck,
      roles: ['platform_admin'],
      badge: 'Support L3'
    },
    {
      id: 'analytics',
      label: 'Finances & Performance',
      description: 'ADR, RevPAR, Payouts propriétaires',
      icon: BarChart3,
      roles: ['agency_admin', 'property_owner', 'platform_admin'],
      badge: null
    },
    {
      id: 'settings_billing',
      label: 'Paramètres & Configuration',
      description: 'Webhooks, Stripe & coordonnées',
      icon: Settings,
      roles: ['agency_admin', 'platform_admin'],
      badge: null
    }
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-800">
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span>Navigation PMS SaaS</span>
          <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-1.5 py-0.5 rounded font-mono font-bold">
            v2.4 Enterprise
          </span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-link-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full group flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold shadow-md shadow-indigo-950/40'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
                <div className="truncate">
                  <p className="text-xs truncate">{item.label}</p>
                </div>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-indigo-300 border border-indigo-900/50'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info Box */}
      <div className="p-3 border-t border-slate-800">
        <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 text-xs">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold mb-1">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
            <span>Moteur Channel Actif</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            Idempotence 100% garantie. Webhooks sécurisés & Sync 2-Way conforme API OTA 2026.
          </p>
        </div>
      </div>
    </aside>
  );
};
