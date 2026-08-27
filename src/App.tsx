import React, { useState } from 'react';
import { 
  Property, 
  Reservation, 
  BlockedDate, 
  OTAConnection, 
  WebhookLogEvent, 
  SyncJob, 
  SystemAuditLog, 
  FieldTask, 
  UserSession, 
  OTAName, 
  ReservationStatus,
  MessageThread,
  PricingRule,
  SaaSSettings
} from './types';
import { 
  initialUserSessions, 
  initialProperties, 
  initialReservations, 
  initialBlockedDates, 
  initialOTAConnections, 
  initialWebhookLogs, 
  initialSyncJobs, 
  initialAuditLogs, 
  initialFieldTasks, 
  initialCertificationRequirements,
  initialMessages,
  initialPricingRules,
  initialSaaSSettings
} from './mockData';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CalendarView } from './components/CalendarView';
import { PropertiesView } from './components/PropertiesView';
import { ReservationsView } from './components/ReservationsView';
import { MessagesView } from './components/MessagesView';
import { RatesAndAvailabilityView } from './components/RatesAndAvailabilityView';
import { ChannelManagerView } from './components/ChannelManagerView';
import { OperationsView } from './components/OperationsView';
import { GuestsView } from './components/GuestsView';
import { TeamView } from './components/TeamView';
import { OTACertificationView } from './components/OTACertificationView';
import { ArchitectureDocsView } from './components/ArchitectureDocsView';
import { AdminSupportView } from './components/AdminSupportView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  // Current user & RBAC session
  const [currentUser, setCurrentUser] = useState<UserSession>(initialUserSessions[0]);
  const [allUsers, setAllUsers] = useState<UserSession[]>(initialUserSessions);
  const [currentView, setCurrentView] = useState<string>('dashboard');

  // Core Data States
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(initialBlockedDates);
  const [otaConnections, setOtaConnections] = useState<OTAConnection[]>(initialOTAConnections);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLogEvent[]>(initialWebhookLogs);
  const [syncJobs, setSyncJobs] = useState<SyncJob[]>(initialSyncJobs);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>(initialAuditLogs);
  const [fieldTasks, setFieldTasks] = useState<FieldTask[]>(initialFieldTasks);
  const [certRequirements, setCertRequirements] = useState(initialCertificationRequirements);
  const [messages, setMessages] = useState<MessageThread[]>(initialMessages);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>(initialPricingRules);
  const [saasSettings, setSaasSettings] = useState<SaaSSettings>(initialSaaSSettings);

  // Global Creation Modals
  const [showCreateResModal, setShowCreateResModal] = useState<boolean>(false);
  const [showAddBlockModal, setShowAddBlockModal] = useState<boolean>(false);
  const [newResForm, setNewResForm] = useState({
    propertyId: initialProperties[0]?.id || '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    startDate: '2026-09-05',
    endDate: '2026-09-09',
    adults: 2,
    source: 'direct' as OTAName,
    nightlyRate: initialProperties[0]?.defaultBaseRate || 220,
  });

  const [newBlockForm, setNewBlockForm] = useState({
    propertyId: initialProperties[0]?.id || '',
    startDate: '2026-09-15',
    endDate: '2026-09-18',
    reason: 'maintenance' as 'maintenance' | 'owner_stay' | 'other',
    notes: 'Travaux de peinture & réfection annuelle',
  });

  // Global Notification Banner for Live Events
  const [liveToast, setLiveToast] = useState<{ message: string; type: 'info' | 'success' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setLiveToast({ message, type });
    setTimeout(() => {
      setLiveToast(null);
    }, 5000);
  };

  // Switch Active User Role
  const handleRoleChange = (user: UserSession) => {
    setCurrentUser(user);
    showToast(`Session active : ${user.name} (${user.role})`, 'info');

    // Role-based redirection if restricted
    if (user.role === 'field_agent') {
      setCurrentView('operations');
    }
  };

  // Add Blocked Dates (Personal stay or maintenance)
  const handleAddBlockedDate = (block: Omit<BlockedDate, 'id'>) => {
    const newBlock: BlockedDate = {
      ...block,
      id: `block_${Date.now()}`,
      createdByName: currentUser.name,
    };
    setBlockedDates(prev => [newBlock, ...prev]);

    const propertyName = properties.find(p => p.id === block.propertyId)?.name || 'Logement';

    // Push Sync Jobs to OTAs
    const newSyncJob: SyncJob = {
      id: `job_${Date.now()}`,
      propertyId: block.propertyId,
      propertyName,
      targetOta: 'airbnb',
      type: 'availability_push',
      status: 'success',
      attempt: 1,
      maxAttempts: 3,
      payloadSummary: `Dates bloquées (${block.startDate} -> ${block.endDate}) transmises à Airbnb, Booking & Vrbo`,
      createdAt: new Date().toISOString(),
      durationMs: 280,
    };
    setSyncJobs(prev => [newSyncJob, ...prev]);

    showToast(`Période bloquée avec succès. Calendriers synchronisés !`, 'success');
  };

  // Submit manual new reservation modal
  const handleCreateReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prop = properties.find(p => p.id === newResForm.propertyId) || properties[0];
    const start = new Date(newResForm.startDate);
    const end = new Date(newResForm.endDate);
    const nights = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    const nightlyTotal = nights * newResForm.nightlyRate;
    const cleaning = prop.cleaningFee;
    const cityTax = Math.round(nightlyTotal * 0.05);
    const grossTotal = nightlyTotal + cleaning + cityTax;
    const agencyComm = Math.round(grossTotal * (saasSettings.defaultAgencyCommissionPercent / 100));
    const ownerNet = grossTotal - agencyComm - cityTax;

    const created: Reservation = {
      id: `res_${Date.now()}`,
      propertyId: prop.id,
      propertyName: prop.name,
      confirmationCode: `HF-${Date.now().toString().slice(-6)}`,
      source: newResForm.source,
      guest: {
        id: `gst_${Date.now()}`,
        fullName: newResForm.guestName || 'Voyageur Direct',
        email: newResForm.guestEmail || 'client@example.com',
        phone: newResForm.guestPhone || '+33 6 00 00 00 00',
        country: 'France',
        isVIP: false,
        passportIdVerified: true,
        totalPastStays: 1
      },
      startDate: newResForm.startDate,
      endDate: newResForm.endDate,
      nights,
      numberOfGuests: { adults: newResForm.adults, children: 0, infants: 0, pets: 0 },
      financials: {
        nightlySubtotal: nightlyTotal,
        cleaningFee: cleaning,
        cityTax,
        serviceFee: 0,
        otaCommission: newResForm.source === 'direct' ? 0 : Math.round(grossTotal * 0.15),
        agencyCommission: agencyComm,
        ownerNetPayout: ownerNet,
        grossTotal,
        currency: 'EUR',
        paymentStatus: 'paid',
        securityDepositHeld: true
      },
      status: 'confirmed',
      checkInMethod: 'keybox',
      accessCode: prop.keyBoxCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setReservations(prev => [created, ...prev]);
    setShowCreateResModal(false);
    showToast(`Réservation ${created.confirmationCode} créée pour ${created.guest.fullName} !`, 'success');
  };

  // Submit manual block modal
  const handleCreateBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddBlockedDate({
      propertyId: newBlockForm.propertyId,
      startDate: newBlockForm.startDate,
      endDate: newBlockForm.endDate,
      reason: newBlockForm.reason,
      notes: newBlockForm.notes,
      createdById: currentUser.id,
      createdByName: currentUser.name
    });
    setShowAddBlockModal(false);
  };

  // Save/Update Property
  const handleSaveProperty = (updated: Property) => {
    setProperties(prev => prev.map(p => p.id === updated.id ? updated : p));
    showToast(`Logement "${updated.name}" mis à jour avec succès.`, 'success');
  };

  // Update Reservation Status
  const handleUpdateReservationStatus = (resId: string, status: ReservationStatus) => {
    setReservations(prev => prev.map(r => r.id === resId ? { ...r, status } : r));
    showToast(`Statut de la réservation mis à jour : ${status}`, 'success');
  };

  // Send Message in Unified Inbox
  const handleSendMessage = (threadId: string, content: string) => {
    setMessages(prev => prev.map(t => {
      if (t.id === threadId) {
        const newMsg = {
          id: `m_${Date.now()}`,
          threadId,
          sender: 'host' as const,
          senderName: currentUser.name,
          content,
          timestamp: 'À l’instant',
          source: t.source,
          isRead: true
        };
        return {
          ...t,
          lastMessage: content,
          lastMessageTime: 'À l’instant',
          messages: [...t.messages, newMsg]
        };
      }
      return t;
    }));
    showToast(`Message envoyé au voyageur via l'API OTA !`, 'success');
  };

  // Pricing Rule Handlers
  const handleSavePricingRule = (rule: PricingRule) => {
    setPricingRules(prev => [rule, ...prev]);
    showToast(`Règle tarifaire "${rule.name}" enregistrée et diffusée sur les OTA.`, 'success');
  };

  const handleDeletePricingRule = (ruleId: string) => {
    setPricingRules(prev => prev.filter(r => r.id !== ruleId));
    showToast(`Règle tarifaire supprimée.`, 'info');
  };

  const handlePushBulkRates = (propertyId: string, multiplierPercent: number, minStay: number, channels: OTAName[]) => {
    showToast(`Flux ARI envoyé : ${multiplierPercent > 0 ? '+' : ''}${multiplierPercent}% appliqué sur ${channels.join(', ')}`, 'success');
  };

  // User RBAC Handlers
  const handleAddUser = (newUser: UserSession) => {
    setAllUsers(prev => [...prev, newUser]);
    showToast(`Nouvel utilisateur ${newUser.name} créé avec le rôle ${newUser.role}.`, 'success');
  };

  const handleDeleteUser = (userId: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
    showToast(`Accès utilisateur révoqué.`, 'info');
  };

  // Toggle Auto-Sync
  const handleToggleAutoSync = (connId: string) => {
    setOtaConnections(prev => prev.map(c => c.id === connId ? { ...c, autoSyncEnabled: !c.autoSyncEnabled } : c));
  };

  // Trigger 2-Way Sync Engine Simulator
  const handleTriggerSync = () => {
    const newJob: SyncJob = {
      id: `job_${Date.now()}`,
      propertyId: 'all',
      propertyName: 'Tous les logements (Global)',
      targetOta: 'booking',
      type: 'rates_push',
      status: 'success',
      attempt: 1,
      maxAttempts: 3,
      payloadSummary: 'Sync complète ARI 500 jours (Tarifs, Séjours min, Restrictions)',
      createdAt: new Date().toISOString(),
      durationMs: 410,
    };
    setSyncJobs(prev => [newJob, ...prev]);

    setOtaConnections(prev => prev.map(c => ({
      ...c,
      lastSyncAt: new Date().toISOString(),
    })));

    showToast('Synchronisation 2-Way achevée avec succès sur tous les canaux OTA.', 'success');
  };

  // Simulate Inbound OTA Webhook
  const handleSimulateWebhook = (targetOta: OTAName = 'airbnb') => {
    const otaPrefix = targetOta === 'airbnb' ? 'abnb' : targetOta === 'booking' ? 'bkg' : 'vrbo';
    const fakeEventId = `${otaPrefix}_evt_${Math.floor(100000 + Math.random() * 900000)}`;
    const idempotencyKey = `idemp_${Date.now()}_${targetOta}`;

    const newLog: WebhookLogEvent = {
      id: `wh_${Date.now()}`,
      ota: targetOta,
      eventType: 'reservation.created',
      externalEventId: fakeEventId,
      idempotencyKey,
      payload: {
        listing_id: 'abnb_listing_7749102',
        check_in: '2026-09-08',
        check_out: '2026-09-12',
        guest_name: 'David Miller',
        payout_amount: 1120.00,
      },
      status: 'processed',
      retryCount: 0,
      processingTimeMs: Math.floor(35 + Math.random() * 30),
      receivedAt: new Date().toISOString(),
    };

    setWebhookLogs(prev => [newLog, ...prev]);

    const newReservation: Reservation = {
      id: `res_${Date.now()}`,
      propertyId: properties[0].id,
      propertyName: properties[0].name,
      confirmationCode: `${otaPrefix.toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`,
      source: targetOta,
      externalId: fakeEventId,
      guest: {
        id: `g_${Date.now()}`,
        fullName: 'David Miller',
        email: 'david.miller@example.com',
        phone: '+1 415 889 0192',
        country: 'États-Unis',
        isVIP: false,
        passportIdVerified: true,
        totalPastStays: 1,
      },
      startDate: '2026-09-08',
      endDate: '2026-09-12',
      nights: 4,
      numberOfGuests: { adults: 2, children: 0, infants: 0, pets: 0 },
      financials: {
        nightlySubtotal: 960,
        cleaningFee: 95,
        cityTax: 42,
        serviceFee: 30,
        otaCommission: 165,
        agencyCommission: 211,
        ownerNetPayout: 887,
        grossTotal: 1097,
        currency: 'EUR',
        paymentStatus: 'paid',
        securityDepositHeld: true,
      },
      status: 'confirmed',
      checkInMethod: 'keybox',
      accessCode: '7741',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setReservations(prev => [newReservation, ...prev]);
    showToast(`Webhook ${targetOta.toUpperCase()} reçu & validé par idempotence ! Réservation créée.`, 'success');
  };

  // Simulate Concurrency Collision & Double-Booking Prevention
  const handleSimulateConflict = () => {
    const conflictLog1: WebhookLogEvent = {
      id: `wh_conf_1_${Date.now()}`,
      ota: 'airbnb',
      eventType: 'reservation.created',
      externalEventId: `abnb_race_991`,
      idempotencyKey: `idemp_race_1`,
      payload: { dates: '2026-09-15 -> 2026-09-18' },
      status: 'processed',
      retryCount: 0,
      processingTimeMs: 24,
      receivedAt: new Date().toISOString(),
    };

    const conflictLog2: WebhookLogEvent = {
      id: `wh_conf_2_${Date.now()}`,
      ota: 'booking',
      eventType: 'reservation.created',
      externalEventId: `bkg_race_992`,
      idempotencyKey: `idemp_race_2`,
      payload: { dates: '2026-09-15 -> 2026-09-18' },
      status: 'conflict_detected',
      retryCount: 1,
      processingTimeMs: 18,
      receivedAt: new Date().toISOString(),
      errorMessage: 'Pessimistic lock acquired by thread 1. Request rejected with HTTP 409 Conflict.',
    };

    setWebhookLogs(prev => [conflictLog2, conflictLog1, ...prev]);
    showToast('Course critique évitée : Le verrou atomique a rejeté la 2ème réservation en collision !', 'warning');
  };

  // Replay Webhook Event
  const handleReplayWebhook = (webhookId: string) => {
    const log = webhookLogs.find(w => w.id === webhookId);
    if (log) {
      showToast(`Événement ${log.externalEventId} (${log.ota.toUpperCase()}) rejoué sans collision.`, 'success');
    }
  };

  // Toggle checklist item
  const handleToggleChecklistItem = (taskId: string, checklistItemId: string) => {
    setFieldTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          checklist: task.checklist.map(item => item.id === checklistItemId ? { ...item, completed: !item.completed } : item)
        };
      }
      return task;
    }));
  };

  // Update Field Task Status
  const handleUpdateTaskStatus = (taskId: string, status: FieldTask['status']) => {
    setFieldTasks(prev => prev.map(task => task.id === taskId ? { ...task, status } : task));
    showToast(`Statut de la mission mis à jour : ${status}`, 'success');
  };

  // Create Field Task
  const handleCreateTask = (taskData: Partial<FieldTask>) => {
    const newTask: FieldTask = {
      id: `task_${Date.now()}`,
      propertyId: taskData.propertyId || properties[0].id,
      propertyName: taskData.propertyName || properties[0].name,
      title: taskData.title || 'Mission de conciergerie',
      type: taskData.type || 'cleaning',
      scheduledDate: taskData.scheduledDate || '2026-08-30',
      scheduledTime: taskData.scheduledTime || '11:00',
      assignedToAgentId: taskData.assignedToAgentId || currentUser.id,
      assignedToAgentName: taskData.assignedToAgentName || currentUser.name,
      status: 'pending',
      checklist: taskData.checklist || [],
      photosUploaded: [],
      estimatedDurationMinutes: taskData.estimatedDurationMinutes || 90,
    };

    setFieldTasks(prev => [newTask, ...prev]);
    showToast(`Nouvelle mission terrain planifiée !`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        onSwitchUser={handleRoleChange}
        otaConnections={otaConnections}
        onTriggerSync={handleTriggerSync}
        onSimulateWebhook={() => handleSimulateWebhook('airbnb')}
        onSimulateConflict={handleSimulateConflict}
        webhookLogs={webhookLogs}
        activeTab={currentView}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Navigation */}
        <Sidebar
          activeTab={currentView}
          setActiveTab={setCurrentView}
          userRole={currentUser.role}
          unreadTasksCount={fieldTasks.filter(t => t.status !== 'completed').length}
          unreadMessagesCount={messages.filter(m => m.unreadCount > 0).length}
        />

        {/* Center Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Live Toast Message */}
            {liveToast && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-lg transition-all animate-in slide-in-from-top-2 duration-300 ${
                  liveToast.type === 'success'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : liveToast.type === 'warning'
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-indigo-600 text-white border-indigo-500'
                }`}
              >
                <span>{liveToast.message}</span>
                <button onClick={() => setLiveToast(null)} className="text-white/80 hover:text-white pl-3">
                  ✕
                </button>
              </div>
            )}

            {/* ROUTING VIEWS */}
            {currentView === 'dashboard' && (
              <DashboardView
                properties={properties}
                reservations={reservations}
                otaConnections={otaConnections}
                fieldTasks={fieldTasks}
                syncJobs={syncJobs}
                webhookLogs={webhookLogs}
                currentUser={currentUser}
                onNavigate={setCurrentView}
                onOpenCreateReservation={() => setShowCreateResModal(true)}
                onOpenAddBlock={() => setShowAddBlockModal(true)}
                onTriggerSync={handleTriggerSync}
                onSimulateWebhook={() => handleSimulateWebhook('airbnb')}
                onUpdateReservationStatus={handleUpdateReservationStatus}
              />
            )}

            {currentView === 'calendar' && (
              <CalendarView
                properties={properties}
                reservations={reservations}
                blockedDates={blockedDates}
                currentUser={currentUser}
                onOpenReservationModal={(propId, date) => {
                  if (propId) setNewResForm(prev => ({ ...prev, propertyId: propId, startDate: date || prev.startDate }));
                  setShowCreateResModal(true);
                }}
                onOpenBlockModal={(propId, date) => {
                  if (propId) setNewBlockForm(prev => ({ ...prev, propertyId: propId, startDate: date || prev.startDate }));
                  setShowAddBlockModal(true);
                }}
                onSelectReservation={(res) => {
                  setCurrentView('reservations');
                }}
              />
            )}

            {currentView === 'properties' && (
              <PropertiesView
                properties={properties}
                currentUser={currentUser}
                onSaveProperty={handleSaveProperty}
              />
            )}

            {currentView === 'reservations' && (
              <ReservationsView
                reservations={reservations}
                properties={properties}
                currentUser={currentUser}
                onUpdateStatus={handleUpdateReservationStatus}
                onSelectReservation={() => {}}
              />
            )}

            {currentView === 'messages' && (
              <MessagesView
                threads={messages}
                properties={properties}
                currentUser={currentUser}
                onSendMessage={handleSendMessage}
              />
            )}

            {currentView === 'pricing_rules' && (
              <RatesAndAvailabilityView
                properties={properties}
                pricingRules={pricingRules}
                currentUser={currentUser}
                onSavePricingRule={handleSavePricingRule}
                onDeletePricingRule={handleDeletePricingRule}
                onPushBulkRates={handlePushBulkRates}
              />
            )}

            {currentView === 'channel_manager' && (
              <ChannelManagerView
                otaConnections={otaConnections}
                properties={properties}
                webhookLogs={webhookLogs}
                syncJobs={syncJobs}
                onTriggerSync={handleTriggerSync}
                onSimulateWebhook={handleSimulateWebhook}
                onSimulateConflict={handleSimulateConflict}
                onToggleAutoSync={handleToggleAutoSync}
              />
            )}

            {currentView === 'operations' && (
              <OperationsView
                tasks={fieldTasks}
                properties={properties}
                currentUser={currentUser}
                onToggleChecklistItem={handleToggleChecklistItem}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onCreateTask={handleCreateTask}
              />
            )}

            {currentView === 'guests' && (
              <GuestsView
                reservations={reservations}
                currentUser={currentUser}
              />
            )}

            {currentView === 'team' && (
              <TeamView
                users={allUsers}
                properties={properties}
                currentUser={currentUser}
                onAddUser={handleAddUser}
                onDeleteUser={handleDeleteUser}
              />
            )}

            {currentView === 'ota_certification' && (
              <OTACertificationView
                requirements={certRequirements}
              />
            )}

            {currentView === 'architecture_docs' && (
              <ArchitectureDocsView />
            )}

            {currentView === 'analytics' && (
              <AnalyticsView
                reservations={reservations}
                properties={properties}
                currentUser={currentUser}
              />
            )}

            {currentView === 'admin_support' && (
              <AdminSupportView
                auditLogs={auditLogs}
                webhookLogs={webhookLogs}
                syncJobs={syncJobs}
                currentUser={currentUser}
                onReplayWebhook={handleReplayWebhook}
              />
            )}

            {currentView === 'settings_billing' && (
              <SettingsView
                settings={saasSettings}
                currentUser={currentUser}
                onSaveSettings={(s) => {
                  setSaasSettings(s);
                  showToast('Paramètres mis à jour avec succès !', 'success');
                }}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modal: Create Manual Reservation */}
      {showCreateResModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">Créer une Réservation Directe / Manuelle</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enregistrez une réservation téléphonique, par email ou via votre site web direct.
            </p>

            <form onSubmit={handleCreateReservationSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Logement</label>
                <select
                  value={newResForm.propertyId}
                  onChange={(e) => {
                    const p = properties.find(prop => prop.id === e.target.value);
                    setNewResForm({ 
                      ...newResForm, 
                      propertyId: e.target.value,
                      nightlyRate: p?.defaultBaseRate || 220
                    });
                  }}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.defaultBaseRate}€/nuit)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nom du Voyageur</label>
                  <input
                    type="text"
                    required
                    value={newResForm.guestName}
                    onChange={(e) => setNewResForm({ ...newResForm, guestName: e.target.value })}
                    placeholder="Jean-Pierre Martin"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newResForm.guestEmail}
                    onChange={(e) => setNewResForm({ ...newResForm, guestEmail: e.target.value })}
                    placeholder="jeanpierre@example.com"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date d'Arrivée</label>
                  <input
                    type="date"
                    required
                    value={newResForm.startDate}
                    onChange={(e) => setNewResForm({ ...newResForm, startDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date de Départ</label>
                  <input
                    type="date"
                    required
                    value={newResForm.endDate}
                    onChange={(e) => setNewResForm({ ...newResForm, endDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Voyageurs</label>
                  <input
                    type="number"
                    min="1"
                    value={newResForm.adults}
                    onChange={(e) => setNewResForm({ ...newResForm, adults: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif / Nuit (€)</label>
                  <input
                    type="number"
                    value={newResForm.nightlyRate}
                    onChange={(e) => setNewResForm({ ...newResForm, nightlyRate: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Canal</label>
                  <select
                    value={newResForm.source}
                    onChange={(e) => setNewResForm({ ...newResForm, source: e.target.value as OTAName })}
                    className="w-full text-xs px-2.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    <option value="direct">Direct</option>
                    <option value="airbnb">Airbnb</option>
                    <option value="booking">Booking</option>
                    <option value="vrbo">Vrbo</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateResModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
                >
                  Enregistrer & Bloquer les dates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Blocked Dates */}
      {showAddBlockModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <h3 className="text-base font-bold text-slate-900 mb-1">Poser un Blocage de Dates</h3>
            <p className="text-xs text-slate-500 mb-4">
              Bloquez le calendrier pour des travaux, un séjour propriétaire ou une maintenance.
            </p>

            <form onSubmit={handleCreateBlockSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Logement</label>
                <select
                  value={newBlockForm.propertyId}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, propertyId: e.target.value })}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date Début</label>
                  <input
                    type="date"
                    required
                    value={newBlockForm.startDate}
                    onChange={(e) => setNewBlockForm({ ...newBlockForm, startDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date Fin</label>
                  <input
                    type="date"
                    required
                    value={newBlockForm.endDate}
                    onChange={(e) => setNewBlockForm({ ...newBlockForm, endDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Motif du Blocage</label>
                <select
                  value={newBlockForm.reason}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, reason: e.target.value as any })}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                >
                  <option value="maintenance">Maintenance / Travaux</option>
                  <option value="owner_stay">Séjour Propriétaire (Usage personnel)</option>
                  <option value="other">Autre motif de fermeture</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Détails</label>
                <input
                  type="text"
                  value={newBlockForm.notes}
                  onChange={(e) => setNewBlockForm({ ...newBlockForm, notes: e.target.value })}
                  placeholder="Ex: Remplacement chauffe-eau"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBlockModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
                >
                  Bloquer & Synchroniser OTA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
