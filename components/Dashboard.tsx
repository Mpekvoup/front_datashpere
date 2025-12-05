import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { Ticket, TicketStatus } from '../types';

interface DashboardProps {
  tickets: Ticket[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC<DashboardProps> = ({ tickets }) => {
  // Compute Stats
  const totalTickets = tickets.length;
  const autoResolved = tickets.filter(t => t.isAutoResolved).length;
  const autoResolveRate = totalTickets > 0 ? Math.round((autoResolved / totalTickets) * 100) : 0;
  const escalated = tickets.filter(t => t.status === TicketStatus.ESCALATED).length;
  
  // Data for Charts
  const statusData = [
    { name: 'Resolved (AI)', value: autoResolved },
    { name: 'Human (L2)', value: totalTickets - autoResolved - escalated },
    { name: 'Escalated', value: escalated },
  ];

  const categoryCount = tickets.reduce((acc, t) => {
    const cat = t.category || 'Unknown';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.keys(categoryCount).map(key => ({
    name: key,
    count: categoryCount[key]
  }));

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">Total Volume</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalTickets}</p>
          <p className="text-xs text-green-600 mt-1 flex items-center">
            <span className="bg-green-100 px-1 rounded mr-1">↑ 12%</span> vs last week
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">AI Resolution Rate</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{autoResolveRate}%</p>
          <p className="text-xs text-gray-400 mt-1">Target: 50%</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">FTE Savings</p>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{(autoResolved * 0.25).toFixed(1)} <span className="text-lg text-gray-400">hours</span></p>
          <p className="text-xs text-gray-400 mt-1">Based on 15m/ticket</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">Avg. Response Time</p>
          <p className="text-3xl font-bold text-purple-600 mt-2">&lt; 2s</p>
          <p className="text-xs text-gray-400 mt-1">With AI Routing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Graph: Routing Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">AI Routing Distribution</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {statusData.map((entry, index) => (
              <div key={index} className="flex items-center text-xs text-gray-600">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index] }}></div>
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        {/* Categories Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Tickets by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" fill="#8884d8" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};