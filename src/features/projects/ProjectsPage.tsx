import { useState } from 'react';
import { Archive, ArrowRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { selectAllProjects, selectAllTasks } from '@/app/store/selectors';
import { projectUnlinked } from '@/features/tasks/store/tasksSlice';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  useToast,
} from '@/shared/components';
import { createId, nowIso } from '@/shared/lib';
import type { Project } from '@/shared/types';
import type { ProjectFormValues } from '@/shared/validation';
import { ProjectFormModal } from './components/ProjectFormModal';
import { getProjectStats } from './lib/projectUtils';
import {
  projectAdded,
  projectArchiveToggled,
  projectDeleted,
  projectUpdated,
} from './store/projectsSlice';

export function ProjectsPage() {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();

  const projects = useAppSelector(selectAllProjects);
  const tasks = useAppSelector(selectAllTasks);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleSubmit = (values: ProjectFormValues) => {
    const timestamp = nowIso();
    if (editingProject) {
      dispatch(
        projectUpdated({
          id: editingProject.id,
          changes: {
            name: values.name.trim(),
            description: values.description.trim(),
            color: values.color,
          },
        }),
      );
      addToast({ title: 'Project updated', variant: 'success' });
      return;
    }

    const next: Project = {
      id: createId('proj'),
      name: values.name.trim(),
      description: values.description.trim(),
      color: values.color,
      isArchived: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    dispatch(projectAdded(next));
    addToast({ title: 'Project created', description: next.name, variant: 'success' });
  };

  const handleDelete = (projectId: string) => {
    dispatch(projectDeleted(projectId));
    dispatch(projectUnlinked(projectId));
    addToast({
      title: 'Project deleted',
      description: 'Associated tasks were unassigned cleanly.',
      variant: 'warning',
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Projects
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Organize tasks into focused streams and track live delivery progress.
          </p>
        </div>

        <Button
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => {
            setEditingProject(null);
            setIsModalOpen(true);
          }}
        >
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create a project to group tasks and monitor completion metrics."
          action={
            <Button
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingProject(null);
                setIsModalOpen(true);
              }}
            >
              Create Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const stats = getProjectStats(project.id, tasks);
            return (
              <Card key={project.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                      aria-hidden="true"
                    />
                    <Badge variant={project.isArchived ? 'neutral' : 'success'}>
                      {project.isArchived ? 'Archived' : 'Active'}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2">{project.name}</CardTitle>
                  <CardDescription>
                    {project.description || 'No description provided.'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-text-muted)]">Progress</span>
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        {stats.completionPercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${String(stats.completionPercent)}%`,
                          backgroundColor: project.color,
                        }}
                      />
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                    <div className="rounded-lg bg-[var(--color-surface-muted)] p-2">
                      <dt className="text-[var(--color-text-muted)]">Total</dt>
                      <dd className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                        {stats.total}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-muted)] p-2">
                      <dt className="text-[var(--color-text-muted)]">Done</dt>
                      <dd className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        {stats.completed}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-muted)] p-2">
                      <dt className="text-[var(--color-text-muted)]">Overdue</dt>
                      <dd className="mt-0.5 font-semibold text-red-600 dark:text-red-400">
                        {stats.overdue}
                      </dd>
                    </div>
                  </dl>
                </CardContent>

                <CardFooter className="justify-between">
                  <Link
                    to={`/tasks?project=${encodeURIComponent(project.id)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-brand-600)] hover:underline dark:text-[var(--color-brand-200)]"
                  >
                    View tasks
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={
                        project.isArchived
                          ? `Unarchive project ${project.name}`
                          : `Archive project ${project.name}`
                      }
                      title={project.isArchived ? 'Restore' : 'Archive'}
                      onClick={() => {
                        dispatch(projectArchiveToggled(project.id));
                      }}
                    >
                      <Archive className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit project ${project.name}`}
                      onClick={() => {
                        setEditingProject(project);
                        setIsModalOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete project ${project.name}`}
                      onClick={() => {
                        handleDelete(project.id);
                      }}
                      className="hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
        }}
        onSubmit={handleSubmit}
        initialProject={editingProject}
      />
    </div>
  );
}
