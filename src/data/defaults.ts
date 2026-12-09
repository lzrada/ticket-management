import { UserProfile, AppPreferences } from '@/types/technician';

export const defaultProfile: UserProfile = {
  name: 'Alex Turner',
  email: 'alex.turner@helpdesk.io',
  role: 'Helpdesk Administrator',
  company: 'Northwind Technologies',
};

export const defaultPreferences: AppPreferences = {
  emailNotifications: true,
  autoAssignNewTickets: false,
  compactTableView: false,
  itemsPerPage: 8,
};
