'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FolderKanban, CheckSquare, X } from 'lucide-react';
import { useUIStore } from '@/store/ui.store';
import { useSearchTasks } from '@/hooks/use-tasks';
import { useProjects } from '@/hooks/use-projects';
import { StatusLozenge } from '@/components/shared/status-lozenge';
import { cn } from '@/lib/utils/format';

export function CommandPalette() {
  const { commandPaletteOpen, closeCommandPalette, openTaskDrawer } = useUIStore();
  const [query, setQuery] = useState('');
  const router = useRouter();

  const { data: tasks = [] } = useSearchTasks(query);
  const { data: projects = [] } = useProjects();

  const filteredProjects = query.length >= 1
    ? projects.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    : projects.slice(0, 3);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        commandPaletteOpen ? closeCommandPalette() : useUIStore.getState().openCommandPalette();
      }
      if (e.key === 'Escape') closeCommandPalette();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [commandPaletteOpen, closeCommandPalette]);

  useEffect(() => {
    if (!commandPaletteOpen) setQuery('');
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-black/40" onClick={closeCommandPalette} />
      <div className="relative w-full max-w-xl bg-white rounded-lg shadow-2xl border border-[#DFE1E6] overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#DFE1E6]">
          <Search className="w-4 h-4 text-[#6B778C] flex-shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Search tasks, projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm text-[#172B4D] placeholder:text-[#97A0AF] outline-none bg-transparent"
          />
          <button onClick={closeCommandPalette}>
            <X className="w-4 h-4 text-[#97A0AF] hover:text-[#172B4D]" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {/* Projects */}
          {filteredProjects.length > 0 && (
            <div>
              <div className="px-4 py-2 text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider">
                Projects
              </div>
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    router.push(`/projects/${project.id}`);
                    closeCommandPalette();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-[#F4F5F7] transition-colors text-left"
                >
                  <div
                    className="w-6 h-6 rounded text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: project.color }}
                  >
                    {project.key.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[#172B4D] font-medium truncate">{project.name}</div>
                    <div className="text-xs text-[#6B778C]">{project.key} · {project.taskCount} tasks</div>
                  </div>
                  <FolderKanban className="w-3.5 h-3.5 text-[#97A0AF]" />
                </button>
              ))}
            </div>
          )}

          {/* Tasks */}
          {tasks.length > 0 && (
            <div>
              <div className="px-4 py-2 text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider border-t border-[#DFE1E6]">
                Tasks
              </div>
              {tasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => {
                    openTaskDrawer(task.id);
                    closeCommandPalette();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-[#F4F5F7] transition-colors text-left"
                >
                  <CheckSquare className="w-4 h-4 text-[#0052CC] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[#172B4D] truncate">{task.title}</div>
                    <div className="text-xs text-[#6B778C]">{task.key}</div>
                  </div>
                  <StatusLozenge status={task.status} size="sm" />
                </button>
              ))}
            </div>
          )}

          {query.length >= 2 && tasks.length === 0 && filteredProjects.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-[#6B778C]">
              No results for &ldquo;{query}&rdquo;
            </div>
          )}

          {query.length === 0 && (
            <div className="px-4 py-3 border-t border-[#DFE1E6]">
              <div className="text-xs text-[#97A0AF]">
                Type to search tasks and projects · <kbd className="font-mono">Esc</kbd> to close
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
