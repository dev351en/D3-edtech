import { SunIcon, MoonIcon, MonitorIcon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from './button';
import { Tooltip } from 'antd';

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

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

  const Icon = icons[theme];

  return (
    <Tooltip title={labels[theme]}>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleTheme}
        aria-label={`Switch theme (current: ${labels[theme]})`}
        className="p-1.5 rounded-lg transition-colors hover:bg-muted"
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}

export function ThemeSelector() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const options = [
    { value: 'light' as const, label: 'Light', icon: SunIcon },
    { value: 'dark' as const, label: 'Dark', icon: MoonIcon },
    { value: 'system' as const, label: 'System', icon: MonitorIcon },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
      {options.map(({ value, label, icon: Icon }) => (
        <Tooltip key={value} title={label}>
          <button
            type="button"
            onClick={() => setTheme(value)}
            className={`flex items-center justify-center w-8 h-8 rounded-md transition-all ${
              theme === value
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            aria-pressed={theme === value}
            aria-label={`Switch to ${label.toLowerCase()} mode`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </button>
        </Tooltip>
      ))}
    </div>
  );
}