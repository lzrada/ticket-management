export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface TicketComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  type: 'created' | 'status' | 'priority' | 'assignment' | 'comment' | 'updated';
  message: string;
  actor: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  assigneeId: string | null;
  reporter: string;
  createdAt: string;
  updatedAt: string;
  comments: TicketComment[];
  activity: ActivityEntry[];
}

export const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Resolved', 'Closed'];
export const TICKET_PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Critical'];
export const TICKET_CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Email',
  'Account Access',
  'Security',
  'Printer',
  'Other',
] as const;
