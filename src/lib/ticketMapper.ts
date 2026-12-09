import { Ticket } from '@/types/ticket';

export interface TicketRow {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  assignee_id: string | null;
  reporter: string;
  created_at: string;
  updated_at: string;
}

export interface CommentRow {
  id: string;
  ticket_id: string;
  author: string;
  content: string;
  created_at: string;
}

export interface ActivityRow {
  id: string;
  ticket_id: string;
  type: 'created' | 'status' | 'priority' | 'assignment' | 'comment' | 'updated';
  message: string;
  actor: string;
  created_at: string;
}

export function rowToTicket(
  row: TicketRow,
  comments: CommentRow[],
  activity: ActivityRow[],
): Ticket {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority as Ticket['priority'],
    status: row.status as Ticket['status'],
    assigneeId: row.assignee_id,
    reporter: row.reporter,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    comments: comments
      .filter((c) => c.ticket_id === row.id)
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
      .map((c) => ({
        id: c.id,
        author: c.author,
        content: c.content,
        createdAt: c.created_at,
      })),
    activity: activity
      .filter((a) => a.ticket_id === row.id)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .map((a) => ({
        id: a.id,
        type: a.type,
        message: a.message,
        actor: a.actor,
        createdAt: a.created_at,
      })),
  };
}
