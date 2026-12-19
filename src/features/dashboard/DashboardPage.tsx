import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  ListTodo,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppSelector } from '@/app/store/hooks';
import { selectActivityItems, selectAllProjects, selectAllTasks } from '@/app/store/selectors';
import { getProjectStats } from '@/features/projects/lib/projectUtils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/shared/components';
import { StatCard } from './components/StatCard';
import {
  computeDashboardMetrics,
  computePriorityDistribution,
  computeWeeklyCompletionTrend,
} from './lib/analytics';

export function DashboardPage() {
  const tasks = useAppSelector(selectAllTasks);
  const projects = useAppSelector(selectAllProjects);
  const activities = useAppSelector(selectActivityItems);

  const metrics = useMemo(() => computeDashboardMetrics(tasks), [tasks]);
  const priorityData = useMemo(() => computePriorityDistribution(tasks), [tasks]);
  const weeklyTrend = useMemo(() => computeWeeklyCompletionTrend(tasks), [tasks]);
  const recentActivities = useMemo(() => activities.slice(0, 6), [activities]);

  const hasPriorityTasks = priorityData.some((item) => item.count > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Dashboard &amp; Analytics
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Real-time productivity metrics derived from your workspace tasks.
          </p>
        </div>

        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-brand-600)] hover:underline dark:text-[var(--color-brand-200)]"
        >
          Manage tasks
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={metrics.total}
          helperText={`${String(metrics.inProgress)} currently in progress`}
          icon={<ListTodo className="h-5 w-5" aria-hidden="true" />}
          tone="brand"
        />
        <StatCard
          label="Completed"
          value={metrics.completed}
          helperText={`${String(metrics.completionRate)}% completion rate`}
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          tone="success"
        />
        <StatCard
          label="Pending"
          value={metrics.pending}
          helperText="Across backlog, todo, and review"
          icon={<Clock className="h-5 w-5" aria-hidden="true" />}
          tone="warning"
        />
        <StatCard
          label="Overdue"
          value={metrics.overdue}
          helperText={metrics.overdue > 0 ? 'Needs attention' : 'All caught up'}
          icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
          tone="danger"
        />
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No analytics yet"
          description="Create tasks in the Tasks view or Kanban Board to populate weekly trends and priority charts."
        />
      ) : (
        <>
          {/* Productivity progress strip */}
          <Card>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-[var(--color-text-primary)]">
                  Overall Workspace Completion
                </span>
                <span className="font-semibold text-[var(--color-brand-600)] dark:text-[var(--color-brand-200)]">
                  {metrics.completed} of {metrics.total} tasks ({metrics.completionRate}%)
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--color-brand-600)] transition-all"
                  style={{ width: `${String(metrics.completionRate)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Charts row */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Weekly Completion Trend</CardTitle>
                <CardDescription>Tasks created vs completed over the last 7 days.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyTrend} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface-elevated)',
                          borderColor: 'var(--color-border)',
                          borderRadius: '0.75rem',
                          color: 'var(--color-text-primary)',
                        }}
                      />
                      <Bar dataKey="created" name="Created" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Priority Distribution</CardTitle>
                <CardDescription>Task volume by urgency level.</CardDescription>
              </CardHeader>
              <CardContent>
                {hasPriorityTasks ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={priorityData.filter((item) => item.count > 0)}
                            dataKey="count"
                            nameKey="label"
                            innerRadius={45}
                            outerRadius={70}
                            paddingAngle={3}
                          >
                            {priorityData
                              .filter((item) => item.count > 0)
                              .map((entry) => (
                                <Cell key={entry.priority} fill={entry.color} />
                              ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'var(--color-surface-elevated)',
                              borderColor: 'var(--color-border)',
                              borderRadius: '0.75rem',
                              color: 'var(--color-text-primary)',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <ul className="grid w-full grid-cols-2 gap-2 text-xs">
                      {priorityData.map((item) => (
                        <li
                          key={item.priority}
                          className="flex items-center justify-between rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5"
                        >
                          <span className="inline-flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                          <span className="font-semibold text-[var(--color-text-primary)]">
                            {item.count}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          {/* Bottom row: projects & recent activity */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Project Overview</CardTitle>
                  <CardDescription>Delivery progress by project stream.</CardDescription>
                </div>
                <Link
                  to="/projects"
                  className="text-xs font-medium text-[var(--color-brand-600)] hover:underline dark:text-[var(--color-brand-200)]"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent>
                {projects.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)]">No projects created yet.</p>
                ) : (
                  <ul className="space-y-4">
                    {projects.slice(0, 5).map((project) => {
                      const stats = getProjectStats(project.id, tasks);
                      return (
                        <li key={project.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className="inline-flex items-center gap-2 font-medium text-[var(--color-text-primary)]">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: project.color }}
                                aria-hidden="true"
                              />
                              {project.name}
                            </span>
                            <span className="text-xs text-[var(--color-text-muted)]">
                              {stats.completed}/{stats.total} ({stats.completionPercent}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${String(stats.completionPercent)}%`,
                                backgroundColor: project.color,
                              }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="inline-flex items-center gap-2">
                  <History className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Latest task updates across your workspace.</CardDescription>
              </CardHeader>
              <CardContent>
                {recentActivities.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)]">No activity recorded yet.</p>
                ) : (
                  <ol className="space-y-3 border-l border-[var(--color-border)] pl-4">
                    {recentActivities.map((event) => (
                      <li key={event.id} className="relative text-sm">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-brand-500)]"
                        />
                        <p className="text-[var(--color-text-primary)]">{event.message}</p>
                        <time className="text-xs text-[var(--color-text-muted)]">
                          {new Date(event.timestamp).toLocaleString()}
                        </time>
                      </li>
                    ))}
                  </ol>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
