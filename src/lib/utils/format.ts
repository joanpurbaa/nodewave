import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TaskStatus, TaskPriority, ProjectStatus, AuditAction } from '@/types';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} at ${formatTime(iso)}`;
}

export function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  done: 'Done',
};

export const STATUS_COLORS: Record<TaskStatus, { bg: string; text: string; border: string }> = {
  todo: { bg: 'bg-[#DFE1E6]', text: 'text-[#42526E]', border: 'border-[#C1C7D0]' },
  in_progress: { bg: 'bg-[#DEEBFF]', text: 'text-[#0052CC]', border: 'border-[#B3D4FF]' },
  blocked: { bg: 'bg-[#FFEBE6]', text: 'text-[#BF2600]', border: 'border-[#FFBDAD]' },
  done: { bg: 'bg-[#E3FCEF]', text: 'text-[#006644]', border: 'border-[#ABF5D1]' },
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'text-[#42526E]',
  medium: 'text-[#FF8B00]',
  high: 'text-[#DE350B]',
  critical: 'text-[#BF2600]',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'Active',
  on_hold: 'On Hold',
  completed: 'Completed',
  archived: 'Archived',
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, { bg: string; text: string }> = {
  active: { bg: 'bg-[#E3FCEF]', text: 'text-[#006644]' },
  on_hold: { bg: 'bg-[#FFFAE6]', text: 'text-[#974F0C]' },
  completed: { bg: 'bg-[#DEEBFF]', text: 'text-[#0052CC]' },
  archived: { bg: 'bg-[#DFE1E6]', text: 'text-[#42526E]' },
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  task_created: 'created task',
  task_status_changed: 'changed status',
  task_description_updated: 'updated description',
  task_assignee_changed: 'changed assignee',
  task_dependency_added: 'added dependency',
  task_dependency_removed: 'removed dependency',
  attachment_uploaded: 'uploaded attachment',
  project_created: 'created project',
  project_updated: 'updated project',
  user_login: 'logged in',
  user_logout: 'logged out',
};
