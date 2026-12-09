import { useState, FormEvent, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Send,
  CircleUserRound,
  CalendarDays,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/States';
import { ConfirmDialog } from '@/components/tickets/ConfirmDialog';
import { priorityStyles, statusStyles, statusDot, priorityDot, formatDateTime, timeAgo } from '@/utils/format';
import {
  TicketStatus,
  TicketPriority,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
} from '@/types/ticket';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTicket, technicians, loading, updateTicket, deleteTicket, addComment } = useData();

  const ticket = id ? getTicket(id) : undefined;
  const [comment, setComment] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!loading && !ticket) setNotFound(true);
  }, [loading, ticket]);

  if (loading) return <LoadingState label="Loading ticket…" />;

  if (notFound || !ticket) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm font-medium text-slate-700">Ticket not found</p>
        <p className="mt-1 text-sm text-slate-500">
          This ticket may have been deleted or the link is incorrect.
        </p>
        <Link
          to="/tickets"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Back to tickets
        </Link>
      </Card>
    );
  }

  const assignee = technicians.find((t) => t.id === ticket.assigneeId);

  const handleComment = (e: FormEvent) => {
    e.preventDefault();
    if (comment.trim().length === 0) return;
    addComment(ticket.id, comment.trim());
    setComment('');
  };

  const selectClasses =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10';

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tickets
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to={`/tickets/${ticket.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">{ticket.id}</p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                  {ticket.title}
                </h1>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge label={ticket.priority} className={priorityStyles[ticket.priority]} />
                <Badge
                  label={ticket.status}
                  className={statusStyles[ticket.status]}
                  dot={statusDot[ticket.status]}
                />
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-medium text-slate-900">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {ticket.description}
              </p>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Category
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{ticket.category}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Reporter
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm text-slate-800">
                  <CircleUserRound className="h-4 w-4 text-slate-400" />
                  {ticket.reporter}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Assignee
                </dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {assignee ? assignee.name : <span className="text-slate-400">Unassigned</span>}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  <CalendarDays className="h-3.5 w-3.5" /> Created
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{formatDateTime(ticket.createdAt)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  <RefreshCw className="h-3.5 w-3.5" /> Updated
                </dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {formatDateTime(ticket.updatedAt)}
                  <span className="ml-1 text-slate-400">({timeAgo(ticket.updatedAt)})</span>
                </dd>
              </div>
            </dl>
          </Card>

          {/* Comments */}
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <MessageSquare className="h-4 w-4 text-slate-400" />
              Comments
              <span className="text-sm font-normal text-slate-400">({ticket.comments.length})</span>
            </h2>

            {ticket.comments.length === 0 ? (
              <p className="mt-4 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                No comments yet. Start the conversation below.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {ticket.comments.map((c) => (
                  <li key={c.id} className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                      {c.author
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1 rounded-lg bg-slate-50 px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-800">{c.author}</p>
                        <p className="shrink-0 text-xs text-slate-400">{timeAgo(c.createdAt)}</p>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {c.content}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleComment} className="mt-5 border-t border-slate-100 pt-5">
              <label htmlFor="comment" className="sr-only">
                Add a comment
              </label>
              <textarea
                id="comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment or update for the team…"
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={comment.trim().length === 0}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Post comment
                </button>
              </div>
            </form>
          </Card>
        </div>

        {/* Side column: controls */}
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-slate-900">Manage Ticket</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="detail-status"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400"
                >
                  Status
                </label>
                <select
                  id="detail-status"
                  value={ticket.status}
                  onChange={(e) => updateTicket(ticket.id, { status: e.target.value as TicketStatus })}
                  className={selectClasses}
                >
                  {TICKET_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-priority"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400"
                >
                  Priority
                </label>
                <select
                  id="detail-priority"
                  value={ticket.priority}
                  onChange={(e) =>
                    updateTicket(ticket.id, { priority: e.target.value as TicketPriority })
                  }
                  className={selectClasses}
                >
                  {TICKET_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-assignee"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400"
                >
                  Assigned technician
                </label>
                <select
                  id="detail-assignee"
                  value={ticket.assigneeId ?? ''}
                  onChange={(e) => updateTicket(ticket.id, { assigneeId: e.target.value || null })}
                  className={selectClasses}
                >
                  <option value="">Unassigned</option>
                  {technicians.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-slate-900">Activity Timeline</h2>
            <ol className="mt-4 space-y-5">
              {ticket.activity.map((a) => (
                <li key={a.id} className="relative pl-6">
                  <span
                    className={`absolute left-0 top-1 h-2.5 w-2.5 rounded-full ${
                      a.type === 'created'
                        ? 'bg-blue-500'
                        : a.type === 'status'
                          ? 'bg-amber-500'
                          : a.type === 'priority'
                            ? 'bg-rose-500'
                            : a.type === 'assignment'
                              ? 'bg-emerald-500'
                              : 'bg-slate-300'
                    }`}
                  />
                  <span
                    className="absolute left-[4.5px] top-4 h-full w-px bg-slate-200"
                    aria-hidden
                  />
                  <p className="text-sm leading-snug text-slate-700">
                    <span className="font-medium">{a.actor}</span> {a.message}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatDateTime(a.createdAt)} · {timeAgo(a.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete ticket?"
        message={`Ticket ${ticket.id} "${ticket.title}" will be permanently removed along with its comments and activity history. This cannot be undone.`}
        confirmLabel="Delete ticket"
        onConfirm={() => {
          deleteTicket(ticket.id);
          navigate('/tickets');
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
