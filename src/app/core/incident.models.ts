export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface Incident {
  id: string;
  title: string;
  zone: string;
  reportedBy: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  createdAt: string;
  checklist: ChecklistItem[];
}

export interface NewIncidentDraft {
  title: string;
  zone: string;
  reportedBy: string;
  description: string;
  severity: Severity;
}
