import React, { useState } from 'react';
import { MessageThread, MessageItem, Property, UserSession, OTAName } from '../types';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Search, 
  Filter, 
  CheckCheck, 
  Clock, 
  User, 
  Key, 
  Wifi, 
  Building2, 
  Calendar, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Bot
} from 'lucide-react';

interface MessagesViewProps {
  threads: MessageThread[];
  properties: Property[];
  currentUser: UserSession;
  onSendMessage: (threadId: string, content: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  threads,
  properties,
  currentUser,
  onSendMessage,
}) => {
  const [selectedThreadId, setSelectedThreadId] = useState<string>(threads[0]?.id || '');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  const [isAiDrafting, setIsAiDrafting] = useState<boolean>(false);

  const selectedThread = threads.find(t => t.id === selectedThreadId) || threads[0];
  const relatedProperty = properties.find(p => p.id === selectedThread?.propertyId);

  // Filter threads
  const filteredThreads = threads.filter(t => {
    if (sourceFilter !== 'all' && t.source !== sourceFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchGuest = t.guestName.toLowerCase().includes(q);
      const matchProp = t.propertyName.toLowerCase().includes(q);
      const matchCode = t.confirmationCode?.toLowerCase().includes(q);
      if (!matchGuest && !matchProp && !matchCode) return false;
    }
    return true;
  });

  const getSourceBadge = (source: OTAName) => {
    switch (source) {
      case 'airbnb':
        return { bg: 'bg-rose-100 text-rose-800 border-rose-200', label: 'Airbnb' };
      case 'booking':
        return { bg: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Booking' };
      case 'vrbo':
        return { bg: 'bg-cyan-100 text-cyan-800 border-cyan-200', label: 'Vrbo' };
      case 'expedia':
        return { bg: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Expedia' };
      default:
        return { bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: 'Direct' };
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && selectedThread) {
      onSendMessage(selectedThread.id, inputText.trim());
      setInputText('');
    }
  };

  // Quick message templates
  const applyTemplate = (type: 'access' | 'wifi' | 'checkout' | 'welcome') => {
    if (!relatedProperty || !selectedThread) return;
    switch (type) {
      case 'access':
        setInputText(`Bonjour ${selectedThread.guestName.split(' ')[0]} ! Voici les instructions d'accès pour votre arrivée à ${relatedProperty.name} : Le code de la boîte à clés sécurisée est ${relatedProperty.keyBoxCode}. L'entrée se fait à partir de ${relatedProperty.checkInTime}. N'hésitez pas si vous avez des questions !`);
        break;
      case 'wifi':
        setInputText(`Bonjour ${selectedThread.guestName.split(' ')[0]} ! Pour vous connecter au Wi-Fi haut débit de ${relatedProperty.name} : Nom du réseau : "${relatedProperty.wifiName}" | Mot de passe : "${relatedProperty.wifiPassword}". Très bon séjour !`);
        break;
      case 'checkout':
        setInputText(`Bonjour ${selectedThread.guestName.split(' ')[0]} ! Nous espérons que vous avez passé un excellent séjour. Pour rappel, le check-out est prévu pour ${relatedProperty.checkOutTime}. Merci de bien refermer les fenêtres et de déposer les clés dans la boîte.`);
        break;
      case 'welcome':
        setInputText(`Chère / Cher ${selectedThread.guestName}, toute l'équipe de conciergerie vous souhaite la bienvenue à Paris ! Nous restons à votre entière disposition pendant toute la durée de votre séjour.`);
        break;
    }
  };

  // AI draft simulation
  const handleAiDraft = () => {
    setIsAiDrafting(true);
    setTimeout(() => {
      if (selectedThread && relatedProperty) {
        setInputText(`Bonjour ${selectedThread.guestName.split(' ')[0]} ! Absolument, avec grand plaisir. Vous pouvez déposer vos bagages à l'appartement à 13h pendant que l'équipe finalise la préparation. Le code de la boîte à clés est ${relatedProperty.keyBoxCode}. Bienvenue !`);
      }
      setIsAiDrafting(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Messagerie Unifiée Multi-Canaux</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Boîte de réception synchronisée
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Communiquez avec vos voyageurs Airbnb, Booking.com et Vrbo depuis une interface unique avec réponses automatisées.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setSourceFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${sourceFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Tous ({threads.length})
            </button>
            <button
              onClick={() => setSourceFilter('airbnb')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${sourceFilter === 'airbnb' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Airbnb
            </button>
            <button
              onClick={() => setSourceFilter('booking')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${sourceFilter === 'booking' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Booking
            </button>
            <button
              onClick={() => setSourceFilter('vrbo')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${sourceFilter === 'vrbo' ? 'bg-cyan-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Vrbo
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Chat Layout */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Pane: Conversations List (4 cols) */}
        <div className="lg:col-span-4 border-r border-slate-200 flex flex-col">
          {/* Search box */}
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher voyageur ou logement..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Threads list */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Aucune conversation trouvée.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.id === selectedThread?.id;
                const badge = getSourceBadge(thread.source);
                return (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 transition ${
                      isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={thread.guestAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                        alt={thread.guestName}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                      />
                      <span className={`absolute -bottom-1 -right-1 text-[9px] font-bold px-1 rounded border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 truncate">{thread.guestName}</p>
                        <span className="text-[10px] text-slate-400">{thread.lastMessageTime}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 truncate font-medium">{thread.propertyName}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{thread.lastMessage}</p>
                    </div>

                    {thread.unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1 shrink-0"></span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Chat Details & Composer (8 cols) */}
        {selectedThread ? (
          <div className="lg:col-span-8 flex flex-col bg-slate-50/40">
            {/* Chat header */}
            <div className="p-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={selectedThread.guestAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={selectedThread.guestName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{selectedThread.guestName}</h3>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${getSourceBadge(selectedThread.source).bg}`}>
                      {getSourceBadge(selectedThread.source).label}
                    </span>
                    {selectedThread.guestCountry && (
                      <span className="text-[10px] text-slate-500">({selectedThread.guestCountry})</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {selectedThread.propertyName} • Résa #{selectedThread.confirmationCode} ({selectedThread.checkInDate} → {selectedThread.checkOutDate})
                  </p>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAiDraft}
                  disabled={isAiDrafting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition"
                  title="Générer une suggestion de réponse automatique avec IA"
                >
                  <Bot className={`w-3.5 h-3.5 text-indigo-600 ${isAiDrafting ? 'animate-spin' : ''}`} />
                  <span>{isAiDrafting ? 'Génération...' : 'Assistance IA'}</span>
                </button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {selectedThread.messages.map((msg) => {
                const isHost = msg.sender === 'host';
                const isSystem = msg.sender === 'system';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-2">
                      <span className="text-[11px] font-medium bg-slate-200/80 text-slate-600 px-3 py-1 rounded-full text-center max-w-md">
                        {msg.content}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isHost ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
                      <span>{msg.senderName}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div
                      className={`p-3.5 rounded-2xl max-w-lg text-xs leading-relaxed shadow-2xs ${
                        isHost
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {isHost && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                        <CheckCheck className="w-3 h-3 text-emerald-500" />
                        <span>Délivré via API {selectedThread.source.toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick response templates ribbon */}
            <div className="px-4 py-2 bg-slate-100/80 border-t border-slate-200/70 flex items-center gap-2 overflow-x-auto text-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Modèles :</span>
              <button
                onClick={() => applyTemplate('access')}
                className="px-2.5 py-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200 shrink-0 transition"
              >
                🔑 Code & Accès
              </button>
              <button
                onClick={() => applyTemplate('wifi')}
                className="px-2.5 py-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200 shrink-0 transition"
              >
                📶 Identifiants Wi-Fi
              </button>
              <button
                onClick={() => applyTemplate('checkout')}
                className="px-2.5 py-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200 shrink-0 transition"
              >
                👋 Rappel Check-out
              </button>
              <button
                onClick={() => applyTemplate('welcome')}
                className="px-2.5 py-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-medium border border-slate-200 shrink-0 transition"
              >
                ✨ Bienvenue
              </button>
            </div>

            {/* Composer Box */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Répondre à ${selectedThread.guestName} sur ${selectedThread.source}...`}
                rows={2}
                className="flex-1 p-3 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none bg-slate-50"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="h-12 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 transition shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Envoyer</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="lg:col-span-8 flex items-center justify-center p-12 text-slate-400 text-xs">
            Sélectionnez une conversation pour afficher les messages.
          </div>
        )}
      </div>
    </div>
  );
};
