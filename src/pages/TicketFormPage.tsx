import { useEffect, useState, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { Field, inputClasses } from '@/components/ui/Field';
import {
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_CATEGORIES,
  TicketStatus,
  TicketPriority,
} from '@/types/ticket';

interface FormErrors {
  title?: string;
  description?: string;
  reporter?: string;
}

export default function TicketFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { getTicket, createTicket, updateTicket, technicians, loading } = useData();
  const navigate = useNavigate();

  const existing = isEdit ? getTicket(id!) : undefined;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(TICKET_CATEGORIES[0]);
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [status, setStatus] = useState<TicketStatus>('Open');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [reporter, setReporter] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setDescription(existing.description);
      setCategory(existing.category);
      setPriority(existing.priority);
      setStatus(existing.status);
      setAssigneeId(existing.assigneeId ?? '');
      setReporter(existing.reporter);
    } else if (isEdit && !loading) {
      setNotFound(true);
    }
  }, [existing, isEdit, loading]);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (title.trim().length < 5) next.title = 'Title must be at least 5 characters.';
    if (description.trim().length < 20)
      next.description = 'Description must be at least 20 characters so the technician has context.';
    if (reporter.trim().length < 2) next.reporter = 'Reporter name is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      if (isEdit && existing) {
        await updateTicket(existing.id, {
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          status,
          assigneeId: assigneeId || null,
        });
        navigate(`/tickets/${existing.id}`);
      } else {
        const created = await createTicket({
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          status,
          assigneeId: assigneeId || null,
          reporter: reporter.trim(),
        });
        navigate(`/tickets/${created.id}`);
      }
    } catch {
      setErrors({ title: 'Could not save the ticket. Please try again.' });
      setSubmitting(false);
    }
  };

  if (notFound) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm font-medium text-slate-700">Ticket not found</p>
        <p className="mt-1 text-sm text-slate-500">
          The ticket you are trying to edit does not exist.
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

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to={isEdit ? `/tickets/${id}` : '/tickets'}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        {isEdit ? 'Back to ticket' : 'Back to tickets'}
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {isEdit ? 'Edit Ticket' : 'Create New Ticket'}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {isEdit
          ? 'Update the details of this ticket below.'
          : 'Fill in the details below to open a new support ticket.'}
      </p>

      <Card className="mt-6 p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Field label="Title" htmlFor="title" required error={errors.title}>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief summary of the issue"
              className={inputClasses}
            />
          </Field>

          <Field label="Description" htmlFor="description" required error={errors.description}>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="Describe the problem, steps to reproduce, and any error messages…"
              className={`${inputClasses} resize-y`}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Field label="Category" htmlFor="category">
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClasses}
              >
                {TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Priority" htmlFor="priority">
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className={inputClasses}
              >
                {TICKET_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Status" htmlFor="status">
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TicketStatus)}
                className={inputClasses}
              >
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Assign to technician" htmlFor="assignee">
              <select
                id="assignee"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className={inputClasses}
              >
                <option value="">Unassigned</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.department}
                  </option>
                ))}
              </select>
            </Field>

            {!isEdit && (
              <Field label="Reporter name" htmlFor="reporter" required error={errors.reporter}>
                <input
                  id="reporter"
                  type="text"
                  value={reporter}
                  onChange={(e) => setReporter(e.target.value)}
                  placeholder="Who is reporting this issue?"
                  className={inputClasses}
                />
              </Field>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create ticket'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
