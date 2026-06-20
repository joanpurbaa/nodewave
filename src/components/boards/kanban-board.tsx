'use client';

import { useMemo } from 'react';
import { Task, TaskStatus, User } from '@/types';
import { KanbanColumn } from './kanban-column';
import { taskService } from '@/lib/services/task.service';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'blocked', 'done'];

interface KanbanBoardProps {
  tasks: Task[];
  users: User[];
  isLoading: boolean;
  onAddTask?: () => void;
  canAddTask?: boolean;
}

export function KanbanBoard({ tasks, users, isLoading, onAddTask, canAddTask }: KanbanBoardProps) {
  const columnTasks = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      blocked: [],
      done: [],
    };
    tasks.forEach((task) => {
      grouped[task.status].push(task);
    });
    return grouped;
  }, [tasks]);

  const dependencyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((task) => {
      counts[task.id] = task.dependencyIds.length;
    });
    return counts;
  }, [tasks]);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 min-h-[600px]">
      {COLUMNS.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={columnTasks[status]}
          users={users}
          dependencies={dependencyCounts}
          isLoading={isLoading}
          onAddTask={onAddTask}
          canAddTask={canAddTask}
        />
      ))}
    </div>
  );
}
