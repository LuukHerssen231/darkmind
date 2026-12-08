/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // DARKMIND Design Tokens - Dark Theme
        darkmind: {
          // Background layers
          bg: {
            primary: '#0a0b0d',      // Main background
            secondary: '#111317',    // Elevated surfaces (sidebar, panels)
            tertiary: '#181b20',     // Higher elevation (modals, dropdowns)
            hover: '#1e2128',        // Hover states
            active: '#252932',       // Active/pressed states
          },
          // Border colors
          border: {
            primary: '#252932',      // Default borders
            secondary: '#2d323c',    // Subtle borders
            focus: '#3b82f6',        // Focus rings (blue)
            error: '#ef4444',        // Error borders
          },
          // Text colors
          text: {
            primary: '#f1f3f5',      // Primary text
            secondary: '#adb5bd',    // Secondary text
            muted: '#6c757d',        // Muted/disabled text
            inverse: '#0a0b0d',      // Text on colored backgrounds
          },
          // Accent colors
          accent: {
            blue: '#3b82f6',         // Primary actions, links
            blueHover: '#2563eb',
            blueLight: '#1e3a5f',    // Blue tinted backgrounds
            green: '#22c55e',        // Success states
            greenLight: '#14532d',
            amber: '#f59e0b',        // Warning states
            amberLight: '#78350f',
            red: '#ef4444',          // Error/destructive
            redLight: '#7f1d1d',
            purple: '#a855f7',       // AI/DARKMIND mode accent
            purpleLight: '#3b0764',
          },
          // Semantic aliases
          surface: '#111317',
          surfaceElevated: '#181b20',
          surfaceHover: '#1e2128',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', 'monospace'],
      },
      fontSize: {
        'display': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'h1': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'h2': ['2.25rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        'h3': ['1.875rem', { lineHeight: '1.3' }],
        'h4': ['1.5rem', { lineHeight: '1.35' }],
        'h5': ['1.25rem', { lineHeight: '1.4' }],
        'h6': ['1rem', { lineHeight: '1.4', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.6' }],
        'body': ['1rem', { lineHeight: '1.5' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        'caption': ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.01em' }],
      },
      spacing: {
        '0': '0',
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '5': '1.25rem',   // 20px
        '6': '1.5rem',    // 24px
        '8': '2rem',      // 32px
        '10': '2.5rem',   // 40px
        '12': '3rem',     // 48px
        '16': '4rem',     // 64px
        '20': '5rem',     // 80px
        '24': '6rem',     // 96px,
      },
      borderRadius: {
        'none': '0',
        'sm': '0.25rem',   // 4px
        'md': '0.375rem',  // 6px
        'lg': '0.5rem',    // 8px
        'xl': '0.75rem',   // 12px
        '2xl': '1rem',     // 16px
        'full': '9999px',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.3)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3)',
        'xl': '0 20px 25px -5px rgb(0 0 0 / 0.5), 0 8px 10px -6px rgb(0 0 0 / 0.4)',
        'inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.3)',
        'focus': '0 0 0 3px rgb(59 130 246 / 0.4)',
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '200ms',
        'slow': '300ms',
      },
      transitionTimingFunction: {
        'default': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      zIndex: {
        'dropdown': '100',
        'sticky': '200',
        'modal': '300',
        'popover': '400',
        'tooltip': '500',
        'toast': '600',
      },
    },
  },
  plugins: [],
}