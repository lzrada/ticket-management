import { useCallback, useEffect, useState, ReactNode, createContext, useContext } from 'react';
import { Ticket, TicketPriority, TicketStatus } from '@/types/ticket';
import { UserProfile, AppPreferences } from '@/types/technician';
import { initialTickets } from '@/data/mockTickets';
import { technicians as localTechnicians } from '@/data/technicians';
import { defaultProfile, defaultPreferences } from '@/data/defaults';
import { supabase } from '@/lib/supabase';
import { rowToTicket, TicketRow, CommentRow, ActivityRow } from '@/lib/ticketMapper';

const PROFILE_KEY = 'helpdesk.profile.v1';
const PREFS_KEY = 'helpdesk.preferences.v1';

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJSON(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

interface DataContextValue {
  tickets: Ticket[];
  technicians: typeof localTechnicians;
  loading: boolean;
  error: string | null;
  profile: UserProfile;
  preferences: AppPreferences;
  getTicket: (id: string) => Ticket | undefined;
  createTicket: (input: {
    title: string;
    description: string;
    category: string;
    priority: TicketPriority;
    status: TicketStatus;
    assigneeId: string | null;
    reporter: string;
  }) => Promise<Ticket>;
  updateTicket: (id: string, changes: Partial<Ticket>) => Promise<void>;
  deleteTicket: (id: string) => Promise<void>;
  addComment: (id: string, content: string) => Promise<void>;
  updateProfile: (changes: Partial<UserProfile>) => void;
  updatePreferences: (changes: Partial<AppPreferences>) => void;
  resetToMockData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

type TechnicianRow = {
  id: string;
  name: string;
  email: string;
  department: string;
  available: boolean;
};

export function DataProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianRow[]>(localTechnicians);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [preferences, setPreferences] = useState<AppPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const [ticketRes, commentRes, activityRes, techRes] = await Promise.all([
      supabase.from('tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('ticket_comments').select('*'),
      supabase.from('ticket_activity').select('*'),
      supabase.from('technicians').select('*').order('id'),
    ]);
    if (ticketRes.error || commentRes.error || activityRes.error || techRes.error) {
      throw (
        ticketRes.error ??
        commentRes.error ??
        activityRes.error ??
        techRes.error
      );
    }
    const rows = ticketRes.data as TicketRow[];
    setTechnicians((techRes.data as TechnicianRow[]).length > 0 ? (techRes.data as TechnicianRow[]) : localTechnicians);
    setTickets(rows.map((r) => rowToTicket(r, commentRes.data as CommentRow[], activityRes.data as ActivityRow[])));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await fetchAll();
      } catch (err) {
        if (!cancelled) {
          setError('Could not reach the database. Showing saved data instead.');
          const cached = loadJSON<Ticket[]>('helpdesk.tickets.cache.v1', initialTickets);
          setTickets(cached);
        }
      } finally {
        if (!cancelled) {
          setProfile(loadJSON<UserProfile>(PROFILE_KEY, defaultProfile));
          setPreferences(loadJSON<AppPreferences>(PREFS_KEY, defaultPreferences));
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  useEffect(() => {
    if (tickets.length > 0) {
      saveJSON('helpdesk.tickets.cache.v1', tickets);
    }
  }, [tickets]);

  const getTicket = useCallback(
    (id: string) => tickets.find((t) => t.id === id),
    [tickets],
  );

  const createTicket: DataContextValue['createTicket'] = useCallback(
    async (input) => {
      const nowIso = new Date().toISOString();
      const { data: existing } = await supabase.from('tickets').select('id');
      const ids = (existing ?? []).map((r: { id: string }) => r.id);
      const maxExisting = ids.reduce((acc: number, id: string) => {
        const n = Number(id.replace('TKT-', ''));
        return Number.isNaN(n) ? acc : Math.max(acc, n);
      }, 1041);
      const newId = `TKT-${String(maxExisting + 1).padStart(4, '0')}`;
      const { data: inserted, error: insertError } = await supabase
        .from('tickets')
        .insert({
          id: newId,
          title: input.title,
          description: input.description,
          category: input.category,
          priority: input.priority,
          status: input.status,
          assignee_id: input.assigneeId,
          reporter: input.reporter,
        })
        .select()
        .single();
      if (insertError) throw insertError;
      await supabase.from('ticket_activity').insert({
        ticket_id: newId,
        type: 'created',
        message: 'created the ticket',
        actor: input.reporter,
      });
      await fetchAll();
      return rowToTicket(
        inserted as TicketRow,
        [],
        [
          {
            id: 'local',
            ticket_id: newId,
            type: 'created',
            message: 'created the ticket',
            actor: input.reporter,
            created_at: nowIso,
          },
        ],
      );
    },
    [fetchAll],
  );

  const updateTicket = useCallback(
    async (id: string, changes: Partial<Ticket>) => {
      const current = tickets.find((t) => t.id === id);
      if (!current) return;
      const nowIso = new Date().toISOString();
      const dbChanges: Record<string, unknown> = { updated_at: nowIso };
      const newActivity: Ticket['activity'] = [];

      if (changes.status && changes.status !== current.status) {
        dbChanges.status = changes.status;
        newActivity.push({
          id: `opt-${nowIso}-s`,
          type: 'status',
          message: `changed status from ${current.status} to ${changes.status}`,
          actor: profile.name,
          createdAt: nowIso,
        });
      }
      if (changes.priority && changes.priority !== current.priority) {
        dbChanges.priority = changes.priority;
        newActivity.push({
          id: `opt-${nowIso}-p`,
          type: 'priority',
          message: `changed priority from ${current.priority} to ${changes.priority}`,
          actor: profile.name,
          createdAt: nowIso,
        });
      }
      if (changes.assigneeId !== undefined && changes.assigneeId !== current.assigneeId) {
        dbChanges.assignee_id = changes.assigneeId;
        const name =
          technicians.find((tech) => tech.id === changes.assigneeId)?.name ?? 'Unassigned';
        newActivity.push({
          id: `opt-${nowIso}-a`,
          type: 'assignment',
          message: `assigned the ticket to ${name}`,
          actor: profile.name,
          createdAt: nowIso,
        });
      }
      for (const key of ['title', 'description', 'category', 'reporter'] as const) {
        if (changes[key] !== undefined && changes[key] !== current[key]) {
          dbChanges[key] = changes[key];
        }
      }

      // Optimistic UI update so status changes reflect immediately
      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, ...changes, updatedAt: nowIso, activity: [...newActivity, ...t.activity] }
            : t,
        ),
      );

      const { error: updateError } = await supabase
        .from('tickets')
        .update(dbChanges)
        .eq('id', id);
      if (newActivity.length > 0) {
        await supabase.from('ticket_activity').insert(
          newActivity.map((a) => ({
            ticket_id: id,
            type: a.type,
            message: a.message,
            actor: a.actor,
          })),
        );
      }
      if (updateError) {
        await fetchAll();
        throw updateError;
      }
    },
    [tickets, profile.name, technicians, fetchAll],
  );

  const deleteTicket = useCallback(
    async (id: string) => {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      const { error: deleteError } = await supabase.from('tickets').delete().eq('id', id);
      if (deleteError) {
        await fetchAll();
        throw deleteError;
      }
    },
    [fetchAll],
  );

  const addComment = useCallback(
    async (id: string, content: string) => {
      const nowIso = new Date().toISOString();
      setTickets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  { id: `local-${nowIso}`, author: profile.name, content, createdAt: nowIso },
                ],
                updatedAt: nowIso,
                activity: [
                  {
                    id: `local-${nowIso}-c`,
                    type: 'comment' as const,
                    message: 'added a comment',
                    actor: profile.name,
                    createdAt: nowIso,
                  },
                  ...t.activity,
                ],
              }
            : t,
        ),
      );
      const { error: commentError } = await supabase.from('ticket_comments').insert({
        ticket_id: id,
        author: profile.name,
        content,
      });
      await supabase.from('ticket_activity').insert({
        ticket_id: id,
        type: 'comment',
        message: 'added a comment',
        actor: profile.name,
      });
      if (commentError) {
        await fetchAll();
        throw commentError;
      }
    },
    [tickets, profile.name, fetchAll],
  );

  const updateProfile = useCallback((changes: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...changes };
      saveJSON(PROFILE_KEY, next);
      return next;
    });
  }, []);

  const updatePreferences = useCallback((changes: Partial<AppPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...changes };
      saveJSON(PREFS_KEY, next);
      return next;
    });
  }, []);

  const resetToMockData = useCallback(async () => {
    const { error: deleteError } = await supabase.from('tickets').delete().neq('id', '');
    if (deleteError) throw deleteError;
    const rows = initialTickets.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      category: t.category,
      priority: t.priority,
      status: t.status,
      assignee_id: t.assigneeId,
      reporter: t.reporter,
      created_at: t.createdAt,
      updated_at: t.updatedAt,
    }));
    const comments = initialTickets.flatMap((t) =>
      t.comments.map((c) => ({
        ticket_id: t.id,
        author: c.author,
        content: c.content,
        created_at: c.createdAt,
      })),
    );
    const activity = initialTickets.flatMap((t) =>
      t.activity.map((a) => ({
        ticket_id: t.id,
        type: a.type,
        message: a.message,
        actor: a.actor,
        created_at: a.createdAt,
      })),
    );
    if (rows.length > 0) await supabase.from('tickets').insert(rows);
    if (comments.length > 0) await supabase.from('ticket_comments').insert(comments);
    if (activity.length > 0) await supabase.from('ticket_activity').insert(activity);
    await fetchAll();
  }, [fetchAll]);

  return (
    <DataContext.Provider
      value={{
        tickets,
        technicians,
        loading,
        error,
        profile,
        preferences,
        getTicket,
        createTicket,
        updateTicket,
        deleteTicket,
        addComment,
        updateProfile,
        updatePreferences,
        resetToMockData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
