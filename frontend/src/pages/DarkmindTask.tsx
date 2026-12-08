import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';
import { Button } from '@/components/ui';
import { Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';

type TaskStatus = 'idle' | 'submitted' | 'analyzing' | 'executing' | 'synthesizing' | 'completed' | 'error';

interface AgentActivity {
  id: string;
  name: string;
  specialization: string;
  type: 'planner' | 'researcher' | 'developer' | 'qa' | 'synthesizer';
  status: 'pending' | 'active' | 'completed' | 'error';
  message?: string;
  startedAt?: number;
  completedAt?: number;
  progress?: number;
}

interface TaskResult {
  summary: string;
  details: string;
  agents: AgentActivity[];
  artifacts?: { name: string; type: string; content: string }[];
}

const IconTarget = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>
);

const IconSend = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const IconSearch = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const IconGear = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const IconPuzzle = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
  </svg>
);

const IconCheck = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const IconX = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const IconBot = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const IconFolder = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const IconChat = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const IconBrain = ({ className }: { className?: string }) => (
  <svg className={cn("w-5 h-5", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const IconArrowLeft = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const IconCheckCircle = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const IconCopy = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const IconDownload = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const IconFile = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const IconCode = ({ className }: { className?: string }) => (
  <svg className={cn("w-4 h-4", className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
);

const AgentIcons = (type: string) => {
  switch (type) {
    case 'planner': return <IconBrain className="w-4 h-4" />;
    case 'researcher': return <IconSearch className="w-4 h-4" />;
    case 'developer': return <IconCode className="w-4 h-4" />;
    case 'qa': return <IconCheckCircle className="w-4 h-4" />;
    case 'synthesizer': return <IconPuzzle className="w-4 h-4" />;
    default: return <IconBot className="w-4 h-4" />;
  }
};

const AgentColors: Record<string, string> = {
  planner: 'accent-purple',
  researcher: 'accent-blue',
  developer: 'accent-green',
  qa: 'accent-orange',
  synthesizer: 'accent-red',
};

export default function DarkmindTask() {
  const navigate = useNavigate();
  const [taskInput, setTaskInput] = useState('');
  const [status, setStatus] = useState<TaskStatus>('idle');
  const [result, setResult] = useState<TaskResult | null>(null);
  const [agentActivities, setAgentActivities] = useState<AgentActivity[]>([]);
  const [showAgentDetails, setShowAgentDetails] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [activeTab, setActiveTab] = useState<'result' | 'artifacts' | 'log'>('result');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim() || status !== 'idle') return;

    setStatus('submitted');
    setError(null);
    setResult(null);

    const mockAgents: AgentActivity[] = [
      { id: '1', name: 'Planner', specialization: 'Task Decomposition', type: 'planner', status: 'pending', progress: 0 },
      { id: '2', name: 'Researcher', specialization: 'Information Gathering', type: 'researcher', status: 'pending', progress: 0 },
      { id: '3', name: 'Developer', specialization: 'Implementation', type: 'developer', status: 'pending', progress: 0 },
      { id: '4', name: 'QA', specialization: 'Verification', type: 'qa', status: 'pending', progress: 0 },
      { id: '5', name: 'Synthesizer', specialization: 'Result Synthesis', type: 'synthesizer', status: 'pending', progress: 0 },
    ];
    setAgentActivities(mockAgents);

    const phases: { status: TaskStatus; duration: number; agentIndex?: number; agentProgress?: number }[] = [
      { status: 'analyzing', duration: 1500, agentIndex: 0, agentProgress: 100 },
      { status: 'executing', duration: 3000, agentIndex: 1, agentProgress: 100 },
      { status: 'executing', duration: 2500, agentIndex: 2, agentProgress: 100 },
      { status: 'executing', duration: 1500, agentIndex: 3, agentProgress: 100 },
      { status: 'synthesizing', duration: 1500, agentIndex: 4, agentProgress: 100 },
      { status: 'completed', duration: 500 },
    ];

    for (const phase of phases) {
      await new Promise(resolve => setTimeout(resolve, phase.duration));
      setStatus(phase.status);

      const agentIndex = phase.agentIndex;
      if (agentIndex !== undefined) {
        setAgentActivities(prev => prev.map((a, i) => {
          if (i === agentIndex) {
            return { ...a, status: 'active', startedAt: Date.now(), progress: phase.agentProgress || 0 };
          }
          if (i < agentIndex) {
            return { ...a, status: 'completed', completedAt: Date.now(), progress: 100 };
          }
          return a;
        }));
      }
    }

    const mockResult: TaskResult = {
      summary: `Task completed: "${taskInput.substring(0, 80)}${taskInput.length > 80 ? '...' : ''}"`,
      details: `DARKMIND has analyzed your request and coordinated a multi-agent execution. The task was decomposed into subtasks, assigned to specialized agents, and synthesized into this comprehensive result.\n\n**Execution Summary:**\n- 5 agents participated\n- 4 execution phases completed\n- All verifications passed\n\n**Key Findings:**\n1. Task decomposition identified 5 primary workstreams\n2. Research agent gathered relevant context and best practices\n3. Developer agent produced implementation artifacts\n4. QA agent verified correctness and completeness\n5. Synthesizer compiled final deliverables`,
      agents: mockAgents.map(a => ({ ...a, status: 'completed' as const, completedAt: Date.now(), progress: 100 })),
      artifacts: [
        { name: 'Implementation Plan', type: 'markdown', content: '# Implementation Plan\n\n## Phase 1: Analysis\n...' },
        { name: 'Code Artifacts', type: 'code', content: '// Generated implementation\nfunction solve() {\n  // ...\n}' },
        { name: 'Test Results', type: 'json', content: '{"passed": 42, "failed": 0, "coverage": "94%"}' },
        { name: 'Documentation', type: 'markdown', content: '# API Documentation\n\n## Endpoints\n...' },
      ],
    };
    setResult(mockResult);
  };

  const handleNewTask = () => {
    setTaskInput('');
    setStatus('idle');
    setResult(null);
    setAgentActivities([]);
    setError(null);
    setShowAgentDetails(true);
    setActiveTab('result');
    textareaRef.current?.focus();
  };

  const getStatusLabel = (s: TaskStatus) => {
    const labels: Record<TaskStatus, string> = {
      idle: 'Готов к задаче',
      submitted: 'Задача принята',
      analyzing: 'Анализ задачи...',
      executing: 'Выполнение...',
      synthesizing: 'Синтез результатов...',
      completed: 'Завершено',
      error: 'Ошибка',
    };
    return labels[s];
  };

  const getStatusIcon = (s: TaskStatus) => {
    switch (s) {
      case 'idle': return <IconTarget />;
      case 'submitted': return <IconSend />;
      case 'analyzing': return <IconSearch />;
      case 'executing': return <IconGear />;
      case 'synthesizing': return <IconPuzzle />;
      case 'completed': return <IconCheck />;
      case 'error': return <IconX />;
    }
  };

  const isProcessing = status !== 'idle' && status !== 'completed' && status !== 'error';
  const overallProgress = status === 'completed' ? 100 : status === 'synthesizing' ? 90 : status === 'executing' ? 50 : status === 'analyzing' ? 20 : 0;

  return (
    <div className="min-h-screen bg-darkmind-bg-primary flex">
      <div className="w-full max-w-6xl mx-auto flex-1 p-6 lg:p-8">
        {/* Header */}
        <header className="mb-8 animate-in">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-darkmind-accent-purple-light flex items-center justify-center flex-shrink-0">
              <span className="text-darkmind-accent-purple font-bold text-h4">D</span>
            </div>
            <div>
              <h1 className="text-h1 font-bold text-darkmind-text-primary tracking-tight">DARKMIND</h1>
              <p className="text-body text-darkmind-text-secondary mt-1">
                Опишите задачу. DARKMIND разложит, спланирует, выполнит и верифицирует.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 px-5 py-3 bg-darkmind-bg-secondary rounded-xl border border-darkmind-border-primary">
            <div className="w-11 h-11 rounded-lg bg-darkmind-accent-purple/20 flex items-center justify-center flex-shrink-0">
              {getStatusIcon(status)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-darkmind-text-primary">{getStatusLabel(status)}</p>
              {isProcessing && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-darkmind-text-secondary">Общий прогресс</span>
                    <span className="font-medium text-darkmind-accent-purple">{overallProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-darkmind-accent-purple to-darkmind-accent-blue rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${overallProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            {status === 'completed' && (
              <Button variant="ghost" size="sm" onClick={handleNewTask} className="flex-shrink-0">
                <IconArrowLeft className="mr-1" />
                <span>Новая задача</span>
              </Button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Task Input / Result Area */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {status === 'idle' || status === 'submitted' ? (
              <Card variant="elevated" padding="lg" className="animate-in slide-in-from-bottom">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconTarget className="w-6 h-6 text-darkmind-accent-purple" />
                    Новая задача
                  </CardTitle>
                  <CardDescription>
                    Опишите, что должно сделать DARKMIND. Укажите цели, ограничения, стек технологий и критерии успеха.
                    Чем детальнее описание, тем лучше результат.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <form onSubmit={handleSubmit}>
                    <Textarea
                      ref={textareaRef}
                      value={taskInput}
                      onChange={(e) => setTaskInput(e.target.value)}
                      placeholder='Например: "Создай REST API для управления задачами с аутентификацией пользователей, CRUD для проектов и real-time уведомлениями на Node.js + TypeScript + WebSocket."'
                      rows={8}
                      className="min-h-[200px] font-mono text-sm"
                      disabled={isProcessing}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-caption text-darkmind-text-tertiary">
                        <IconBrain className="w-4 h-4" />
                        <span>Совет: добавьте контекст, ограничения, предпочтительный стек и критерии приёмки.</span>
                      </div>
                      <Button type="submit" size="lg" disabled={!taskInput.trim() || isProcessing} className="w-full sm:w-auto">
                        {isProcessing ? 'Обработка...' : 'Отправить в DARKMIND'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card variant="elevated" padding="lg" className="animate-in slide-in-from-bottom">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <IconCheck className="w-6 h-6 text-darkmind-accent-green" />
                        Результат выполнения
                      </CardTitle>
                      <CardDescription>DARKMIND завершил задачу</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleNewTask}>
                      <IconArrowLeft />
                      <span className="ml-1">Новая задача</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {error && (
                    <div className="p-4 bg-darkmind-accent-red-light border border-darkmind-accent-red rounded-xl animate-in">
                      <p className="text-darkmind-accent-red font-medium">{error}</p>
                    </div>
                  )}

                  {/* Tab Navigation */}
                  <div className="flex gap-1 bg-darkmind-bg-tertiary/50 rounded-xl p-1 border border-darkmind-border-primary/50">
                    {[
                      { id: 'result', label: 'Результат', icon: <IconFile className="w-4 h-4" /> },
                      { id: 'artifacts', label: 'Артефакты', icon: <IconCode className="w-4 h-4" />, count: result?.artifacts?.length || 0 },
                      { id: 'log', label: 'Лог агентов', icon: <IconBot className="w-4 h-4" /> },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={cn(
                          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                          activeTab === tab.id
                            ? 'bg-darkmind-bg-secondary text-darkmind-accent-purple shadow-md'
                            : 'text-darkmind-text-secondary hover:text-darkmind-text-primary hover:bg-darkmind-bg-hover/50'
                        )}
                      >
                        {tab.icon}
                        {tab.label}
                        {tab.count && <span className="badge badge-primary text-xs ml-1">{tab.count}</span>}
                      </button>
                    ))}
                  </div>

                  {/* Result Tab */}
                  {activeTab === 'result' && (
                    <div className="space-y-6 animate-in">
                      <div className="prose prose-dark max-w-none">
                        <h3 className="text-h4 font-semibold text-darkmind-text-primary mb-3 flex items-center gap-2">
                          <IconFile className="w-5 h-5 text-darkmind-accent-purple" />
                          Summary
                        </h3>
                        <p className="text-darkmind-text-secondary whitespace-pre-wrap bg-darkmind-bg-tertiary/30 p-4 rounded-xl border border-darkmind-border-primary/50">{result?.summary}</p>
                      </div>

                      <div className="prose prose-dark max-w-none">
                        <h3 className="text-h4 font-semibold text-darkmind-text-primary mb-3 flex items-center gap-2">
                          <IconCode className="w-5 h-5 text-darkmind-accent-blue" />
                          Details
                        </h3>
                        <div className="text-darkmind-text-secondary whitespace-pre-wrap bg-darkmind-bg-tertiary/30 p-5 rounded-xl border border-darkmind-border-primary/50 font-mono text-sm leading-relaxed">
                          {result?.details}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Artifacts Tab */}
                  {activeTab === 'artifacts' && result?.artifacts && result.artifacts.length > 0 && (
                    <div className="animate-in">
                      <h3 className="text-h4 font-semibold text-darkmind-text-primary mb-4 flex items-center gap-2">
                        <IconCode className="w-5 h-5 text-darkmind-accent-green" />
                        Артефакты ({result.artifacts.length})
                      </h3>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {result.artifacts.map((artifact, index) => (
                          <Card key={index} variant="outlined" padding="md" className="flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-medium text-darkmind-text-primary flex items-center gap-2">
                                <IconFile className="w-4 h-4 text-darkmind-accent-purple" />
                                {artifact.name}
                              </span>
                              <span className="badge badge-secondary text-xs">{artifact.type}</span>
                            </div>
                            <pre className="bg-darkmind-bg-primary p-4 rounded-lg text-sm text-darkmind-text-secondary overflow-auto max-h-64 whitespace-pre-wrap font-mono flex-1">
                              {artifact.content}
                            </pre>
                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-darkmind-border-primary/50">
                              <Button variant="ghost" size="sm" className="flex-1 justify-center">
                                <IconCopy className="mr-1" />
                                Копировать
                              </Button>
                              <Button variant="ghost" size="sm" className="flex-1 justify-center">
                                <IconDownload className="mr-1" />
                                Скачать
                              </Button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Log Tab */}
                  {activeTab === 'log' && (
                    <div className="animate-in">
                      <h3 className="text-h4 font-semibold text-darkmind-text-primary mb-4 flex items-center gap-2">
                        <IconBot className="w-5 h-5 text-darkmind-accent-orange" />
                        Лог выполнения агентов
                      </h3>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {result?.agents?.map((agent, idx) => (
                          <Card key={agent.id} variant="outlined" padding="md" className="animate-in stagger-1" style={{ animationDelay: `${idx * 50}ms` }}>
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                                `bg-[var(--color-${AgentColors[agent.type]}-light)] text-[var(--color-${AgentColors[agent.type]})]`
                              )}>
                                {AgentIcons(agent.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-darkmind-text-primary">{agent.name}</p>
                                  <span className="badge badge-secondary text-xs">{agent.specialization}</span>
                                </div>
                                <p className="text-sm text-darkmind-text-secondary mt-0.5">{agent.message || 'Выполнен успешно'}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="w-24 h-1.5 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                                  <div
                                    className={cn(
                                      "h-full rounded-full bg-gradient-to-r transition-all duration-700",
                                      `from-[var(--color-${AgentColors[agent.type]})] to-[var(--color-${AgentColors[agent.type]}-strong)]`
                                    )}
                                    style={{ width: `${agent.progress || 100}%` }}
                                  />
                                </div>
                                <span className={cn(
                                  "text-sm font-medium",
                                  agent.status === 'completed' ? 'text-darkmind-accent-green' : 'text-darkmind-text-tertiary'
                                )}>
                                  {agent.status === 'completed' ? '100%' : `${agent.progress || 0}%`}
                                </span>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {status === 'completed' && (
                    <div className="pt-4 mt-4 border-t border-darkmind-border-primary animate-in">
                      <p className="text-sm font-medium text-darkmind-accent-green flex items-center gap-2 justify-center">
                        <IconCheckCircle />
                        <span>Все агенты успешно завершили работу</span>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Agent Activity Panel */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Card variant="elevated" padding="md" className="sticky top-20 h-fit animate-in slide-in-from-right">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-h5 flex items-center gap-2">
                  <IconBot className="w-5 h-5 text-darkmind-accent-purple" />
                  Агенты DARKMIND
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAgentDetails(!showAgentDetails)}
                  className="text-caption"
                >
                  {showAgentDetails ? 'Скрыть детали' : 'Показать детали'}
                </Button>
              </div>

              {agentActivities.length === 0 ? (
                <div className="text-center py-10">
                  <IconBot className="w-16 h-16 mx-auto text-darkmind-text-tertiary mb-3" />
                  <p className="text-darkmind-text-secondary">Агенты ожидают задачу</p>
                  <p className="text-sm text-darkmind-text-tertiary mt-1">Отправьте задачу для запуска мультиагентного выполнения</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {agentActivities.map((agent) => (
                    <div key={agent.id} className="space-y-2 animate-in stagger-1">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-3 h-3 rounded-full flex-shrink-0",
                          agent.status === 'active' && 'bg-darkmind-accent-blue animate-pulse',
                          agent.status === 'completed' && 'bg-darkmind-accent-green',
                          agent.status === 'error' && 'bg-darkmind-accent-red',
                          agent.status === 'pending' && 'bg-darkmind-text-tertiary'
                        )} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={cn("font-medium text-sm", agent.status === 'active' ? 'text-darkmind-accent-blue' : 'text-darkmind-text-primary')}>
                              {agent.name}
                            </p>
                            <span className="badge badge-secondary text-xs">{agent.specialization}</span>
                          </div>
                          <p className="text-caption text-darkmind-text-tertiary truncate">{agent.message || 'Ожидание...'}</p>
                        </div>
                        <span className={cn(
                          "text-caption font-medium",
                          agent.status === 'active' && 'text-darkmind-accent-blue',
                          agent.status === 'completed' && 'text-darkmind-accent-green',
                          agent.status === 'error' && 'text-darkmind-accent-red',
                          agent.status === 'pending' && 'text-darkmind-text-tertiary'
                        )}>
                          {agent.status}
                        </span>
                      </div>
                      {showAgentDetails && agent.message && (
                        <div className="ml-8 pt-2 border-l border-darkmind-border-primary/50 pl-3">
                          <p className="text-sm text-darkmind-text-secondary">{agent.message}</p>
                          {agent.progress !== undefined && agent.progress < 100 && (
                            <div className="mt-2 w-full h-1 bg-darkmind-bg-tertiary rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full bg-gradient-to-r transition-all duration-500",
                                  `from-[var(--color-${AgentColors[agent.type]})] to-[var(--color-${AgentColors[agent.type]}-strong)]`
                                )}
                                style={{ width: `${agent.progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {status === 'completed' && (
                    <div className="pt-4 mt-4 border-t border-darkmind-border-primary animate-in">
                      <p className="text-sm font-medium text-darkmind-accent-green flex items-center gap-2 justify-center">
                        <IconCheckCircle />
                        <span>Все 5 агентов завершили выполнение</span>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Quick Actions */}
            <Card variant="outlined" padding="md" className="mt-4 animate-in slide-in-from-right stagger-2">
              <CardTitle className="text-h5 mb-4 flex items-center gap-2">
                <IconFile className="w-5 h-5 text-darkmind-accent-purple" />
                Быстрые действия
              </CardTitle>
              <div className="space-y-2">
                <Button variant="secondary" className="w-full justify-start" onClick={() => navigate('/workspace')}>
                  <IconChat className="mr-2" />
                  <span>Переключиться в AI Workspace</span>
                </Button>
                <Button variant="secondary" className="w-full justify-start" onClick={() => navigate('/darkmind/hub')}>
                  <IconBrain className="mr-2" />
                  <span>Просмотр режимов DARKMIND</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/projects')}>
                  <IconFolder className="mr-2" />
                  <span>Просмотр проектов</span>
                </Button>
              </div>
            </Card>

            {/* Tips */}
            <Card variant="outlined" padding="md" className="mt-4 animate-in slide-in-from-right stagger-3 border-darkmind-accent-purple/20">
              <CardTitle className="text-h5 mb-3 flex items-center gap-2">
                <IconBrain className="w-5 h-5 text-darkmind-accent-purple" />
                Советы для лучших результатов
              </CardTitle>
              <div className="space-y-3 text-sm">
                {[
                  'Чётко формулируйте цель и ожидаемый результат',
                  'Указывайте стек технологий и ограничения',
                  'Приводите примеры входных/выходных данных',
                  'Описывайте критерии приёмки и тестирования',
                  'Для сложных задач — разбивайте на этапы',
                ].map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-darkmind-text-secondary">
                    <span className="w-1.5 h-1.5 rounded-full bg-darkmind-accent-purple mt-2 flex-shrink-0" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}