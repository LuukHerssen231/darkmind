import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Mode = 'workspace' | 'darkmind';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  disabled?: boolean;
  badge?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}