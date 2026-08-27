import React, { useState } from 'react';
import { 
  FileCode2, 
  Layers, 
  Database, 
  ShieldCheck, 
  Radio, 
  Users, 
  Workflow, 
  Cpu, 
  Lock, 
  Server, 
  CheckCircle, 
  ChevronRight,
  BookOpen,
  ArrowRight,
  Zap,
  Award
} from 'lucide-react';

export const ArchitectureDocsView: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<number>(0);

  const phases = [
    {
      id: 0,
      title: '0. Cible Client & Proposition de Valeur',
      icon: Users,
      summary: 'Gestionnaires professionnels 5 à 50 logements (France & Europe)',
      content: {
        icp: 'Conciergeries et gestionnaires de locations courte durée (5 à 50 biens). Cible idéale : marché mature, volume suffisant pour rentabiliser le SaaS sans la friction commerciale des méga-comptes (>1000 lots).',
        differentiators: [
          'Interface ultra-épurée sans complexité inutile (anti-usine à gaz de Guesty/Hostaway)',
          'Synchronisation bidirectionnelle instantanée (<250ms) sans double booking',
          'Vues multi-rôles dédiées : Propriétaire (Revenus nets), Co-hôte (Messagerie/Check-in), Agent de ménage (Checklists mobiles horodatées)',
          'Module de certification OTA direct pour être validé par Airbnb, Booking et Vrbo dès le jour 1.'
        ],
        pricingModel: 'Abonnement par logement : 9€ à 15€ / logement / mois (ou commission 1.5% sur réservations directes sans frais OTA).'
      }
    },
    {
      id: 1,
      title: '1. Analyse Partenariats OTA & Certification',
      icon: Radio,
      summary: 'Airbnb, Booking.com, Vrbo, Expedia, Agoda',
      content: {
        platforms: [
          {
            name: 'Airbnb Preferred Software Partner',
            specs: 'OAuth 2.0 PKCE, Listing Management API, Availability & Pricing API, Instant Webhook ingestion sous 250ms, multi-account co-hosting support.'
          },
          {
            name: 'Booking.com Connectivity Partner',
            specs: 'B.XML & Content API, flux ARI (Availability, Rates, Inventory) sur 500 jours, gestion des plans tarifaires BAR & Non-Remboursable, PCI-DSS compliance.'
          },
          {
            name: 'Vrbo / Abritel Integration Central',
            specs: 'VRA V3 feeds, ventilation obligatoire des frais de ménage, caution et taxes de séjour, contrat de location PDF.'
          },
          {
            name: 'Expedia Partner Central (EPC)',
            specs: 'Product API, Booking Retrieval & Notification API, conformité parité tarifaire.'
          },
          {
            name: 'Agoda Homes & YCS Connectivity',
            specs: 'Two-way rate and calendar synchronization API.'
          }
        ]
      }
    },
    {
      id: 2,
      title: '2. Spécifications Produit (MVP vs V2)',
      icon: Layers,
      summary: 'Périmètre fonctionnel strict du Core PMS',
      content: {
        mvp: [
          'Multi-tenant Organizations avec isolation stricte des données par organization_id',
          'Gestion des Propriétés & Unités (photos, équipements, tarifs weekend, caution, frais de ménage)',
          'Master Calendrier interactif multi-logements avec overlay des prix et blocages',
          'Cycle de vie complet des réservations (Inquiry, Confirmed, Checked-in, Checked-out, Cancelled)',
          'CRM Voyageurs avec fiches d’identité vérifiées et historique séjours',
          'Missions terrain (Checklists ménage & inspection avec photos de propreté horodatées)',
          'Channel Manager Engine 2-Way (Airbnb, Booking, Vrbo) avec Idempotence et Queue BullMQ'
        ],
        outOfScopeV1: 'Ne pas intégrer en V1 : comptabilité analytique complexe, IA générative gadget, 25 OTA secondaires, fiscalité mondiale 80 pays.'
      }
    },
    {
      id: 3,
      title: '3. Architecture RBAC & 5 Rôles Utilisateurs',
      icon: ShieldCheck,
      summary: 'Conciergerie, Hôte, Co-hôte, Agent terrain, Support Admin',
      content: {
        roles: [
          {
            role: 'Conciergerie (Admin du compte)',
            perms: 'Accès complet aux logements, tarifs, commissions, équipe, passerelle OTA et facturation SaaS.'
          },
          {
            role: 'Hôte (Propriétaire du bien)',
            perms: 'Vue restreinte à ses biens. Consulte son calendrier, ses reversements nets, ses statistiques d’occupation et pose des blocages personnels.'
          },
          {
            role: 'Co-hôte Délégué',
            perms: 'Gestion opérationnelle des réservations, communication voyageurs et ajustements de prix encadrés.'
          },
          {
            role: 'Agent de Terrain / Ménage',
            perms: 'Interface mobile optimisée : planning des missions, checklists interactives, upload de photos et signalement d’incidents.'
          },
          {
            role: 'Platform SuperAdmin (Support L1/L2/L3)',
            perms: 'Outils de diagnostic plateforme, audit logs, rejeu des webhooks échoués, supervision de la file BullMQ et conformité de certification.'
          }
        ]
      }
    },
    {
      id: 4,
      title: '4. Modèle de Données (PostgreSQL ERD)',
      icon: Database,
      summary: 'Schéma relationnel optimisé avec index & contraintes',
      content: {
        tables: [
          'organizations (id, name, slug, plan, stripe_customer_id, created_at)',
          'users (id, organization_id, email, role, full_name, phone, avatar_url)',
          'properties (id, organization_id, owner_id, code, name, type, address_json, base_rate, weekend_rate, cleaning_fee, commission_rate)',
          'reservations (id, organization_id, property_id, confirmation_code, source, external_id, guest_json, start_date, end_date, gross_total, net_payout, status)',
          'blocked_dates (id, property_id, start_date, end_date, reason, notes, created_by)',
          'ota_mappings (id, property_id, ota_name, external_listing_id, external_room_id, sync_rates, sync_availability, status)',
          'webhook_events (id, ota, external_event_id, idempotency_key, payload_json, status, processing_time_ms, received_at)',
          'sync_jobs (id, property_id, target_ota, type, status, attempt, max_attempts, payload_summary, duration_ms)',
          'field_tasks (id, property_id, reservation_id, type, scheduled_date, scheduled_time, assigned_to_user_id, status, checklist_json)',
          'audit_logs (id, timestamp, actor_id, actor_name, action, entity_type, entity_id, details, ip_address)'
        ]
      }
    },
    {
      id: 5,
      title: '5. Moteur de Concurrence & Anti-Double Booking',
      icon: Zap,
      summary: 'Verrouillage pessimiste & Idempotence des événements',
      content: {
        workflow: [
          '1. Réception Webhook : Signature HMAC SHA-256 validée en mémoire (<5ms).',
          '2. Filtre Idempotence : Vérification de la clé unique (ex: abnb_evt_HM98217382). Si déjà reçue, renvoi instantané du 200 OK dédupliqué.',
          '3. Acquittement HTTP immédiat : Réponse HTTP 200 renvoyée à l’OTA en moins de 100ms.',
          '4. Push dans la file BullMQ (Redis) : Le Worker consomme le job.',
          '5. Transaction PostgreSQL avec Pessimistic Lock : SELECT * FROM properties WHERE id = :id FOR UPDATE.',
          '6. Vérification de collision : Si les dates sont libres, INSERT reservation et recalcul de la disponibilité.',
          '7. Déclenchement en chaîne des mises à jour sortantes : Envoi du blocage calendrier vers Booking.com, Vrbo et Expedia en parallèle.'
        ]
      }
    },
    {
      id: 6,
      title: '6. Sécurité, RGPD & PCI-DSS',
      icon: Lock,
      summary: 'Chiffrement AES-256, isolation tenant & tokenisation',
      content: {
        securityPoints: [
          'Chiffrement au repos (AES-256) pour tous les tokens OAuth OTA et secrets de webhook.',
          'Chiffrement en transit TLS 1.3 avec HSTS obligatoire.',
          'Isolation Multi-Tenant : Clause WHERE organization_id = :current_org injectée automatiquement au niveau du middleware ORM.',
          'Conformité RGPD : Export des données voyageur en 1 clic (JSON) et droit à l’oubli / anonymisation cryptographique.',
          'Pas de stockage des numéros de cartes de crédit : délégation complète à Stripe / OTA Virtual Cards tokenisées.'
        ]
      }
    },
    {
      id: 7,
      title: '7. Infrastructure & Observabilité 24/7',
      icon: Server,
      summary: 'AWS ECS / Cloud Run, PostgreSQL managé, Redis, OpenTelemetry',
      content: {
        stack: [
          'Frontend : React 19 + TypeScript + Vite + Tailwind CSS.',
          'Backend : NestJS / Express TypeScript modulaire.',
          'Database : PostgreSQL managé avec Connection Pooling (PgBouncer).',
          'Queue / Cache : Redis 7 + BullMQ pour les tâches d’arrière-plan.',
          'Observabilité : OpenTelemetry, Prometheus, Grafana & Logs d’audit immuables.',
          'Disaster Recovery : RPO < 5 minutes (WAL archiving) et RTO < 15 minutes testé trimestriellement.'
        ]
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Blueprint Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Dossier de Conception & Spécifications SaaS (14 Étapes PMS)
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Guide technique d'ingénierie et d'accréditation partenaire pour Airbnb, Booking, Vrbo, Expedia & Agoda.
          </p>
        </div>
        <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg border border-indigo-200">
          Spécification Version 2026.4
        </span>
      </div>

      {/* Main Layout: Left Navigation + Right Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Phase Selector */}
        <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] uppercase font-bold text-slate-400 px-2 tracking-wider">
            Sommaire de l'Architecture
          </span>
          {phases.map((phase) => {
            const Icon = phase.icon;
            const isSelected = selectedPhase === phase.id;

            return (
              <button
                key={phase.id}
                onClick={() => setSelectedPhase(phase.id)}
                className={`w-full text-left p-3 rounded-xl transition flex items-start gap-3 ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-white' : 'text-indigo-600'}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs truncate">{phase.title}</p>
                  <p className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                    {phase.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">{phases[selectedPhase].title}</h3>
            <p className="text-xs text-slate-500">{phases[selectedPhase].summary}</p>
          </div>

          {/* Phase 0: Target */}
          {selectedPhase === 0 && (
            <div className="space-y-4 text-xs text-slate-700">
              <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <strong className="text-indigo-900 block mb-1">Profil Client Cible (ICP) :</strong>
                <p>{phases[0].content.icp}</p>
              </div>

              <div>
                <strong className="text-slate-900 block mb-2 font-bold">Avantages Concurrentiels vs Guesty & Hostaway :</strong>
                <ul className="space-y-2">
                  {phases[0].content.differentiators?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <strong className="text-slate-900 block mb-1">Modèle Économique :</strong>
                <p>{phases[0].content.pricingModel}</p>
              </div>
            </div>
          )}

          {/* Phase 1: OTA Partners */}
          {selectedPhase === 1 && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Les démarches de partenariat et l’intégration de l’API se font en parallèle du développement du Core PMS.
              </p>
              <div className="space-y-3">
                {phases[1].content.platforms?.map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="text-indigo-900 text-xs block mb-1">{p.name}</strong>
                    <p className="text-slate-600">{p.specs}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Phase 2: MVP Features */}
          {selectedPhase === 2 && (
            <div className="space-y-4 text-xs text-slate-700">
              <div>
                <strong className="text-emerald-800 block mb-2 font-bold">Fonctionnalités Incluses dans le MVP (V1) :</strong>
                <div className="grid grid-cols-1 gap-2">
                  {phases[2].content.mvp?.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-emerald-50/50 rounded-lg border border-emerald-200 flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-900">
                <strong>Exclu du MVP (Évite l’effet usine à gaz) :</strong>
                <p className="mt-1">{phases[2].content.outOfScopeV1}</p>
              </div>
            </div>
          )}

          {/* Phase 3: RBAC Roles */}
          {selectedPhase === 3 && (
            <div className="space-y-3 text-xs">
              {phases[3].content.roles?.map((r, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900 block text-xs">{r.role}</span>
                  <p className="text-slate-600 mt-1">{r.perms}</p>
                </div>
              ))}
            </div>
          )}

          {/* Phase 4: Database ERD */}
          {selectedPhase === 4 && (
            <div className="space-y-3 text-xs">
              <span className="font-bold text-slate-900 block">Tables Principales du Schéma PostgreSQL :</span>
              <div className="space-y-1.5 font-mono text-[11px]">
                {phases[4].content.tables?.map((table, idx) => (
                  <div key={idx} className="p-2 bg-slate-900 text-slate-200 rounded-lg">
                    {table}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Phase 5: Concurrency & Anti-Double Booking */}
          {selectedPhase === 5 && (
            <div className="space-y-3 text-xs">
              <span className="font-bold text-slate-900 block">Flux de Synchronisation & Verrouillage Atomique :</span>
              <div className="space-y-2">
                {phases[5].content.workflow?.map((step, idx) => (
                  <div key={idx} className="p-2.5 bg-indigo-50/60 rounded-lg border border-indigo-200 text-indigo-950 font-medium">
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Phase 6: Security */}
          {selectedPhase === 6 && (
            <div className="space-y-3 text-xs">
              {phases[6].content.securityPoints?.map((pt, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">{pt}</span>
                </div>
              ))}
            </div>
          )}

          {/* Phase 7: Infrastructure */}
          {selectedPhase === 7 && (
            <div className="space-y-3 text-xs">
              {phases[7].content.stack?.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2">
                  <Server className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
