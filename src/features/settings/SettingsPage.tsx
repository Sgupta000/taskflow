import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeMode } from '@/app/providers/ThemeProvider';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  useToast,
} from '@/shared/components';
import { appConfig } from '@/shared/config/env';

const THEME_OPTIONS: readonly { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: 'light', label: 'Light', icon: Sun },
  { mode: 'dark', label: 'Dark', icon: Moon },
  { mode: 'system', label: 'System', icon: Monitor },
];

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();

  const handleSelectTheme = (mode: ThemeMode, label: string) => {
    setTheme(mode);
    addToast({
      title: `Theme set to ${label}`,
      variant: 'success',
      durationMs: 2500,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Configure appearance and inspect workspace runtime configuration.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose how TaskFlow looks. System follows your operating system preference.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Theme preference">
            {THEME_OPTIONS.map(({ mode, label, icon: Icon }) => (
              <Button
                key={mode}
                variant={theme === mode ? 'primary' : 'outline'}
                leftIcon={<Icon className="h-4 w-4" aria-hidden="true" />}
                aria-pressed={theme === mode}
                onClick={() => {
                  handleSelectTheme(mode, label);
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Storage Diagnostics</CardTitle>
          <CardDescription>Active client-side persistence configuration.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[var(--color-text-muted)]">Driver</dt>
              <dd className="mt-0.5 font-medium capitalize text-[var(--color-text-primary)]">
                {appConfig.storageDriver}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Key Prefix</dt>
              <dd className="mt-0.5 font-mono text-xs font-medium text-[var(--color-text-primary)]">
                {appConfig.storagePrefix}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
