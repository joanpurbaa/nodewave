'use client';

import { useState, useRef } from 'react';
import {
  X,
  Lock,
  Paperclip,
  GitBranch,
  Clock,
  User,
  ChevronDown,
  Upload,
  Trash2,
  Plus,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { useUIStore } from '@/store/ui.store';
import { useAuthStore } from '@/store/auth.store';
import { useTaskDetail, useUpdateTaskStatus, useUpdateTaskDescription, useUpdateTaskAssignee, useAddDependency, useRemoveDependency, useUploadAttachment } from '@/hooks/use-tasks';
import { useProjects } from '@/hooks/use-projects';
import { userService } from '@/lib/services/user.service';
import { StatusLozenge } from '@/components/shared/status-lozenge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { Avatar } from '@/components/shared/avatar';
import { Skeleton } from '@/components/shared/skeleton';
import { TaskStatus } from '@/types';
import { formatDate, formatTime, formatRelativeTime, cn, STATUS_LABELS, AUDIT_ACTION_LABELS, formatFileSize } from '@/lib/utils/format';

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'blocked', 'done'];

export function TaskDrawer() {
  const { activeTaskId, closeTaskDrawer } = useUIStore();
  const user = useAuthStore((s) => s.user);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [assigneeMenuOpen, setAssigneeMenuOpen] = useState(false);
  const [depMenuOpen, setDepMenuOpen] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: task, isLoading } = useTaskDetail(activeTaskId);
  const { data: projects = [] } = useProjects();
  const updateStatus = useUpdateTaskStatus();
  const updateDesc = useUpdateTaskDescription();
  const updateAssignee = useUpdateTaskAssignee();
  const addDep = useAddDependency();
  const removeDep = useRemoveDependency();
  const uploadAttachment = useUploadAttachment();

  const allUsers = userService.getInternalUsers();
  const isClient = user?.role === 'client';
  const isPM = user?.role === 'pm';

  if (!activeTaskId) return null;

  const project = projects.find((p) => p.id === task?.projectId);

  const handleStatusChange = (status: TaskStatus) => {
    if (!task || !project) return;
    setStatusMenuOpen(false);
    updateStatus.mutate({ taskId: task.id, status, projectId: task.projectId });
  };

  const handleStartEditDesc = () => {
    if (!task) return;
    setDescValue(task.description);
    setEditingDesc(true);
  };

  const handleSaveDesc = () => {
    if (!task) return;
    updateDesc.mutate({ taskId: task.id, description: descValue });
    setEditingDesc(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !task) return;
    uploadAttachment.mutate({ taskId: task.id, file: { name: file.name, size: file.size, type: file.type } });
    e.target.value = '';
  };

  const canChangeStatus = !isClient && !(isPM && task?.status !== 'done');
  const canChangeStatusToDone = !isPM;
  const canEditDesc = isPM;
  const canManageDeps = isPM;
  const canUpload = !isClient;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/20" onClick={closeTaskDrawer} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[640px] bg-white shadow-2xl z-50 flex flex-col overflow-hidden border-l border-[#DFE1E6]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFE1E6] flex-shrink-0">
          {isLoading ? (
            <Skeleton className="h-4 w-32" />
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[#6B778C] font-medium">{task?.key}</span>
              {task?.isClientVisible && !isClient && (
                <span className="flex items-center gap-1 text-[10px] text-[#006644] bg-[#E3FCEF] px-1.5 py-0.5 rounded font-semibold">
                  <Eye className="w-2.5 h-2.5" />
                  Client Visible
                </span>
              )}
            </div>
          )}
          <button
            onClick={closeTaskDrawer}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F4F5F7] transition-colors"
          >
            <X className="w-4 h-4 text-[#42526E]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : !task ? (
            <div className="p-6 text-center text-sm text-[#6B778C]">Task not found</div>
          ) : (
            <div className="flex">
              {/* Main content */}
              <div className="flex-1 p-6 border-r border-[#DFE1E6] min-w-0">
                {/* Title */}
                <h1 className="text-xl font-semibold text-[#172B4D] leading-snug mb-4">
                  {task.isActuallyBlocked && (
                    <Lock className="w-4 h-4 inline mr-2 text-[#BF2600] -mt-0.5" />
                  )}
                  {task.title}
                </h1>

                {/* Blocked alert */}
                {task.isActuallyBlocked && (
                  <div className="bg-[#FFEBE6] border border-[#FFBDAD] rounded p-3 mb-4 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#BF2600] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-[#BF2600]">Waiting for dependencies</div>
                      <div className="text-xs text-[#BF2600] mt-0.5">
                        This task is blocked until all dependency tasks are completed.
                      </div>
                    </div>
                  </div>
                )}

                {/* Description */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[#172B4D] uppercase tracking-wider">Description</h3>
                    {canEditDesc && !editingDesc && (
                      <button
                        onClick={handleStartEditDesc}
                        className="text-xs text-[#0052CC] hover:text-[#0065FF]"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  {editingDesc ? (
                    <div className="space-y-2">
                      <textarea
                        value={descValue}
                        onChange={(e) => setDescValue(e.target.value)}
                        rows={5}
                        className="w-full text-sm text-[#172B4D] border border-[#0052CC] rounded p-2.5 resize-none outline-none bg-white"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveDesc}
                          className="px-3 py-1.5 bg-[#0052CC] text-white text-xs rounded font-medium hover:bg-[#0065FF]"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingDesc(false)}
                          className="px-3 py-1.5 text-xs text-[#42526E] rounded border border-[#DFE1E6] hover:bg-[#F4F5F7]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#42526E] leading-relaxed">
                      {task.description || <span className="text-[#97A0AF] italic">No description provided.</span>}
                    </p>
                  )}
                </div>

                {/* Dependencies */}
                {!isClient && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-semibold text-[#172B4D] uppercase tracking-wider flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5" />
                        Dependencies ({task.dependencies.length})
                      </h3>
                      {canManageDeps && (
                        <div className="relative">
                          <button
                            onClick={() => setDepMenuOpen(!depMenuOpen)}
                            className="text-xs text-[#0052CC] hover:text-[#0065FF] flex items-center gap-0.5"
                          >
                            <Plus className="w-3 h-3" />
                            Add
                          </button>
                          {depMenuOpen && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setDepMenuOpen(false)} />
                              <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-[#DFE1E6] rounded shadow-lg z-20 py-1 max-h-48 overflow-y-auto">
                                {/* Show tasks from same project that aren't already deps */}
                                {/* This is simplified - full impl would show all eligible tasks */}
                                <div className="px-3 py-2 text-xs text-[#6B778C]">Select a task to depend on</div>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    {task.dependencies.length === 0 ? (
                      <p className="text-xs text-[#97A0AF] italic">No dependencies.</p>
                    ) : (
                      <div className="space-y-2">
                        {task.dependencies.map((dep) => (
                          <div
                            key={dep.id}
                            className="flex items-center gap-2 p-2 bg-[#F4F5F7] rounded border border-[#DFE1E6]"
                          >
                            <span className="text-[11px] font-mono text-[#6B778C]">{dep.key}</span>
                            <span className="flex-1 text-xs text-[#172B4D] truncate">{dep.title}</span>
                            <StatusLozenge status={dep.status} size="sm" />
                            {dep.status !== 'done' && <Lock className="w-3 h-3 text-[#BF2600]" />}
                            {canManageDeps && (
                              <button
                                onClick={() => removeDep.mutate({ taskId: task.id, dependsOnTaskId: dep.id })}
                                className="hover:text-[#DE350B] transition-colors"
                              >
                                <Trash2 className="w-3 h-3 text-[#97A0AF]" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Attachments */}
                {!isClient && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-semibold text-[#172B4D] uppercase tracking-wider flex items-center gap-1.5">
                        <Paperclip className="w-3.5 h-3.5" />
                        Attachments ({task.attachments.length})
                      </h3>
                      {canUpload && (
                        <>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-[#0052CC] hover:text-[#0065FF] flex items-center gap-0.5"
                          >
                            <Upload className="w-3 h-3" />
                            Upload
                          </button>
                          <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleFileChange}
                          />
                        </>
                      )}
                    </div>
                    {task.attachments.length === 0 ? (
                      <p className="text-xs text-[#97A0AF] italic">No attachments.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {task.attachments.map((att) => (
                          <div key={att.id} className="flex items-center gap-2 p-2 bg-[#F4F5F7] rounded">
                            <Paperclip className="w-3.5 h-3.5 text-[#6B778C] flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="text-xs text-[#172B4D] truncate">{att.name}</div>
                              <div className="text-[10px] text-[#97A0AF]">{formatFileSize(att.size)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Activity Log */}
                {!isClient && task.activityLog.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#172B4D] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Activity
                    </h3>
                    <div className="space-y-3">
                      {task.activityLog.map((log) => {
                        const actor = allUsers.find((u) => u.id === log.actorId);
                        return (
                          <div key={log.id} className="flex gap-2">
                            {actor && <Avatar initials={actor.avatar} size="xs" />}
                            <div className="flex-1 min-w-0">
                              <div className="text-xs text-[#172B4D]">
                                <span className="font-medium">{actor?.name ?? 'Unknown'}</span>
                                {' '}
                                <span className="text-[#6B778C]">{AUDIT_ACTION_LABELS[log.action]}</span>
                                {log.action === 'task_status_changed' && (
                                  <span className="text-[#6B778C]">
                                    {' '}· {STATUS_LABELS[log.metadata.from as TaskStatus]} → {STATUS_LABELS[log.metadata.to as TaskStatus]}
                                  </span>
                                )}
                                {log.action === 'attachment_uploaded' && (
                                  <span className="text-[#6B778C]"> · {log.metadata.fileName as string}</span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#97A0AF] mt-0.5">
                                {formatTime(log.createdAt)} · {formatRelativeTime(log.createdAt)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar meta */}
              <div className="w-48 flex-shrink-0 p-4 space-y-5">
                {/* Status */}
                <div>
                  <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Status</div>
                  <div className="relative">
                    <button
                      onClick={() => !task.isActuallyBlocked && setStatusMenuOpen(!statusMenuOpen)}
                      disabled={task.isActuallyBlocked}
                      className={cn(
                        'flex items-center gap-1 w-full',
                        task.isActuallyBlocked && 'cursor-not-allowed opacity-75'
                      )}
                    >
                      <StatusLozenge status={task.status} size="sm" />
                      {!task.isActuallyBlocked && <ChevronDown className="w-3 h-3 text-[#6B778C]" />}
                    </button>
                    {statusMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setStatusMenuOpen(false)} />
                        <div className="absolute left-0 top-full mt-1 w-44 bg-white border border-[#DFE1E6] rounded shadow-lg z-20 py-1">
                          {STATUSES.filter((s) => s !== 'blocked').map((s) => {
                            const disabled = s === 'done' && isPM;
                            return (
                              <button
                                key={s}
                                onClick={() => !disabled && handleStatusChange(s)}
                                disabled={disabled}
                                className={cn(
                                  'flex items-center gap-2 w-full px-3 py-2 text-xs transition-colors',
                                  disabled
                                    ? 'opacity-40 cursor-not-allowed'
                                    : 'hover:bg-[#F4F5F7]',
                                  task.status === s && 'bg-[#DEEBFF]'
                                )}
                              >
                                <StatusLozenge status={s} size="sm" />
                                {disabled && <span className="text-[#97A0AF]">(PM restricted)</span>}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Assignee */}
                {!isClient && (
                  <div>
                    <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Assignee</div>
                    <div className="relative">
                      <button
                        onClick={() => isPM && setAssigneeMenuOpen(!assigneeMenuOpen)}
                        className={cn('flex items-center gap-2 w-full text-left', !isPM && 'cursor-default')}
                      >
                        {task.assignee ? (
                          <>
                            <Avatar initials={task.assignee.avatar} size="sm" />
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[#172B4D] truncate">{task.assignee.name}</div>
                              <div className="text-[10px] text-[#6B778C] truncate">{task.assignee.department}</div>
                            </div>
                          </>
                        ) : (
                          <span className="text-xs text-[#97A0AF]">Unassigned</span>
                        )}
                        {isPM && <ChevronDown className="w-3 h-3 text-[#6B778C] ml-auto" />}
                      </button>
                      {assigneeMenuOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setAssigneeMenuOpen(false)} />
                          <div className="absolute left-0 top-full mt-1 w-48 bg-white border border-[#DFE1E6] rounded shadow-lg z-20 py-1">
                            <button
                              onClick={() => { updateAssignee.mutate({ taskId: task.id, assigneeId: null }); setAssigneeMenuOpen(false); }}
                              className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-[#F4F5F7]"
                            >
                              <div className="w-6 h-6 rounded-full bg-[#DFE1E6]" />
                              <span className="text-[#6B778C]">Unassigned</span>
                            </button>
                            {allUsers.map((u) => (
                              <button
                                key={u.id}
                                onClick={() => { updateAssignee.mutate({ taskId: task.id, assigneeId: u.id }); setAssigneeMenuOpen(false); }}
                                className="flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-[#F4F5F7]"
                              >
                                <Avatar initials={u.avatar} size="sm" />
                                <div className="min-w-0">
                                  <div className="truncate font-medium text-[#172B4D]">{u.name}</div>
                                  <div className="text-[#97A0AF] text-[10px] truncate">{u.department}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Reporter */}
                {!isClient && (
                  <div>
                    <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Reporter</div>
                    <div className="flex items-center gap-2">
                      <Avatar initials={task.reporter.avatar} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#172B4D] truncate">{task.reporter.name}</div>
                        <div className="text-[10px] text-[#6B778C]">Reporter</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Priority */}
                <div>
                  <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Priority</div>
                  <PriorityBadge priority={task.priority} showLabel />
                </div>

                {/* Project */}
                <div>
                  <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Project</div>
                  {project ? (
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded text-white text-[8px] font-bold flex items-center justify-center" style={{ backgroundColor: project.color }}>
                        {project.key.slice(0, 2)}
                      </div>
                      <span className="text-xs text-[#172B4D] truncate">{project.name}</span>
                    </div>
                  ) : <span className="text-xs text-[#97A0AF]">—</span>}
                </div>

                {/* Dates */}
                {task.dueDate && (
                  <div>
                    <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Due Date</div>
                    <div className="text-xs text-[#172B4D]">{formatDate(task.dueDate)}</div>
                  </div>
                )}

                {task.estimatedHours && (
                  <div>
                    <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Time</div>
                    <div className="text-xs text-[#172B4D]">{task.loggedHours}h / {task.estimatedHours}h</div>
                    <div className="mt-1 h-1 bg-[#DFE1E6] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0052CC] rounded-full"
                        style={{ width: `${Math.min(100, (task.loggedHours / task.estimatedHours) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Created */}
                <div>
                  <div className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider mb-1.5">Created</div>
                  <div className="text-xs text-[#6B778C]">{formatRelativeTime(task.createdAt)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
