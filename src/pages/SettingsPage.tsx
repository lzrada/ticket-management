import { useState, FormEvent } from 'react';
import { Moon, Sun, Monitor, Save, RotateCcw, Check } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { Card } from '@/components/ui/Card';
import { Field, inputClasses } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/tickets/ConfirmDialog';

type ThemeChoice = 'light' | 'dark' | 'system';

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-slate-900' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { profile, updateProfile, preferences, updatePreferences, resetToMockData, tickets } =
    useData();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [company, setCompany] = useState(profile.company);
  const [profileSaved, setProfileSaved] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>('light');
  const [confirmReset, setConfirmReset] = useState(false);

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@')) return;
    updateProfile({ name: name.trim(), email: email.trim(), role, company });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const themeOptions: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
      <p className="mt-1 text-sm text-slate-500">
        Manage your profile, application preferences, and display settings.
      </p>

      <Card className="mt-6 p-6">
        <h2 className="text-base font-semibold text-slate-900">User Profile</h2>
        <p className="mt-0.5 text-sm text-slate-500">This information appears on tickets you touch.</p>
        <form onSubmit={saveProfile} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="profile-name" required>
              <input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClasses}
              />
            </Field>
            <Field label="Email" htmlFor="profile-email" required>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClasses}
              />
            </Field>
            <Field label="Role" htmlFor="profile-role">
              <input
                id="profile-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={inputClasses}
              />
            </Field>
            <Field label="Company" htmlFor="profile-company">
              <input
                id="profile-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={inputClasses}
              />
            </Field>
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            {profileSaved && (
              <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
                <Check className="h-4 w-4" />
                Profile saved
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
            >
              <Save className="h-4 w-4" />
              Save profile
            </button>
          </div>
        </form>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="text-base font-semibold text-slate-900">Theme Preference</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Choose how the helpdesk looks on this device.
        </p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={`flex flex-col items-center gap-2 rounded-lg border-2 px-4 py-4 text-sm font-medium transition ${
                theme === value
                  ? 'border-slate-900 bg-slate-50 text-slate-900'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
        {theme !== 'light' && (
          <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Dark and system themes are planned for a future release. The prototype currently ships
            with the light theme.
          </p>
        )}
      </Card>

      <Card className="mt-6 px-6 py-2">
        <h2 className="pt-6 text-base font-semibold text-slate-900">Application Preferences</h2>
        <div className="divide-y divide-slate-100">
          <Toggle
            checked={preferences.emailNotifications}
            onChange={(v) => updatePreferences({ emailNotifications: v })}
            label="Email notifications"
            description="Receive an email when a ticket you follow is updated."
          />
          <Toggle
            checked={preferences.autoAssignNewTickets}
            onChange={(v) => updatePreferences({ autoAssignNewTickets: v })}
            label="Auto-assign new tickets"
            description="Route new tickets to the technician with the lightest workload."
          />
          <Toggle
            checked={preferences.compactTableView}
            onChange={(v) => updatePreferences({ compactTableView: v })}
            label="Compact ticket table"
            description="Show more rows per screen on the tickets page."
          />
          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-medium text-slate-800">Rows per page</p>
              <p className="mt-0.5 text-sm text-slate-500">
                Number of tickets shown per page in the ticket list.
              </p>
            </div>
            <select
              value={preferences.itemsPerPage}
              onChange={(e) => updatePreferences({ itemsPerPage: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              {[5, 8, 10, 15, 20].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card className="mt-6 border-rose-200 p-6">
        <h2 className="text-base font-semibold text-slate-900">Danger Zone</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Restore the sample dataset. This replaces all {tickets.length} current tickets, including
          any you created.
        </p>
        <button
          onClick={() => setConfirmReset(true)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset to sample data
        </button>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all data?"
        message="All tickets will be replaced with the original sample dataset. Any tickets you created or edited will be lost. This cannot be undone."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetToMockData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
