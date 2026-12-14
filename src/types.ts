export type Lang = 'en' | 'th';

export type PageId =
  | 'dashboard'
  | 'handbook'
  | 'recruitment'
  | 'documents'
  | 'library'
  | 'handover';

export type ApplicantStatus =
  | 'Application Received'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Awaiting Job Confirmation'
  | 'Confirmed Employment'
  | 'Not Selected'
  | 'Withdrawn';

export interface Applicant {
  id: number;
  fullName: string;
  fullNameTh?: string;
  nickname: string;
  nicknameTh?: string;
  position: string;
  positionTh?: string;
  status: ApplicantStatus;
  phone: string;
  email: string;
  notes: string;
  notesTh?: string;
  appliedDate: string;
  lastUpdated: string;
}

export interface ChecklistItem {
  id: number;
  category: string;
  name: string;
  nameTh?: string;
  desc: string;
  descTh?: string;
  required: string;
  requiredTh?: string;
  instructions: string;
  instructionsTh?: string;
  owner: string;
  ownerTh?: string;
  status: 'Completed' | 'Pending';
  ref: string;
  notes: string;
  notesTh?: string;
  updatedAt?: string;
}

export interface ReferenceDocument {
  id: number;
  code: string;
  name: string;
  nameTh?: string;
  category: string;
  categoryTh?: string;
  purpose: string;
  purposeTh?: string;
  owner: string;
  ownerTh?: string;
  file: string;
  format: '.pdf' | '.docx' | '.xlsx';
  guidelines: string;
  guidelinesTh?: string;
  notes: string;
  notesTh?: string;
  updated: string;
  updatedTh?: string;
  status: 'Active' | 'Draft';
}

export interface WorkflowStep {
  id: number;
  title: string;
  titleTh?: string;
  desc: string;
  descTh?: string;
  done: boolean;
}

export type WorkflowKey = 'criminal' | 'onboarding';

export type TaskStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Pending'
  | 'Completed'
  | 'Overdue';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TodoTask {
  id: number;
  title: string;
  titleTh?: string;
  desc: string;
  descTh?: string;
  owner: string;
  ownerTh?: string;
  deadline: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
  notesTh?: string;
}

export interface HandoverRecord {
  id: number;
  name: string;
  nameTh?: string;
  desc: string;
  descTh?: string;
  prev: string;
  prevTh?: string;
  next: string;
  nextTh?: string;
  status: 'In Progress' | 'Pending' | 'Overdue' | 'Completed';
  done: string;
  doneTh?: string;
  pending: string;
  pendingTh?: string;
  steps: string;
  stepsTh?: string;
  deadline: string;
  docs: string;
  notes: string;
  notesTh?: string;
  handoverDate: string;
}
