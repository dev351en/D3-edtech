import { SunIcon, MoonIcon, MonitorIcon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from './button';
import { SimpleTooltip } from './tooltip';

export function ThemeToggle({ lightDarkOnly = false }: { lightDarkOnly?: boolean }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const currentTheme = lightDarkOnly ? resolvedTheme : theme;
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

  const icons = {
    light: SunIcon,
    dark: MoonIcon,
    system: MonitorIcon,
  };

  const labels = {
    light: 'Light mode',
    dark: 'Dark mode',
    system: 'System preference',
  };

  const Icon = icons[currentTheme];
  const label = lightDarkOnly ? `Switch to ${labels[nextTheme].toLowerCase()}` : labels[currentTheme];

  return (
    <SimpleTooltip label={label}>
      <Button
        type="button"
        variant="ghost"
        size="lg"
        onClick={lightDarkOnly ? () => setTheme(nextTheme) : toggleTheme}
        aria-label={lightDarkOnly ? label : `Switch theme (current: ${label})`}
        className="rounded-lg"
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </Button>
    </SimpleTooltip>
  );
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: 'light' as const, label: 'Light', icon: SunIcon },
    { value: 'dark' as const, label: 'Dark', icon: MoonIcon },
    { value: 'system' as const, label: 'System', icon: MonitorIcon },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
      {options.map(({ value, label, icon: Icon }) => (
        <SimpleTooltip key={value} label={label}>
          <button
            type="button"
            onClick={() => setTheme(value)}
            className={`flex items-center justify-center w-11 h-11 rounded-md transition-all ${
              theme === value
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            aria-pressed={theme === value}
            aria-label={`Switch to ${label.toLowerCase()} mode`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </button>
        </SimpleTooltip>
      ))}
    </div>
  );
}
