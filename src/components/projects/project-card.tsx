'use client';

import Link from 'next/link';
import { ProjectWithProgress } from '@/types';
import { ProjectStatusLozenge } from '@/components/shared/status-lozenge';
import { ProgressBar } from '@/components/shared/progress-bar';
import { Avatar } from '@/components/shared/avatar';
import { formatDate } from '@/lib/utils/format';
import { CheckSquare, Clock } from 'lucide-react';

interface ProjectCardProps {
  project: ProjectWithProgress;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/projects/${project.id}`}>
      <div className="bg-white border border-[#DFE1E6] rounded p-4 hover:shadow-md hover:border-[#B3D4FF] transition-all cursor-pointer group h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-8 h-8 rounded font-bold text-white text-sm flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: project.color }}
          >
            {project.key.slice(0, 2)}
          </div>
          <ProjectStatusLozenge status={project.status} />
        </div>

        {/* Name */}
        <h3 className="text-sm font-semibold text-[#172B4D] group-hover:text-[#0052CC] transition-colors mb-1 line-clamp-1">
          {project.name}
        </h3>
        <div className="text-xs font-mono text-[#97A0AF] mb-2">{project.key}</div>

        {/* Description */}
        <p className="text-xs text-[#6B778C] leading-relaxed mb-4 flex-1 line-clamp-2">
          {project.description}
        </p>

        {/* Progress */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider">Progress</span>
            <span className="text-xs font-bold text-[#172B4D]">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} size="sm" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#F4F5F7]">
          <div className="flex items-center gap-3 text-[11px] text-[#6B778C]">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              {project.taskCount}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(project.endDate)}
            </span>
          </div>
          <Avatar initials={project.owner.avatar} name={project.owner.name} size="xs" tooltip />
        </div>
      </div>
    </Link>
  );
}
