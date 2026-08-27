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
  ReservationStatus 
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
  initialCertificationRequirements 
} from './mockData';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CalendarView } from './components/CalendarView';
import { PropertiesView } from './components/PropertiesView';
import { ReservationsView } from './components/ReservationsView';
import { ChannelManagerView } from './components/ChannelManagerView';
import { OperationsView } from './components/OperationsView';
import { GuestsView } from './components/GuestsView';
import { OTACertificationView } from './components/OTACertificationView';
import { ArchitectureDocsView } from './components/ArchitectureDocsView';
import { AdminSupportView } from './components/AdminSupportView';
import { AnalyticsView } from './components/AnalyticsView';

export default function App() {
  // Current user & RBAC session
  const [currentUser, setCurrentUser] = useState<UserSession>(initialUserSessions[0]);
  const [currentView, setCurrentView] = useState<string>('calendar');

  // Application Data States
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(initialBlockedDates);
  const [otaConnections, setOtaConnections] = useState<OTAConnection[]>(initialOTAConnections);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLogEvent[]>(initialWebhookLogs);
  const [syncJobs, setSyncJobs] = useState<SyncJob[]>(initialSyncJobs);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>(initialAuditLogs);
  const [fieldTasks, setFieldTasks] = useState<FieldTask[]>(initialFieldTasks);
  const [certRequirements, setCertRequirements] = useState(initialCertificationRequirements);

  // Global Notification Banner for Live Events
  const [liveToast, setLiveToast] = useState<{ message: string; type: 'info' | 'success' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setLiveToast({ message, type });
    setTimeout(() => {
      setLiveToast(null);
    }, 5000);
  };

  // Switch Active User Role
  const handleRoleChange = (userId: string) => {
    const user = initialUserSessions.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      showToast(`Rôle basculé vers : ${user.name} (${user.role})`, 'info');

      // If user has restricted access, redirect them to safe default view
      if (user.role === 'field_agent') {
        setCurrentView('operations');
      } else if (user.role === 'property_owner') {
        setCurrentView('calendar');
      }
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

    // Add Audit Log
    const newAudit: SystemAuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'BLOCKED_DATES_CREATED',
      entityType: 'property',
      entityId: block.propertyId,
      details: `Période bloquée (${block.startDate} au ${block.endDate}) pour motif: ${block.reason}`,
      ipAddress: '192.168.1.45',
    };
    setAuditLogs(prev => [newAudit, ...prev]);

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
      payloadSummary: `Dates bloquées (${block.startDate} -> ${block.endDate}) poussées sur Airbnb, Booking & Vrbo`,
      createdAt: new Date().toISOString(),
      durationMs: 280,
    };
    setSyncJobs(prev => [newSyncJob, ...prev]);

    showToast(`Période bloquée avec succès. Calendriers OTA mis à jour !`, 'success');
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

    // Update connection lastSyncAt
    setOtaConnections(prev => prev.map(c => ({
      ...c,
      lastSyncAt: new Date().toISOString(),
    })));

    showToast('Synchronisation bidirectionnelle 2-Way achevée avec succès sur tous les canaux OTA.', 'success');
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

    // Create Reservation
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
    showToast(`Webhook ${targetOta.toUpperCase()} reçu et validé par idempotence ! Nouvelle réservation confirmée.`, 'success');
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
      errorMessage: 'Pessimistic lock acquired by thread 1. Request rejected with HTTP 409 Conflict to protect inventory integrity.',
    };

    setWebhookLogs(prev => [conflictLog2, conflictLog1, ...prev]);
    showToast('Simulation de course critique exécutée : Le verrouillage PostgreSQL a rejeté la 2ème réservation en collision !', 'warning');
  };

  // Replay Webhook Event
  const handleReplayWebhook = (webhookId: string) => {
    const log = webhookLogs.find(w => w.id === webhookId);
    if (log) {
      showToast(`Événement ${log.externalEventId} (${log.ota.toUpperCase()}) rejoué avec succès sans altérer l'idempotence.`, 'success');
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
    showToast(`Nouvelle mission terrain planifiée avec succès !`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        allUsers={initialUserSessions}
        onRoleChange={handleRoleChange}
        otaConnections={otaConnections}
        activeView={currentView}
        onNavigate={setCurrentView}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Navigation */}
        <Sidebar
          currentView={currentView}
          onNavigate={setCurrentView}
          currentUser={currentUser}
          reservationCount={reservations.length}
          taskCount={fieldTasks.filter(t => t.status !== 'completed').length}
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

            {/* VIEW ROUTING */}
            {currentView === 'calendar' && (
              <CalendarView
                properties={properties}
                reservations={reservations}
                blockedDates={blockedDates}
                currentUser={currentUser}
                onAddBlockedDate={handleAddBlockedDate}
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
                onSelectReservation={(res) => {}}
              />
            )}

            {currentView === 'channels' && (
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
          </div>
        </main>
      </div>
    </div>
  );
}
