import React, { useState } from 'react';
import { FieldTask, Property, UserSession } from '../types';
import { formatDateShort } from '../utils/dateUtils';
import { 
  ClipboardList, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  Camera, 
  User, 
  Plus, 
  CheckSquare, 
  Square,
  Building,
  UploadCloud,
  FileCheck
} from 'lucide-react';

interface OperationsViewProps {
  tasks: FieldTask[];
  properties: Property[];
  currentUser: UserSession;
  onToggleChecklistItem: (taskId: string, checklistItemId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: FieldTask['status']) => void;
  onCreateTask: (task: Partial<FieldTask>) => void;
}

export const OperationsView: React.FC<OperationsViewProps> = ({
  tasks,
  properties,
  currentUser,
  onToggleChecklistItem,
  onUpdateTaskStatus,
  onCreateTask,
}) => {
  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTaskPropertyId, setNewTaskPropertyId] = useState(properties[0]?.id || '');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState<FieldTask['type']>('cleaning');
  const [newTaskDate, setNewTaskDate] = useState('2026-08-30');
  const [newTaskTime, setNewTaskTime] = useState('11:00');

  const filteredTasks = tasks.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (currentUser.role === 'field_agent' && t.assignedToAgentId !== currentUser.id) return false;
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prop = properties.find(p => p.id === newTaskPropertyId);
    if (!prop) return;

    onCreateTask({
      propertyId: prop.id,
      propertyName: prop.name,
      title: newTaskTitle || `Ménage & Inspection - ${prop.name}`,
      type: newTaskType,
      scheduledDate: newTaskDate,
      scheduledTime: newTaskTime,
      assignedToAgentId: currentUser.id,
      assignedToAgentName: currentUser.name,
      status: 'pending',
      checklist: [
        { id: 'nc1', label: 'Aération complète & désinfection surfaces', completed: false },
        { id: 'nc2', label: 'Remplacement parures de lits & serviettes fraîches', completed: false },
        { id: 'nc3', label: 'Nettoyage approfondi cuisine & sanitaires', completed: false },
        { id: 'nc4', label: 'Reconstitution kit d’accueil (Café, eau, savons)', completed: false },
        { id: 'nc5', label: 'Vérification fermeture fenêtres & code boîte à clés', completed: false },
      ],
      photosUploaded: [],
      estimatedDurationMinutes: 120,
    });

    setShowCreateModal(false);
    setNewTaskTitle('');
  };

  const getTaskTypeBadge = (type: FieldTask['type']) => {
    switch (type) {
      case 'cleaning':
        return { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'Ménage & Linge' };
      case 'check_in':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Accueil / Check-in' };
      case 'check_out_inspection':
        return { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Inspection Sortie' };
      case 'maintenance':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Maintenance / Travaux' };
      default:
        return { bg: 'bg-slate-50 text-slate-700 border-slate-200', label: type };
    }
  };

  return (
    <div className="space-y-6">
      {/* Operations Header Banner */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Missions Terrain, Ménage & Conciergerie ({filteredTasks.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Checklists opérationnelles, contrôles qualité avant arrivée voyageur et alertes incidents en temps réel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-700"
          >
            <option value="all">Toutes les missions</option>
            <option value="cleaning">Ménage & Linge</option>
            <option value="check_in">Accueils / Check-in</option>
            <option value="check_out_inspection">Inspections Sortie</option>
            <option value="maintenance">Maintenance</option>
          </select>

          <button
            onClick={() => setShowCreateModal(true)}
            id="btn-create-field-task"
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Planifier une mission</span>
          </button>
        </div>
      </div>

      {/* Tasks List / Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {filteredTasks.map((task) => {
          const typeBadge = getTaskTypeBadge(task.type);
          const completedItems = task.checklist.filter(c => c.completed).length;
          const totalItems = task.checklist.length;
          const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
          const isDone = task.status === 'completed' || task.status === 'verified';

          return (
            <div
              key={task.id}
              onClick={() => setSelectedTask(task)}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between group"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${typeBadge.bg}`}>
                    {typeBadge.label}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatDateShort(task.scheduledDate)} à {task.scheduledTime}</span>
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition mb-1 line-clamp-1">
                  {task.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium truncate mb-3">
                  {task.propertyName}
                </p>

                {/* Progress Bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                    <span>Avancement checklist :</span>
                    <span className="font-bold text-slate-800">{completedItems}/{totalItems} ({progressPercent}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        progressPercent === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                </div>

                {/* Checklist Preview */}
                <div className="space-y-1.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {task.checklist.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-start gap-2">
                      {item.completed ? (
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className={`text-[11px] truncate ${item.completed ? 'line-through text-slate-400' : ''}`}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                  {task.checklist.length > 3 && (
                    <p className="text-[10px] text-indigo-600 font-semibold pt-1">
                      + {task.checklist.length - 3} autres points de contrôle...
                    </p>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate max-w-[120px]">{task.assignedToAgentName}</span>
                </span>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-800'
                      : task.status === 'in_progress'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isDone ? 'Terminée' : task.status === 'in_progress' ? 'En cours' : 'À faire'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Execution Drawer / Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedTask.title}</h3>
                <p className="text-xs text-slate-500">{selectedTask.propertyName} • {selectedTask.scheduledDate}</p>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 my-4 text-xs">
              {/* Checklist items */}
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-2">Checklist de Conformité</span>
                <div className="space-y-2">
                  {selectedTask.checklist.map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition cursor-pointer ${
                        item.completed ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => {
                          onToggleChecklistItem(selectedTask.id, item.id);
                          // Update local copy
                          const updated = {
                            ...selectedTask,
                            checklist: selectedTask.checklist.map(c => c.id === item.id ? { ...c, completed: !c.completed } : c)
                          };
                          setSelectedTask(updated);
                        }}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span className={`font-medium ${item.completed ? 'line-through text-slate-400' : ''}`}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Photo Proof simulation */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800 block text-xs">Preuves Photos de Propreté</span>
                  <button
                    type="button"
                    onClick={() => alert("Simulation : Photo de l'état des lieux horodatée téléversée avec succès !")}
                    className="flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:text-indigo-800"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Prendre Photo</span>
                  </button>
                </div>
                {selectedTask.photosUploaded.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {selectedTask.photosUploaded.map((url, idx) => (
                      <img key={idx} src={url} alt="" className="w-16 h-16 rounded-lg object-cover border border-slate-300" />
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">Aucune photo téléversée pour l'instant.</p>
                )}
              </div>

              {/* Status Update Actions */}
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    onUpdateTaskStatus(selectedTask.id, 'completed');
                    setSelectedTask({ ...selectedTask, status: 'completed' });
                  }}
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-center transition"
                >
                  ✓ Valider Mission Terminée
                </button>
                <button
                  onClick={() => {
                    onUpdateTaskStatus(selectedTask.id, 'issue_reported');
                    setSelectedTask({ ...selectedTask, status: 'issue_reported' });
                  }}
                  className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-medium transition"
                >
                  Signaler un Incident
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plan New Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-base text-slate-900 mb-3">Planifier une Mission Terrain</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Logement concerné</label>
                <select
                  value={newTaskPropertyId}
                  onChange={(e) => setNewTaskPropertyId(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Type d'intervention</label>
                <select
                  value={newTaskType}
                  onChange={(e) => setNewTaskType(e.target.value as FieldTask['type'])}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white"
                >
                  <option value="cleaning">Ménage de départ & Renouvellement Linge</option>
                  <option value="check_in">Accueil personnalisé (Check-in)</option>
                  <option value="check_out_inspection">Inspection de sortie</option>
                  <option value="maintenance">Intervention Maintenance / Réparation</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Heure</label>
                  <input
                    type="time"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
