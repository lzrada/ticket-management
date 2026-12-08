import { useMemo } from 'react';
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
  LineChart,
  Line,
} from 'recharts';
import { TrendingUp, CheckCircle2, Timer } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingState, EmptyState } from '@/components/ui/States';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TicketPriority, TicketStatus } from '@/types/ticket';

const priorityColors: Record<TicketPriority, string> = {
  Low: '#94a3b8',
  Medium: '#0ea5e9',
  High: '#f59e0b',
  Critical: '#f43f5e',
};

const statusColors: Record<TicketStatus, string> = {
  Open: '#2563eb',
  'In Progress': '#f59e0b',
  Resolved: '#10b981',
  Closed: '#94a3b8',
};

const tooltipStyle = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 13,
};

export default function ReportsPage() {
  const { tickets, technicians, loading } = useData();

  const report = useMemo(() => {
    const total = tickets.length;
    const resolvedOrClosed = tickets.filter(
      (t) => t.status === 'Resolved' || t.status === 'Closed',
    ).length;

    const statusData = (['Open', 'In Progress', 'Resolved', 'Closed'] as TicketStatus[]).map(
      (s) => ({ name: s, value: tickets.filter((t) => t.status === s).length }),
    );

    const priorityData = TICKET_PRIORITIES.map((p) => ({
      name: p,
      value: tickets.filter((t) => t.priority === p).length,
    }));

    const categoryData = TICKET_CATEGORIES.map((c) => ({
      name: c,
      value: tickets.filter((t) => t.category === c).length,
    }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    // Tickets created over the last 8 weeks
    const weeks: { label: string; created: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - start.getDay() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      weeks.push({
        label: `${start.getMonth() + 1}/${start.getDate()}`,
        created: tickets.filter((t) => {
          const c = new Date(t.createdAt);
          return c >= start && c < end;
        }).length,
      });
    }

    const techPerf = technicians
      .map((tech) => {
        const mine = tickets.filter((t) => t.assigneeId === tech.id);
        const resolved = mine.filter(
          (t) => t.status === 'Resolved' || t.status === 'Closed',
        ).length;
        return {
          name: tech.name,
          total: mine.length,
          resolved,
          rate: mine.length > 0 ? Math.round((resolved / mine.length) * 100) : 0,
        };
      })
      .sort((a, b) => b.resolved - a.resolved);

    return {
      total,
      resolvedOrClosed,
      resolutionRate: total > 0 ? Math.round((resolvedOrClosed / total) * 100) : 0,
      statusData: statusData.filter((d) => d.value > 0),
      priorityData: priorityData.filter((d) => d.value > 0),
      categoryData,
      weeks,
      techPerf,
    };
  }, [tickets, technicians]);

  if (loading) return <LoadingState label="Preparing reports…" />;

  if (tickets.length === 0) {
    return (
      <div>
        <PageHeader title="Reports" description="Insights across all helpdesk tickets." />
        <Card>
          <EmptyState
            title="No data to report yet"
            description="Once tickets exist, this page will show statistics, trends, and technician performance."
          />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Reports" description="Insights across all helpdesk tickets." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Tickets</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">{report.total}</p>
            </div>
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Resolution Rate</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">
                {report.resolutionRate}%
              </p>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Resolved Tickets</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">
                {report.resolvedOrClosed}
              </p>
            </div>
            <Timer className="h-5 w-5 text-amber-600" />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Priority Distribution</h2>
          <p className="mt-0.5 text-sm text-slate-500">Share of tickets by priority</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={report.priorityData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius="75%"
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {report.priorityData.map((entry) => (
                    <Cell key={entry.name} fill={priorityColors[entry.name as TicketPriority]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Tickets by Status</h2>
          <p className="mt-0.5 text-sm text-slate-500">Current distribution across the pipeline</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip cursor={{ fill: 'rgba(148,163,184,0.08)' }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Tickets" radius={[0, 4, 4, 0]}>
                  {report.statusData.map((entry) => (
                    <Cell key={entry.name} fill={statusColors[entry.name as TicketStatus]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Tickets Created Over Time</h2>
          <p className="mt-0.5 text-sm text-slate-500">Weekly creation volume, last 8 weeks</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.weeks}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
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
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#2563eb' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Tickets by Category</h2>
          <p className="mt-0.5 text-sm text-slate-500">Where issues concentrate</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  width={28}
                />
                <Tooltip cursor={{ fill: 'rgba(148,163,184,0.08)' }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Tickets" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Technician Performance</h2>
          <p className="text-sm text-slate-500">Ticket outcomes by team member</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Technician</th>
                <th className="px-5 py-3 font-medium">Assigned Tickets</th>
                <th className="px-5 py-3 font-medium">Resolved</th>
                <th className="px-5 py-3 font-medium">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.techPerf.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-900">{row.name}</td>
                  <td className="px-5 py-4 text-slate-600">{row.total}</td>
                  <td className="px-5 py-4 text-slate-600">{row.resolved}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${row.rate}%` }}
                        />
                      </div>
                      <span className="text-slate-600">{row.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
