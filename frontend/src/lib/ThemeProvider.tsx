export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Тема применяется хуком useTheme из src/lib/usePersistence (используется в TopBar).
  // Этот провайдер оставлен для совместимости с маршрутами в routes.tsx.
  return <>{children}</>;
}
