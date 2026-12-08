import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket as TicketIcon,
  CircleDot,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader, NewTicketButton } from '@/components/layout/PageHeader';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui/States';
import { priorityStyles, statusStyles, statusDot, timeAgo } from '@/utils/format';
import { TicketStatus, TICKET_PRIORITIES, TicketPriority } from '@/types/ticket';

const statusColors: Record<TicketStatus, string> = {
  Open: '#2563eb',
  'In Progress': '#f59e0b',
  Resolved: '#10b981',
  Closed: '#94a3b8',
};

const priorityColors: Record<TicketPriority, string> = {
  Low: '#94a3b8',
  Medium: '#0ea5e9',
  High: '#f59e0b',
  Critical: '#f43f5e',
};

interface StatCardProps {
  label: string;
  value: number;
  icon: typeof TicketIcon;
  accent: string;
  trend?: string;
}

function StatCard({ label, value, icon: Icon, accent, trend }: StatCardProps) {
  return (
    <Card className="p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          {trend && <p className="mt-1 text-xs text-slate-400">{trend}</p>}
        </div>
        <div className={`rounded-lg p-3 ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { tickets, technicians, loading, error } = useData();

  const stats = useMemo(() => {
    const byStatus = (s: TicketStatus) => tickets.filter((t) => t.status === s).length;
    const resolvedCount = byStatus('Resolved') + byStatus('Closed');

    const priorityData = TICKET_PRIORITIES.map((p) => ({
      name: p,
      value: tickets.filter((t) => t.priority === p).length,
    })).filter((d) => d.value > 0);

    // Last 7 days (including today), tickets created per day
    const days: { day: string; created: number; resolved: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const created = tickets.filter((t) => {
        const c = new Date(t.createdAt);
        return c >= d && c < next;
      }).length;
      const resolvedSame = tickets.filter((t) => {
        const u = new Date(t.updatedAt);
        return (
          (t.status === 'Resolved' || t.status === 'Closed') &&
          u >= d &&
          u < next
        );
      }).length;
      days.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        created,
        resolved: resolvedSame,
      });
    }

    return {
      total: tickets.length,
      open: byStatus('Open'),
      inProgress: byStatus('In Progress'),
      resolved: resolvedCount,
      priorityData,
      weeklyData: days,
    };
  }, [tickets]);

  const recentActivity = useMemo(
    () =>
      tickets
        .slice()
        .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
        .slice(0, 6),
    [tickets],
  );

  if (loading) return <LoadingState label="Loading dashboard…" />;
  if (error && tickets.length === 0) return <ErrorState message={error} />;

  const hasAny = tickets.length > 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="An overview of your helpdesk activity and ticket health."
        action={<NewTicketButton />}
      />

      {error && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tickets"
          value={stats.total}
          icon={TicketIcon}
          accent="bg-blue-50 text-blue-600"
          trend="All time"
        />
        <StatCard
          label="Open"
          value={stats.open}
          icon={CircleDot}
          accent="bg-sky-50 text-sky-600"
          trend="Awaiting first response"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
          trend="Being worked on"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          accent="bg-emerald-50 text-emerald-600"
          trend="Resolved or closed"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="text-base font-semibold text-slate-900">Weekly Ticket Statistics</h2>
          <p className="mt-0.5 text-sm text-slate-500">Created vs. resolved over the last 7 days</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  width={28}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 13,
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
                <Bar dataKey="created" name="Created" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Priority Distribution</h2>
          <p className="mt-0.5 text-sm text-slate-500">All tickets by current priority</p>
          <div className="mt-4 h-72">
            {stats.priorityData.length === 0 ? (
              <EmptyState title="No tickets yet" description="Priority data will appear here." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.priorityData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="55%"
                    outerRadius="80%"
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {stats.priorityData.map((entry) => (
                      <Cell key={entry.name} fill={priorityColors[entry.name as TicketPriority]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                      fontSize: 13,
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Ticket Activity</h2>
            <p className="text-sm text-slate-500">The tickets updated most recently</p>
          </div>
          <Link
            to="/tickets"
            className="hidden items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recentActivity.length === 0 ? (
          <EmptyState
            title="No tickets yet"
            description="Create your first ticket to see recent activity here."
            action={<NewTicketButton />}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentActivity.map((t) => {
              const assignee = technicians.find((tech) => tech.id === t.assigneeId);
              return (
                <li key={t.id}>
                  <Link
                    to={`/tickets/${t.id}`}
                    className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${statusDot[t.status]}`} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{t.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {t.id} · {assignee ? `Assigned to ${assignee.name}` : 'Unassigned'} ·{' '}
                          {timeAgo(t.updatedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:ml-4">
                      <Badge label={t.priority} className={priorityStyles[t.priority]} />
                      <Badge
                        label={t.status}
                        className={statusStyles[t.status]}
                        dot={statusDot[t.status]}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
