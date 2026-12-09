export interface Technician {
  id: string;
  name: string;
  email: string;
  department: string;
  available: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  company: string;
}

export interface AppPreferences {
  emailNotifications: boolean;
  autoAssignNewTickets: boolean;
  compactTableView: boolean;
  itemsPerPage: number;
}
