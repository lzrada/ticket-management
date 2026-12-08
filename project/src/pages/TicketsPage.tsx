import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader, NewTicketButton } from '@/components/layout/PageHeader';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui/States';
import { ConfirmDialog } from '@/components/tickets/ConfirmDialog';
import { priorityStyles, statusStyles, statusDot, formatDate } from '@/utils/format';
import {
  Ticket,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_CATEGORIES,
  TicketStatus,
  TicketPriority,
} from '@/types/ticket';

type SortOrder = 'newest' | 'oldest';

export default function TicketsPage() {
  const { tickets, technicians, loading, error, preferences, deleteTicket } = useData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriority>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (q) {
        const haystack = `${t.id} ${t.title} ${t.description} ${t.reporter}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return list.sort((a, b) =>
      sortOrder === 'newest'
        ? a.createdAt < b.createdAt
          ? 1
          : -1
        : a.createdAt > b.createdAt
          ? 1
          : -1,
    );
  }, [tickets, query, statusFilter, priorityFilter, categoryFilter, sortOrder]);

  const perPage = Math.max(4, preferences.itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const activeFilters =
    (statusFilter !== 'all' ? 1 : 0) +
    (priorityFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0);

  if (loading) return <LoadingState label="Loading tickets…" />;

  return (
    <div>
      <PageHeader
        title="Tickets"
        description={`${tickets.length} ticket${tickets.length === 1 ? '' : 's'} in the system`}
        action={<NewTicketButton />}
      />

      {error && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <Card className="mb-4 p-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by ID, title, description, or reporter…"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="flex items-center gap-2 text-slate-500">
              <SlidersHorizontal className="h-4 w-4 shrink-0" />
              <span className="hidden text-sm sm:inline">Filters</span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="all">All statuses</option>
              {TICKET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value as typeof priorityFilter);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="all">All priorities</option>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="all">All categories</option>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 sm:ml-auto"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        {pageItems.length === 0 ? (
          <EmptyState
            title={activeFilters > 0 || query ? 'No matching tickets' : 'No tickets yet'}
            description={
              activeFilters > 0 || query
                ? 'Try adjusting your search or clearing the filters.'
                : 'Create your first ticket to get started.'
            }
            action={
              activeFilters > 0 || query ? (
                <button
                  onClick={() => {
                    setQuery('');
                    setStatusFilter('all');
                    setPriorityFilter('all');
                    setCategoryFilter('all');
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <NewTicketButton />
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className={`w-full text-left text-sm ${preferences.compactTableView ? '' : ''}`}>
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Ticket</th>
                    <th className="px-5 py-3 font-medium">Priority</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="hidden px-5 py-3 font-medium md:table-cell">Assignee</th>
                    <th className="hidden px-5 py-3 font-medium lg:table-cell">Created</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pageItems.map((t) => {
                    const assignee = technicians.find((tech) => tech.id === t.assigneeId);
                    return (
                      <tr key={t.id} className="group transition-colors hover:bg-slate-50">
                        <td className="max-w-md px-5 py-4">
                          <Link to={`/tickets/${t.id}`} className="block">
                            <p className="truncate font-medium text-slate-900 group-hover:text-blue-700">
                              {t.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {t.id} · {t.category} · {t.reporter}
                            </p>
                          </Link>
                        </td>
                        <td className="px-5 py-4">
                          <Badge label={t.priority} className={priorityStyles[t.priority]} />
                        </td>
                        <td className="px-5 py-4">
                          <Badge
                            label={t.status}
                            className={statusStyles[t.status]}
                            dot={statusDot[t.status]}
                          />
                        </td>
                        <td className="hidden px-5 py-4 text-slate-600 md:table-cell">
                          {assignee ? assignee.name : (
                            <span className="text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="hidden px-5 py-4 text-slate-600 lg:table-cell">
                          {formatDate(t.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setDeleteTarget(t)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ticket ${t.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3">
              <p className="text-xs text-slate-500">
                Showing {(safePage - 1) * perPage + 1}–
                {Math.min(safePage * perPage, filtered.length)} of {filtered.length} tickets
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 text-xs text-slate-600">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete ticket?"
        message={`Ticket ${deleteTarget?.id ?? ''} "${deleteTarget?.title ?? ''}" will be permanently removed along with its comments and activity history. This cannot be undone.`}
        confirmLabel="Delete ticket"
        onConfirm={() => {
          if (deleteTarget) deleteTicket(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
