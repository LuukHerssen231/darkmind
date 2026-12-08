import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const modelData = [
  { name: 'GPT-4o', share: 40, color: 'from-darkmind-accent-green to-darkmind-accent-green-strong', text: 'text-darkmind-accent-green', border: 'border-darkmind-accent-green/30', bg: 'bg-darkmind-accent-green-light' },
  { name: 'Claude', share: 32, color: 'from-darkmind-accent-purple to-darkmind-accent-purple-strong', text: 'text-darkmind-accent-purple', border: 'border-darkmind-accent-purple/30', bg: 'bg-darkmind-accent-purple-light' },
  { name: 'Gemini', share: 25, color: 'from-darkmind-accent-blue to-darkmind-accent-blue-strong', text: 'text-darkmind-accent-blue', border: 'border-darkmind-accent-blue/30', bg: 'bg-darkmind-accent-blue-light' },
  { name: 'Mistral', share: 8, color: 'from-darkmind-accent-orange to-darkmind-accent-orange-strong', text: 'text-darkmind-accent-orange', border: 'border-darkmind-accent-orange/30', bg: 'bg-darkmind-accent-orange-light' },
];

const usageByDay = [
  { day: 'Пн', tokens: 1250, requests: 45 },
  { day: 'Вт', tokens: 1890, requests: 62 },
  { day: 'Ср', tokens: 2340, requests: 78 },
  { day: 'Чт', tokens: 1980, requests: 67 },
  { day: 'Пт', tokens: 2670, requests: 89 },
  { day: 'Сб', tokens: 1450, requests: 52 },
  { day: 'Вс', tokens: 980, requests: 34 },
];

export default function Analytics() {
  const totalTokens = usageByDay.reduce((sum, d) => sum + d.tokens, 0);
  const totalRequests = usageByDay.reduce((sum, d) => sum + d.requests, 0);
  const maxTokens = Math.max(...usageByDay.map((d) => d.tokens));

  return (
    <div className="min-h-screen bg-darkmind-bg-primary">
      <div className="max-w-7xl mx-auto px-6 space-y-8">
        {/* Header */}
        <section className="space-y-3">
          <h1 className="text-h1 font-bold text-darkmind-text-primary tracking-tight">Аналитика использования</h1>
          <p className="text-body text-darkmind-text-secondary">
            Статистика распределения токенов и активности по моделям.
          </p>
        </section>

        {/* Overview Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card variant="elevated" padding="md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-darkmind-accent-blue-light flex items-center justify-center">
                <svg className="w-6 h-6 text-darkmind-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-h3 font-bold text-darkmind-text-primary">{totalTokens.toLocaleString()}</p>
                <p className="text-body-sm text-darkmind-text-secondary">Всего токенов</p>
              </div>
            </CardContent>
          </Card>
          <Card variant="elevated" padding="md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-darkmind-accent-purple-light flex items-center justify-center">
                <svg className="w-6 h-6 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-h3 font-bold text-darkmind-text-primary">{totalRequests}</p>
                <p className="text-body-sm text-darkmind-text-secondary">Запросов</p>
              </div>
            </CardContent>
          </Card>
          <Card variant="elevated" padding="md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-darkmind-accent-green-light flex items-center justify-center">
                <svg className="w-6 h-6 text-darkmind-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-h3 font-bold text-darkmind-text-primary">2.4 GB</p>
                <p className="text-body-sm text-darkmind-text-secondary">Использовано памяти</p>
              </div>
            </CardContent>
          </Card>
          <Card variant="elevated" padding="md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-darkmind-accent-orange-light flex items-center justify-center">
                <svg className="w-6 h-6 text-darkmind-accent-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-h3 font-bold text-darkmind-text-primary">12.4%</p>
                <p className="text-body-sm text-darkmind-text-secondary">Рост за неделю</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Token Distribution by Model */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-darkmind-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75a3 3 0 105.333-1.195l-.667 2a3 3 0 001.195 3.33L19.5 17.25a3 3 0 00-5.333-1.194l-.667 2a3 3 0 105.333 1.195l2.667-8a3 3 0 00-1.195-3.33l-.667-2a3 3 0 10-5.333 1.194z" />
                  </svg>
                  Распределение токенов по моделям
                </CardTitle>
                <CardDescription className="text-body-sm">Доля использования каждой модели в общем объёме токенов</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-5">
                  {modelData.map((model) => {
                    const width = `${model.share}%`;
                    return (
                      <div key={model.name} className="space-y-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-body-sm font-medium text-darkmind-text-primary">{model.name}</span>
                          <span className={`text-body-sm font-bold ${model.text}`}>{model.share}%</span>
                        </div>
                        <div className="w-full h-3 bg-darkmind-bg-tertiary rounded-full overflow-hidden border border-darkmind-border-primary">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-1000 ease-out",
                              model.color
                            )}
                            style={{ width: '0%' }}
                          >
                            <div className="h-full rounded-full" style={{ width }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Usage Over Time */}
            <Card variant="elevated" padding="none" className="overflow-hidden">
              <CardHeader className="px-6 py-5 border-b border-darkmind-border-primary">
                <CardTitle className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-darkmind-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Активность по дням
                </CardTitle>
                <CardDescription className="text-body-sm">Токены и запросы за последние 7 дней</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-end gap-2 h-64">
                  {usageByDay.map((day) => {
                    const height = Math.round((day.tokens / maxTokens) * 100);
                    return (
                      <div key={day.day} className="flex flex-col items-center gap-2 w-full">
                        <div className={cn(
                          "w-full rounded-t-lg transition-all duration-500 hover:opacity-90",
                          'bg-gradient-to-t from-darkmind-accent-purple to-darkmind-accent-blue'
                        )} style={{ height: `${height}%` }} />
                        <span className="text-[11px] text-darkmind-text-tertiary">{day.day}</span>
                        <span className="text-[10px] text-darkmind-text-secondary">{day.tokens.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-4 text-[11px]">
                  {usageByDay.map((day) => (
                    <div key={day.day} className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-darkmind-accent-purple" />
                      <span className="text-darkmind-text-secondary">{day.day}: {day.tokens.toLocaleString()} ток.</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Model Details */}
            <Card variant="elevated" padding="md">
              <CardHeader>
                <CardTitle className="text-body-sm font-semibold text-darkmind-text-primary">Детали по моделям</CardTitle>
                <CardDescription className="text-caption text-darkmind-text-secondary">Среднее потребление и эффективность</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {modelData.map((model) => (
                  <div key={model.name} className="flex items-center justify-between p-3 rounded-lg bg-darkmind-bg-tertiary/50 border border-darkmind-border-primary">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", model.bg)}>
                        <span className={`text-[10px] font-bold ${model.text}`}>{model.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-body-sm font-medium text-darkmind-text-primary">{model.name}</p>
                        <p className="text-[11px] text-darkmind-text-secondary">{model.share}% от всех токенов</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-body-sm font-bold text-darkmind-text-primary">{model.share}%</p>
                      <p className="text-[10px] text-darkmind-text-tertiary">активно</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card variant="elevated" padding="md">
              <CardHeader>
                <CardTitle className="text-body-sm font-semibold text-darkmind-text-primary">Экспорт и отчёты</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start py-2.5 text-left size-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Экспорт CSV
                </Button>
                <Button variant="outline" className="w-full justify-start py-2.5 text-left size-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Скачать отчёт PDF
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start py-1.5 text-left text-darkmind-text-tertiary hover:text-darkmind-text-primary">
                  Настроить периодичность отчётов
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}