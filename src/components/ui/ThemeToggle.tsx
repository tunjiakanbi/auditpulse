// Theme controls (Figma: M3 Theme Segmented Button / Icon Button / Menu).
//   ThemeSegmented  — bottom of the navigation drawer (large). Native radio group:
//                     arrow keys move the selection, Tab leaves the group.
//   ThemeMenuButton — bottom of the rail (medium) and top app bar (compact).
//                     Menu button pattern with menuitemradio items.
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, Contrast, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useThemePref } from '../../lib/theme';
import type { ThemePref } from '../../lib/theme';
import { focusRing } from './buttons';

const OPTIONS: { value: ThemePref; label: string; Icon: LucideIcon }[] = [
  { value: 'system', label: 'System', Icon: Contrast },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

export function ThemeSegmented() {
  const [pref, setPref] = useThemePref();
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 px-1 text-xs font-medium text-m3-on-surface-variant">Theme</legend>
      <div className="grid h-10 grid-cols-3 overflow-hidden rounded-full border border-m3-outline">
        {OPTIONS.map(({ value, label, Icon }, i) => (
          <label
            key={value}
            className={`relative flex cursor-pointer items-center justify-center gap-1 text-xs font-medium text-m3-on-surface-variant transition-colors duration-200 ease-m3-standard has-[:checked]:bg-m3-secondary-container has-[:checked]:text-m3-on-secondary-container has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-m3-primary hover:bg-m3-on-surface/[0.08] has-[:checked]:hover:bg-m3-secondary-container ${
              i > 0 ? 'border-l border-m3-outline' : ''
            }`}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={pref === value}
              onChange={() => setPref(value)}
              className="sr-only"
            />
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ThemeMenuButton({ placement }: { placement: 'right-up' | 'down-left' }) {
  const [pref, setPref] = useThemePref();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const menuId = useId();
  const current = OPTIONS.find((o) => o.value === pref) ?? OPTIONS[0];

  // Focus the checked item when the menu opens; close on outside pointer.
  useEffect(() => {
    if (!open) return;
    itemRefs.current[OPTIONS.findIndex((o) => o.value === pref)]?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (value: ThemePref) => {
    setPref(value);
    close();
  };
  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    const focus = (n: number) => itemRefs.current[(n + OPTIONS.length) % OPTIONS.length]?.focus();
    if (e.key === 'ArrowDown') { e.preventDefault(); focus(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focus(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focus(0); }
    else if (e.key === 'End') { e.preventDefault(); focus(OPTIONS.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
    else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); choose(OPTIONS[i].value); }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Theme: ${current.label}`}
        title={`Theme: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); }
        }}
        className={`relative inline-flex size-10 items-center justify-center rounded-full text-m3-on-surface-variant before:absolute before:inset-0 before:rounded-full before:bg-current before:opacity-0 hover:before:opacity-[0.08] active:before:opacity-[0.12] ${focusRing}`}
      >
        <current.Icon className="size-6" aria-hidden />
      </button>
      {open && (
        <ul
          id={menuId}
          role="menu"
          aria-label="Theme"
          onKeyDown={onMenuKey}
          className={`absolute z-50 w-[220px] rounded-[4px] border border-m3-outline-variant bg-m3-container-high py-2 ${
            placement === 'right-up' ? 'bottom-0 left-full ml-2' : 'top-full right-0 mt-2'
          }`}
        >
          <li role="presentation" className="px-3 pt-1 pb-2 text-[11px] font-medium tracking-[0.5px] text-m3-on-surface-variant">
            THEME
          </li>
          {OPTIONS.map(({ value, label, Icon }, i) => {
            const on = value === pref;
            return (
              <li
                key={value}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                role="menuitemradio"
                aria-checked={on}
                tabIndex={-1}
                onClick={() => choose(value)}
                className={`flex h-12 cursor-pointer items-center gap-3 px-3 outline-none focus-visible:bg-m3-on-surface/[0.12] ${
                  on ? 'bg-m3-secondary-container text-m3-on-secondary-container' : 'text-m3-on-surface hover:bg-m3-on-surface/[0.08]'
                }`}
              >
                <Icon className="size-5" aria-hidden />
                <span className="grow text-base">{label}</span>
                {on && <Check className="size-5" aria-hidden />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
