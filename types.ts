export enum TicketStatus {
  NEW = 'NEW', // Just arrived
  PROCESSING = 'PROCESSING', // AI is thinking
  OPEN = 'OPEN', // Routed to human (L2)
  RESOLVED = 'RESOLVED', // Auto-resolved by AI or Human
  ESCALATED = 'ESCALATED' // High priority manual intervention
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface Ticket {
  id: string;
  source: 'Email' | 'Chat' | 'Portal' | 'Phone';
  content: string; // The user's issue
  timestamp: Date;
  status: TicketStatus;
  
  // AI Analyzed Fields
  language?: string; // 'ru', 'kk', 'en'
  category?: string;
  department?: string;
  priority?: Priority;
  summary?: string;
  suggestedReply?: string;
  confidenceScore?: number;
  isAutoResolved?: boolean;
}

export interface AIAnalysisResult {
  language: string;
  category: string;
  department: string;
  priority: Priority;
  summary: string;
  suggestedReply: string;
  isAutoResolvable: boolean;
  confidenceScore: number;
}
