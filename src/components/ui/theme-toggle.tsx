import { useTheme } from '@/src/contexts/ThemeContext';
import { Button } from './button';
import { SimpleTooltip } from './tooltip';
import { AppIcon } from '@/src/design-system/icons';

export function ThemeToggle({ lightDarkOnly = false }: { lightDarkOnly?: boolean }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const currentTheme = lightDarkOnly ? resolvedTheme : theme;
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

  const icons = {
    light: 'sun',
    dark: 'moon',
    system: 'monitor',
  };

  const labels = {
    light: 'Light mode',
    dark: 'Dark mode',
    system: 'System preference',
  };

  const IconName = icons[currentTheme];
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
        <AppIcon name={IconName} size={20} aria-hidden={true} />
      </Button>
    </SimpleTooltip>
  );
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: 'light' as const, label: 'Light', icon: 'sun' },
    { value: 'dark' as const, label: 'Dark', icon: 'moon' },
    { value: 'system' as const, label: 'System', icon: 'monitor' },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
      {options.map(({ value, label, icon }) => (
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
            <AppIcon name={icon} size={20} aria-hidden={true} />
          </button>
        </SimpleTooltip>
      ))}
    </div>
  );
}