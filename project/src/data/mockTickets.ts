import { Ticket } from '@/types/ticket';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

const now = Date.now();
const iso = (offsetMs: number) => new Date(now - offsetMs).toISOString();

interface SeedTicket {
  title: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assigneeId: string | null;
  reporter: string;
  createdOffset: number;
  updatedOffset: number;
  comment?: { author: string; content: string; offset: number };
  history?: { message: string; actor: string; offset: number }[];
}

const seeds: SeedTicket[] = [
  {
    title: 'Email server rejecting outgoing messages',
    description: 'Since this morning, all outbound emails from the sales team bounce back with a 550 relay error. Inbound mail is delivered normally. This is blocking client communication.',
    category: 'Email',
    priority: 'Critical',
    status: 'In Progress',
    assigneeId: 'T-005',
    reporter: 'Jessica Wang',
    createdOffset: 5 * HOUR,
    updatedOffset: 1 * HOUR,
    comment: { author: 'Elena Rodriguez', content: 'Identified an authentication misconfiguration on the relay. Preparing a fix and monitoring queue growth.', offset: 3 * HOUR },
    history: [{ message: 'changed status from Open to In Progress', actor: 'Elena Rodriguez', offset: 4 * HOUR }],
  },
  {
    title: 'Laptop will not boot after Windows update',
    description: 'Dell Latitude restarts to a blue screen every time after last night\'s Windows update. Tried safe mode without success. User needs the device for a board presentation on Friday.',
    category: 'Hardware',
    priority: 'High',
    status: 'Open',
    assigneeId: null,
    reporter: 'Robert Klein',
    createdOffset: 9 * HOUR,
    updatedOffset: 9 * HOUR,
  },
  {
    title: 'VPN connection drops every few minutes',
    description: 'Remote workers report the VPN disconnects roughly every 5 minutes and requires re-authentication. Started after the client upgrade to version 6.2.',
    category: 'Network',
    priority: 'High',
    status: 'In Progress',
    assigneeId: 'T-001',
    reporter: 'Amanda Foster',
    createdOffset: 1 * DAY,
    updatedOffset: 4 * HOUR,
    history: [{ message: 'changed status from Open to In Progress', actor: 'Sarah Mitchell', offset: 20 * HOUR }],
  },
  {
    title: 'New employee cannot log into CRM',
    description: 'Account was created yesterday but the CRM login returns "user not found". Sales onboarding is blocked until this is fixed.',
    category: 'Account Access',
    priority: 'Medium',
    status: 'Open',
    assigneeId: 'T-006',
    reporter: 'Daniel Reyes',
    createdOffset: 1 * DAY + 3 * HOUR,
    updatedOffset: 1 * DAY + 3 * HOUR,
  },
  {
    title: 'Shared printer on floor 3 prints blank pages',
    description: 'The HP LaserJet by the elevators feeds paper but everything comes out blank. Drivers were reinstalled on two machines with the same result.',
    category: 'Printer',
    priority: 'Low',
    status: 'Resolved',
    assigneeId: 'T-002',
    reporter: 'Linda Park',
    createdOffset: 2 * DAY,
    updatedOffset: 1 * DAY,
    comment: { author: 'David Chen', content: 'Replaced the fuser unit. Test pages print correctly now.', offset: 1 * DAY },
    history: [{ message: 'changed status from In Progress to Resolved', actor: 'David Chen', offset: 1 * DAY }],
  },
  {
    title: 'Suspicious phishing email received by finance team',
    description: 'Several finance staff received an email impersonating our CFO requesting an urgent wire transfer. Header analysis attached. No one replied, but the same campaign may have reached other inboxes.',
    category: 'Security',
    priority: 'Critical',
    status: 'Resolved',
    assigneeId: 'T-004',
    reporter: 'Olivia Bennett',
    createdOffset: 3 * DAY,
    updatedOffset: 2 * DAY,
    comment: { author: 'Marcus Johnson', content: 'Sender domain blocked at the gateway. Sent a company-wide awareness notice and pulled the message from all mailboxes.', offset: 2 * DAY },
    history: [{ message: 'changed status from In Progress to Resolved', actor: 'Marcus Johnson', offset: 2 * DAY }],
  },
  {
    title: 'Design software license expired',
    description: 'Adobe Creative Cloud seats show an expired-license banner. Marketing cannot export assets for the campaign launching next week.',
    category: 'Software',
    priority: 'Medium',
    status: 'In Progress',
    assigneeId: 'T-003',
    reporter: 'Chris Doumerc',
    createdOffset: 3 * DAY + 6 * HOUR,
    updatedOffset: 2 * DAY,
  },
  {
    title: 'Request: second monitor for accounting desk',
    description: 'Requesting an additional 24-inch monitor for the accounting team to speed up reconciliation work during quarter end.',
    category: 'Hardware',
    priority: 'Low',
    status: 'Closed',
    assigneeId: 'T-002',
    reporter: 'Mona Lisa Gray',
    createdOffset: 5 * DAY,
    updatedOffset: 4 * DAY,
    history: [{ message: 'changed status from Resolved to Closed', actor: 'Sarah Mitchell', offset: 4 * DAY }],
  },
  {
    title: 'File server shares inaccessible after maintenance',
    description: 'After Saturday\'s planned maintenance, departmental shared drives return "access denied" for most staff. IT accounts can still map the drives.',
    category: 'Network',
    priority: 'Critical',
    status: 'Resolved',
    assigneeId: 'T-001',
    reporter: 'Hannah Lee',
    createdOffset: 4 * DAY,
    updatedOffset: 3 * DAY,
    comment: { author: 'Sarah Mitchell', content: 'Group membership sync failed during maintenance. Re-ran the sync and verified access for each department.', offset: 3 * DAY },
    history: [{ message: 'changed status from In Progress to Resolved', actor: 'Sarah Mitchell', offset: 3 * DAY }],
  },
  {
    title: 'Outlook crashes when opening shared calendar',
    description: 'Outlook 365 closes without an error whenever the "Company Events" shared calendar is opened. Safe mode does not help. Affects at least six users.',
    category: 'Software',
    priority: 'Medium',
    status: 'Open',
    assigneeId: null,
    reporter: 'Peter Novak',
    createdOffset: 6 * DAY,
    updatedOffset: 6 * DAY,
  },
  {
    title: 'Password reset for contractor account',
    description: 'External auditor locked out of the domain account after multiple failed attempts. Needs access restored before the compliance review on Monday.',
    category: 'Account Access',
    priority: 'Medium',
    status: 'Closed',
    assigneeId: 'T-006',
    reporter: 'Grace Kim',
    createdOffset: 7 * DAY,
    updatedOffset: 6 * DAY,
  },
  {
    title: 'Conference room display not detecting laptops',
    description: 'The USB-C connection in the Seaside conference room no longer displays anything. HDMI from the same dock works. Frequent client calls use this room.',
    category: 'Hardware',
    priority: 'Medium',
    status: 'In Progress',
    assigneeId: 'T-002',
    reporter: 'Victor Alvarez',
    createdOffset: 8 * DAY,
    updatedOffset: 7 * DAY,
  },
  {
    title: 'Slow Wi-Fi in the east wing offices',
    description: 'Staff in the east wing report throughput under 2 Mbps during peak hours. Speed tests on the wired network are normal, so this looks like an access-point issue.',
    category: 'Network',
    priority: 'High',
    status: 'Open',
    assigneeId: 'T-001',
    reporter: 'Fatima Noor',
    createdOffset: 2 * DAY + 8 * HOUR,
    updatedOffset: 2 * DAY + 8 * HOUR,
  },
  {
    title: 'Two-factor authentication app not sending codes',
    description: 'The authenticator app stopped generating codes after the phone was replaced. User cannot sign into the HR portal.',
    category: 'Security',
    priority: 'High',
    status: 'Resolved',
    assigneeId: 'T-004',
    reporter: 'Ian McAllister',
    createdOffset: 9 * DAY,
    updatedOffset: 8 * DAY,
    history: [{ message: 'changed status from In Progress to Resolved', actor: 'Marcus Johnson', offset: 8 * DAY }],
  },
  {
    title: 'Payroll application timeout during month-end close',
    description: 'The payroll web app times out after 30 seconds when generating month-end reports. Began this week; smaller reports still complete.',
    category: 'Software',
    priority: 'High',
    status: 'In Progress',
    assigneeId: 'T-003',
    reporter: 'Nadia Osman',
    createdOffset: 10 * DAY,
    updatedOffset: 9 * DAY,
  },
  {
    title: 'Request: additional storage quota for design team',
    description: 'The design shared drive is at 98% capacity. Requesting a 500 GB increase so current projects can be archived properly.',
    category: 'Other',
    priority: 'Low',
    status: 'Open',
    assigneeId: null,
    reporter: 'Leo Tanaka',
    createdOffset: 11 * DAY,
    updatedOffset: 11 * DAY,
  },
  {
    title: 'Mouse and keyboard intermittently disconnect',
    description: 'Wireless peripherals drop for a few seconds several times an hour, mostly in the afternoon. Batteries replaced, receiver moved to a front port with no change.',
    category: 'Hardware',
    priority: 'Low',
    status: 'Closed',
    assigneeId: 'T-002',
    reporter: 'Sofia Marino',
    createdOffset: 12 * DAY,
    updatedOffset: 11 * DAY,
  },
  {
    title: 'Departed employee mailbox needs forwarding',
    description: 'Set up automatic forwarding of all mail for a departed employee to their manager for 30 days, then archive the mailbox.',
    category: 'Email',
    priority: 'Medium',
    status: 'Resolved',
    assigneeId: 'T-005',
    reporter: 'Rachel Adams',
    createdOffset: 13 * DAY,
    updatedOffset: 12 * DAY,
    history: [{ message: 'changed status from Open to Resolved', actor: 'Elena Rodriguez', offset: 12 * DAY }],
  },
];

function buildActivity(seed: SeedTicket, id: string): Ticket['activity'] {
  const entries: Ticket['activity'] = [
    {
      id: `${id}-a0`,
      type: 'created',
      message: 'created the ticket',
      actor: seed.reporter,
      createdAt: iso(seed.createdOffset),
    },
    ...(seed.history ?? []).map((h, i) => ({
      id: `${id}-h${i}`,
      type: h.message.includes('priority')
        ? ('priority' as const)
        : h.message.includes('assigned')
          ? ('assignment' as const)
          : ('status' as const),
      message: h.message,
      actor: h.actor,
      createdAt: iso(h.offset),
    })),
  ];
  return entries.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export const initialTickets: Ticket[] = seeds.map((seed, index) => {
  const id = `TKT-${String(1042 + index).padStart(4, '0')}`;
  const comments: Ticket['comments'] = seed.comment
    ? [
        {
          id: `${id}-c0`,
          author: seed.comment.author,
          content: seed.comment.content,
          createdAt: iso(seed.comment.offset),
        },
      ]
    : [];
  return {
    id,
    title: seed.title,
    description: seed.description,
    category: seed.category,
    priority: seed.priority,
    status: seed.status,
    assigneeId: seed.assigneeId,
    reporter: seed.reporter,
    createdAt: iso(seed.createdOffset),
    updatedAt: iso(seed.updatedOffset),
    comments,
    activity: buildActivity(seed, id),
  };
});
