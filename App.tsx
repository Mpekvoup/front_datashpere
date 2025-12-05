import React, { useState } from 'react';
import { analyzeTicket } from './services/geminiService';
import { Ticket, TicketStatus, Priority } from './types';
import { Icons, SAMPLE_TICKETS } from './constants';
import { Dashboard } from './components/Dashboard';

// Helper to generate IDs
const generateId = () => `TKT-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;

function App() {
  const [activeTab, setActiveTab] = useState<'monitor' | 'dashboard'>('monitor');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const simulateIncomingTicket = async () => {
    setIsSimulating(true);
    // Pick random scenario
    const sample = SAMPLE_TICKETS[Math.floor(Math.random() * SAMPLE_TICKETS.length)];
    
    // Create skeleton ticket
    const newTicket: Ticket = {
      id: generateId(),
      source: sample.source as any,
      content: sample.text,
      timestamp: new Date(),
      status: TicketStatus.PROCESSING,
    };

    // Add to state immediately (showing "Processing")
    setTickets(prev => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id); // Auto-select to show the AI working

    try {
      // Call Backend API (Mocked in services/geminiService.ts)
      const analysis = await analyzeTicket(sample.text);
      
      // Update ticket with AI results
      setTickets(prev => prev.map(t => {
        if (t.id === newTicket.id) {
          return {
            ...t,
            ...analysis,
            status: analysis.isAutoResolvable ? TicketStatus.RESOLVED : TicketStatus.OPEN
          };
        }
        return t;
      }));
    } catch (err) {
      console.error("Analysis Failed", err);
    } finally {
      setIsSimulating(false);
    }
  };

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  // Stats for the sidebar
  const openCount = tickets.filter(t => t.status === TicketStatus.OPEN || t.status === TicketStatus.NEW).length;

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 font-sans overflow-hidden">
        
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-700 flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
             <Icons.Zap />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">AI HelpDesk</h1>
            <p className="text-xs text-slate-400">Frontend Template</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('monitor')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'monitor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Icons.Inbox />
            <span>Live Monitor</span>
            {openCount > 0 && <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{openCount}</span>}
          </button>

          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Icons.BarChart />
            <span>Analytics</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
           <div className="bg-slate-800 rounded-lg p-3">
             <p className="text-xs text-slate-400 mb-1">System Status</p>
             <div className="flex items-center space-x-2">
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
               <span className="text-sm font-medium">Backend Connected</span>
             </div>
             <p className="text-xs text-slate-500 mt-2">Mode: Template / Mock</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center space-x-4">
             <h2 className="text-xl font-semibold text-gray-800">
               {activeTab === 'monitor' ? 'Live Ticket Routing' : 'Performance Overview'}
             </h2>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={simulateIncomingTicket}
              disabled={isSimulating}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all
                ${isSimulating ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'}
              `}
            >
              {isSimulating ? (
                 <Icons.RefreshCw />
              ) : (
                 <Icons.Send />
              )}
              <span>{isSimulating ? 'Processing...' : 'Simulate Incoming Ticket'}</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-gray-50 relative">
          
          {activeTab === 'dashboard' ? (
             <Dashboard tickets={tickets} />
          ) : (
            <div className="flex h-full">
              {/* Ticket List Column */}
              <div className="w-1/3 border-r border-gray-200 bg-white flex flex-col h-full">
                 <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <input type="text" placeholder="Search tickets..." className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                 </div>
                 <div className="flex-1 overflow-y-auto">
                    {tickets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 text-gray-400 mt-10">
                           <Icons.Inbox />
                           <p className="mt-2 text-sm">No tickets yet.</p>
                           <p className="text-xs">Click "Simulate" to test backend integration.</p>
                        </div>
                    ) : (
                      tickets.map(ticket => (
                        <div 
                          key={ticket.id}
                          onClick={() => setSelectedTicketId(ticket.id)}
                          className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedTicketId === ticket.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'border-l-4 border-l-transparent'}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                             <span className="text-xs font-mono text-gray-500">#{ticket.id}</span>
                             <span className="text-xs text-gray-400">{ticket.timestamp.toLocaleTimeString()}</span>
                          </div>
                          <h4 className="text-sm font-semibold text-gray-900 line-clamp-1 mb-1">
                            {ticket.category || 'Unclassified'}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-2 mb-2">{ticket.content}</p>
                          <div className="flex items-center gap-2">
                             <Badge status={ticket.status} />
                             {ticket.priority && <PriorityBadge priority={ticket.priority} />}
                             {ticket.language && (
                               <span className="text-[10px] uppercase font-bold text-gray-400 border border-gray-200 px-1 rounded">
                                 {ticket.language}
                               </span>
                             )}
                          </div>
                        </div>
                      ))
                    )}
                 </div>
              </div>

              {/* Ticket Detail Column */}
              <div className="flex-1 bg-gray-50 overflow-y-auto p-6">
                {selectedTicket ? (
                  <div className="max-w-4xl mx-auto space-y-6">
                    
                    {/* AI Analysis Card */}
                    {selectedTicket.status === TicketStatus.PROCESSING ? (
                        <div className="bg-white rounded-xl shadow-sm p-8 flex flex-col items-center justify-center h-64 animate-pulse">
                           <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                           <h3 className="text-lg font-medium text-gray-700">Analyzing Ticket...</h3>
                           <p className="text-gray-400 text-sm mt-2">Waiting for backend response</p>
                        </div>
                    ) : (
                        <>
                        {/* Summary Header */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                           <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white flex justify-between items-start">
                              <div>
                                 <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-2xl font-bold">{selectedTicket.category}</h2>
                                    <PriorityBadge priority={selectedTicket.priority || Priority.MEDIUM} inverse />
                                 </div>
                                 <p className="opacity-80 text-sm flex items-center gap-2">
                                    <span>Routed to: <span className="font-semibold text-white">{selectedTicket.department}</span></span>
                                    <span>•</span>
                                    <span>Source: {selectedTicket.source}</span>
                                 </p>
                              </div>
                              <div className="text-right">
                                 <div className="text-3xl font-bold text-emerald-400">{selectedTicket.confidenceScore}%</div>
                                 <div className="text-xs opacity-60">AI Confidence</div>
                              </div>
                           </div>
                           
                           <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                 <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Issue Summary (AI Generated)</h4>
                                 <p className="text-gray-800 font-medium leading-relaxed">
                                    {selectedTicket.summary}
                                 </p>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                                 <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Original Request</h4>
                                 <p className="text-gray-600 text-sm italic">
                                   "{selectedTicket.content}"
                                 </p>
                              </div>
                           </div>
                        </div>

                        {/* Action Area */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                           <div className="lg:col-span-2 space-y-6">
                              {/* Suggested Reply */}
                              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative">
                                 <div className="absolute top-4 right-4 bg-blue-50 text-blue-600 text-xs font-bold px-2 py-1 rounded flex items-center">
                                    <span className="mr-1">✨</span> AI Drafted
                                 </div>
                                 <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                    <Icons.MessageSquare />
                                    <span className="ml-2">Suggested Response</span>
                                 </h3>
                                 <textarea 
                                    readOnly 
                                    className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    value={selectedTicket.suggestedReply}
                                 />
                                 <div className="mt-4 flex gap-3">
                                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm shadow-blue-200">
                                       Approve & Send
                                    </button>
                                    <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
                                       Edit Response
                                    </button>
                                 </div>
                              </div>
                           </div>

                           <div className="space-y-6">
                              {/* Automation Status */}
                              <div className={`rounded-xl shadow-sm border p-6 ${selectedTicket.isAutoResolved ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
                                 <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${selectedTicket.isAutoResolved ? 'text-green-800' : 'text-orange-800'}`}>
                                    Automation Status
                                 </h3>
                                 <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full ${selectedTicket.isAutoResolved ? 'bg-green-200 text-green-700' : 'bg-orange-200 text-orange-700'}`}>
                                       {selectedTicket.isAutoResolved ? <Icons.CheckCircle /> : <Icons.AlertTriangle />}
                                    </div>
                                    <div>
                                       <p className={`font-bold ${selectedTicket.isAutoResolved ? 'text-green-900' : 'text-orange-900'}`}>
                                          {selectedTicket.isAutoResolved ? 'Auto-Resolved' : 'Needs Review'}
                                       </p>
                                       <p className={`text-xs ${selectedTicket.isAutoResolved ? 'text-green-700' : 'text-orange-700'}`}>
                                          {selectedTicket.isAutoResolved ? 'No human action required.' : 'Escalated to L2 agent.'}
                                       </p>
                                    </div>
                                 </div>
                              </div>

                              {/* Details Panel */}
                              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                 <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Meta Data</h3>
                                 <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                       <span className="text-gray-500">Language</span>
                                       <span className="font-medium">{selectedTicket.language === 'kk' ? 'Kazakh' : selectedTicket.language === 'ru' ? 'Russian' : 'English'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                       <span className="text-gray-500">Department</span>
                                       <span className="font-medium">{selectedTicket.department}</span>
                                    </div>
                                    <div className="flex justify-between">
                                       <span className="text-gray-500">SLA Timer</span>
                                       <span className="font-medium text-green-600">On Track</span>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                        </>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                     <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                        <Icons.Inbox />
                     </div>
                     <p>Select a ticket to view analysis details</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// UI Components
const Badge = ({ status }: { status: TicketStatus }) => {
  const styles = {
    [TicketStatus.NEW]: "bg-blue-100 text-blue-800",
    [TicketStatus.PROCESSING]: "bg-gray-100 text-gray-800 animate-pulse",
    [TicketStatus.OPEN]: "bg-yellow-100 text-yellow-800",
    [TicketStatus.RESOLVED]: "bg-green-100 text-green-800",
    [TicketStatus.ESCALATED]: "bg-red-100 text-red-800",
  };
  return <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${styles[status]}`}>{status}</span>;
};

const PriorityBadge = ({ priority, inverse = false }: { priority: Priority, inverse?: boolean }) => {
  const colors = {
    [Priority.LOW]: inverse ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600",
    [Priority.MEDIUM]: inverse ? "bg-white/20 text-white" : "bg-blue-50 text-blue-600",
    [Priority.HIGH]: inverse ? "bg-white/20 text-white border border-red-400" : "bg-orange-50 text-orange-600",
    [Priority.CRITICAL]: "bg-red-600 text-white",
  };
  return <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${colors[priority]}`}>{priority}</span>;
}

export default App;