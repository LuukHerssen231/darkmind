import * as React from 'react';
import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface DropdownItem {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (value: string) => void;
  placement?: 'bottom' | 'top' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  width?: number | 'trigger';
  closeOnSelect?: boolean;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string; disabled?: boolean }[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
  error?: string;
}

export function Dropdown({
  trigger,
  items,
  onSelect,
  placement = 'bottom',
  align = 'start',
  width = 'trigger',
  closeOnSelect = true,
  disabled = false,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const handleClickOutside = (e: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
          if (triggerElementRef.current && !triggerElementRef.current.contains(e.target as Node)) {
            setIsOpen(false);
          }
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsOpen(false);
          triggerElementRef.current?.focus();
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, triggerElementRef]);

  if (!items.length) return <>{trigger}</>;

  const placements = {
    bottom: 'top-full mt-1',
    top: 'bottom-full mb-1',
    left: 'right-full mr-1',
    right: 'left-full ml-1',
  };

  const aligns = {
    start: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    end: 'right-0',
  };

  const dropdownContent = (
    <Fragment>
      {typeof trigger === 'object' && trigger !== null && 'type' in trigger && (trigger as React.ReactElement).type === 'button'
        ? // Trigger is already a button element — use it directly with our handlers
          (() => {
            const triggerEl = trigger as React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement>>;
            return React.cloneElement(triggerEl, {
              onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                if (!disabled) setIsOpen(!isOpen);
                triggerEl.props.onClick?.(e);
              },
              disabled: disabled || triggerEl.props.disabled,
              'aria-haspopup': true,
              'aria-expanded': isOpen,
            });
          })()
        : // Trigger is not a button — wrap in a button
          (
            <button
              ref={(el) => { triggerElementRef.current = el; }}
              type="button"
              onClick={() => !disabled && setIsOpen(!isOpen)}
              disabled={disabled}
              aria-haspopup="true"
              aria-expanded={isOpen}
              className="w-full"
            >
              {trigger}
            </button>
          )}

      {isOpen && (
        <div
          ref={dropdownRef}
          className={cn(
            'fixed z-dropdown min-w-[160px] bg-darkmind-bg-secondary rounded-lg border border-darkmind-border-primary shadow-lg',
            'animate-in fade-in zoom-in-95 duration-150',
            placements[placement],
            aligns[align]
          )}
          style={width === 'trigger' && triggerElementRef.current ? { width: `${triggerElementRef.current.offsetWidth}px` } : typeof width === 'number' ? { width: `${width}px` } : undefined}
          role="menu"
          tabIndex={-1}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return <div key={`divider-${index}`} className="h-px bg-darkmind-border-primary my-1" role="separator" />;
            }
            return (
              <button
                key={item.value}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) {
                    onSelect(item.value);
                    if (closeOnSelect) setIsOpen(false);
                  }
                }}
                className={cn(
                  'w-full px-4 py-2 text-left text-sm transition-colors',
                  'focus:outline-none focus:bg-darkmind-bg-hover',
                  item.danger
                    ? 'text-red-400 hover:bg-red-500/10'
                    : 'text-darkmind-text-primary hover:bg-darkmind-bg-hover',
                  item.disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                <div className="flex items-center gap-3">
                  {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Fragment>
  );

  if (typeof window === 'undefined') return <>{trigger}</>;
  return createPortal(dropdownContent, document.body);
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  className,
  label,
  error,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div ref={selectRef} className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-darkmind-text-primary mb-1.5">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          'w-full px-4 py-2 bg-darkmind-bg-tertiary border rounded-lg text-left',
          'focus:outline-none focus:ring-2 focus:ring-darkmind-accent-purple focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error ? 'border-red-500' : 'border-darkmind-border-primary',
          value || selectedOption ? 'text-darkmind-text-primary' : 'text-darkmind-text-secondary'
        )}
      >
        <div className="flex items-center justify-between">
          <span className="truncate pr-8">{selectedOption?.label || placeholder || 'Select...'}</span>
          <svg className={cn('w-4 h-4 flex-shrink-0 text-darkmind-text-secondary', isOpen && 'rotate-180')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {error && <p className="mt-1.5 text-sm text-red-500" role="alert">{error}</p>}

      {isOpen && (
        <div
          className="fixed z-popover mt-1 w-full bg-darkmind-bg-secondary rounded-lg border border-darkmind-border-primary shadow-lg max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
          role="listbox"
          aria-activedescendant={value}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled}
              onClick={() => {
                if (!option.disabled) {
                  onChange(option.value);
                  setIsOpen(false);
                }
              }}
              className={cn(
                'w-full px-4 py-2 text-left text-sm transition-colors',
                'focus:outline-none focus:bg-darkmind-bg-hover',
                option.value === value ? 'bg-darkmind-accent-purple-light text-darkmind-accent-purple' : 'text-darkmind-text-primary hover:bg-darkmind-bg-hover',
                option.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}