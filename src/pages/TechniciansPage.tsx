import { useMemo } from 'react';
import { Mail, CircleCheck, CircleMinus } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';

export default function TechniciansPage() {
  const { technicians, tickets, loading } = useData();

  const rows = useMemo(() => {
    return technicians
      .map((tech) => {
        const assigned = tickets.filter(
          (t) => t.assigneeId === tech.id && (t.status === 'Open' || t.status === 'In Progress'),
        );
        const resolved = tickets.filter(
          (t) => t.assigneeId === tech.id && (t.status === 'Resolved' || t.status === 'Closed'),
        );
        const workload = Math.min(100, assigned.length * 25);
        return { tech, assigned: assigned.length, resolved: resolved.length, workload };
      })
      .sort((a, b) => b.assigned - a.assigned);
  }, [technicians, tickets]);

  if (loading) return <LoadingState label="Loading technicians…" />;

  return (
    <div>
      <PageHeader
        title="Technicians"
        description="Your support team, their current workload, and availability."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ tech, assigned, resolved, workload }) => {
          const initials = tech.name
            .split(' ')
            .map((p: string) => p[0])
            .join('');
          return (
            <Card key={tech.id} className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {initials}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{tech.name}</p>
                    <p className="text-xs text-slate-500">{tech.department}</p>
                  </div>
                </div>
                {tech.available ? (
                  <Badge
                    label="Available"
                    className="bg-emerald-50 text-emerald-700 ring-emerald-200"
                    dot="bg-emerald-500"
                  />
                ) : (
                  <Badge
                    label="Busy"
                    className="bg-amber-50 text-amber-700 ring-amber-200"
                    dot="bg-amber-500"
                  />
                )}
              </div>

              <a
                href={`mailto:${tech.email}`}
                className="mt-4 flex items-center gap-2 text-sm text-slate-600 transition hover:text-blue-700"
              >
                <Mail className="h-4 w-4 text-slate-400" />
                {tech.email}
              </a>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                  <p className="text-xs text-slate-500">Active tickets</p>
                  <p className="mt-0.5 text-xl font-semibold text-slate-900">{assigned}</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                  <p className="text-xs text-slate-500">Resolved</p>
                  <p className="mt-0.5 text-xl font-semibold text-slate-900">{resolved}</p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Current workload</span>
                  <span>{workload}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      workload >= 75
                        ? 'bg-rose-500'
                        : workload >= 50
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(workload, 4)}%` }}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Workload Comparison</h2>
          <p className="text-sm text-slate-500">Active tickets per technician</p>
        </div>
        <ul className="divide-y divide-slate-100">
          {rows.map(({ tech, assigned }) => (
            <li key={tech.id} className="flex items-center gap-4 px-5 py-3.5">
              <span className="w-40 shrink-0 truncate text-sm font-medium text-slate-800">
                {tech.name}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-500"
                  style={{
                    width: `${Math.max((assigned / Math.max(...rows.map((r) => r.assigned), 1)) * 100, 3)}%`,
                  }}
                />
              </div>
              <span className="w-16 shrink-0 text-right text-sm text-slate-600">
                {assigned} active
              </span>
              {tech.available ? (
                <CircleCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <CircleMinus className="h-4 w-4 shrink-0 text-amber-500" />
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
