import React from 'react';
import { cn } from '@/lib/utils';
import { Mode } from '@/lib/utils';

interface WorkspaceAreaProps {
  sidebarWidth: number;
  topBarHeight: number;
  activeView: string;
  mode: Mode;
  children?: React.ReactNode;
}

export function WorkspaceArea({
  sidebarWidth,
  topBarHeight,
  activeView,
  mode,
  children,
}: WorkspaceAreaProps) {
  const viewContent = getViewContent(activeView, mode);

  return (
    <main
      className="flex-1 overflow-auto"
      style={{
        left: sidebarWidth,
        top: topBarHeight,
        width: `calc(100% - ${sidebarWidth}px)`,
        height: `calc(100vh - ${topBarHeight}px)`,
      }}
      role="main"
      aria-label="Workspace area"
    >
      <div className="h-full p-6" data-testid="workspace-content">
        {children || viewContent}
      </div>
    </main>
  );
}

function getViewContent(activeView: string, mode: Mode): React.ReactNode {
  switch (activeView) {
    case 'dashboard':
      return <DashboardView mode={mode} />;
    case 'learning':
      return <LearningPathsView mode={mode} />;
    case 'projects':
      return <ProjectsView mode={mode} />;
    case 'knowledge':
      return <KnowledgeBaseView mode={mode} />;
    case 'settings':
      return <SettingsView mode={mode} />;
    case 'help':
      return <HelpView mode={mode} />;
    default:
      return <DashboardView mode={mode} />;
  }
}

// Dashboard View
function DashboardView({ mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-h2 font-semibold text-darkmind-text-primary">
          {mode === 'workspace' ? 'AI Workspace' : 'DARKMIND Mode'}
        </h1>
        <p className="mt-1 text-body text-darkmind-text-secondary">
          {mode === 'workspace'
            ? 'Your personal AI-powered workspace for learning, research, and development.'
            : 'Engage with DARKMIND for goal-oriented planning, execution, and verification.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Active Sessions"
          value="3"
          trend="+1 this week"
          iconName="Activity"
        />
        <StatCard
          title="Learning Progress"
          value="67%"
          trend="On track"
          iconName="TrendingUp"
        />
        <StatCard
          title="Projects"
          value="12"
          trend="2 active"
          iconName="FolderKanban"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="card-elevated">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-h5 font-medium">Recent Activity</h3>
              <button className="btn btn-ghost btn-sm text-body-sm">View all</button>
            </div>
            <ActivityList />
          </div>
        </Card>

        <Card className="card-elevated">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-h5 font-medium">Quick Actions</h3>
            </div>
            <QuickActions mode={mode} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  trend,
  iconName,
}: {
  title: string;
  value: string;
  trend: string;
  iconName: string;
}) {
  const icons: Record<string, React.ReactNode> = {
    Activity: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    TrendingUp: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    FolderKanban: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
      </svg>
    ),
  };

  return (
    <Card className="card-elevated">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-body-sm text-darkmind-text-secondary">{title}</p>
            <p className="mt-1 text-h3 font-semibold text-darkmind-text-primary">{value}</p>
            <p className="mt-1 text-caption text-darkmind-accent-green">{trend}</p>
          </div>
          <div className="p-2 rounded-lg bg-darkmind-accent-blueLight text-darkmind-accent-blue">
            {icons[iconName]}
          </div>
        </div>
      </div>
    </Card>
  );
}

function ActivityList() {
  const activities = [
    { time: '2 min ago', action: 'Started learning path', target: 'TypeScript Fundamentals', type: 'learning' },
    { time: '15 min ago', action: 'Completed task', target: 'React Hooks Deep Dive', type: 'complete' },
    { time: '1 hour ago', action: 'Created project', target: 'Personal Portfolio', type: 'create' },
    { time: '3 hours ago', action: 'Asked DARKMIND', target: 'Explain monads simply', type: 'query' },
  ];

  return (
    <div className="space-y-3">
      {activities.map((activity, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-darkmind-bg-hover transition-colors">
          <div className={cn(
            'w-2 h-2 rounded-full mt-2 flex-shrink-0',
            activity.type === 'learning' && 'bg-darkmind-accent-blue',
            activity.type === 'complete' && 'bg-darkmind-accent-green',
            activity.type === 'create' && 'bg-darkmind-accent-purple',
            activity.type === 'query' && 'bg-darkmind-accent-amber',
          )} />
          <div className="flex-1 min-w-0">
            <p className="text-body-sm text-darkmind-text-primary">
              <span className="font-medium">{activity.action}</span> {activity.target}
            </p>
            <p className="text-caption text-darkmind-text-muted">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function QuickActions({ mode }: { mode: Mode }) {
  const actions = mode === 'workspace' ? [
    { label: 'New Chat', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ), href: '#' },
    { label: 'Create Project', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    ), href: '#' },
    { label: 'Browse Library', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ), href: '#' },
    { label: 'View Progress', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ), href: '#' },
  ] : [
    { label: 'Define Goal', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ), href: '#' },
    { label: 'Review Plan', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ), href: '#' },
    { label: 'Check Status', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ), href: '#' },
  ];

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {actions.map((action, i) => (
        <a
          key={i}
          href={action.href}
          className="btn btn-secondary justify-start gap-3 h-auto py-3 px-4 hover:bg-darkmind-bg-hover transition-colors"
        >
          <span className="text-darkmind-text-muted">{action.icon}</span>
          <span className="text-body font-medium">{action.label}</span>
        </a>
      ))}
    </div>
  );
}

// Placeholder views
function LearningPathsView({ mode: _mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-h2 font-semibold">Learning Paths</h1>
        <p className="mt-1 text-body text-darkmind-text-secondary">
          Structured curricula for systematic skill development.
        </p>
      </div>
      <Card className="card-elevated">
        <div className="p-6 text-center text-darkmind-text-muted">
          <svg className="w-12 h-12 mx-auto mb-4 text-darkmind-border-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-body-lg">Learning paths coming soon</p>
          <p className="mt-1 text-body-sm">This view will display structured curricula and progress tracking.</p>
        </div>
      </Card>
    </div>
  );
}

function ProjectsView({ mode: _mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h2 font-semibold">Projects</h1>
          <p className="mt-1 text-body text-darkmind-text-secondary">
            Manage your practical projects and portfolio work.
          </p>
        </div>
        <button className="btn btn-primary">New Project</button>
      </div>
      <Card className="card-elevated">
        <div className="p-6 text-center text-darkmind-text-muted">
          <svg className="w-12 h-12 mx-auto mb-4 text-darkmind-border-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <p className="text-body-lg">Projects view coming soon</p>
          <p className="mt-1 text-body-sm">Kanban board, project details, and collaboration features.</p>
        </div>
      </Card>
    </div>
  );
}

function KnowledgeBaseView({ mode: _mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-h2 font-semibold">Knowledge Base</h1>
        <p className="mt-1 text-body text-darkmind-text-secondary">
          Your personal knowledge repository with vector search.
        </p>
      </div>
      <Card className="card-elevated">
        <div className="p-6 text-center text-darkmind-text-muted">
          <svg className="w-12 h-12 mx-auto mb-4 text-darkmind-border-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-body-lg">Knowledge base coming soon</p>
          <p className="mt-1 text-body-sm">Semantic search, document management, and cross-references.</p>
        </div>
      </Card>
    </div>
  );
}

function SettingsView({ mode: _mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in max-w-2xl">
      <div>
        <h1 className="text-h2 font-semibold">Settings</h1>
        <p className="mt-1 text-body text-darkmind-text-secondary">
          Configure your DARKMIND experience.
        </p>
      </div>

      <Card className="card-elevated">
        <div className="p-6 space-y-6">
          <section>
            <h2 className="text-h5 font-medium mb-4">Appearance</h2>
            <div className="space-y-4">
              <SettingRow
                label="Theme"
                description="Choose your preferred color scheme"
                action={
                  <select className="input w-auto" defaultValue="dark" disabled>
                    <option value="dark">Dark (default)</option>
                    <option value="light">Light (coming soon)</option>
                    <option value="system">System (coming soon)</option>
                  </select>
                }
              />
              <SettingRow
                label="Density"
                description="Adjust spacing and component sizing"
                action={
                  <select className="input w-auto" defaultValue="comfortable">
                    <option value="compact">Compact</option>
                    <option value="comfortable">Comfortable</option>
                    <option value="spacious">Spacious</option>
                  </select>
                }
              />
            </div>
          </section>

          <div className="divider" />

          <section>
            <h2 className="text-h5 font-medium mb-4">AI & Models</h2>
            <div className="space-y-4">
              <SettingRow
                label="Default Model"
                description="Primary model for AI Workspace chats"
                action={
                  <select className="input w-auto">
                    <option value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                    <option value="gpt-4o">GPT-4o</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    <option value="local">Local (Ollama)</option>
                  </select>
                }
              />
              <SettingRow
                label="DARKMIND Model"
                description="Model used for DARKMIND Mode orchestration"
                action={
                  <select className="input w-auto">
                    <option value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                    <option value="gpt-4o">GPT-4o</option>
                  </select>
                }
              />
            </div>
          </section>

          <div className="divider" />

          <section>
            <h2 className="text-h5 font-medium mb-4">Data & Privacy</h2>
            <div className="space-y-4">
              <SettingRow
                label="Data Retention"
                description="How long to keep conversation history"
                action={
                  <select className="input w-auto" defaultValue="365">
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                    <option value="forever">Forever</option>
                  </select>
                }
              />
              <SettingRow
                label="Telemetry"
                description="Send anonymous usage data to improve DARKMIND"
                action={
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked={true} />
                    <div className="w-11 h-6 bg-darkmind-border-primary peer-focus:ring-2 peer-focus:ring-darkmind-accent-blue peer-focus:ring-offset-2 peer-focus:ring-offset-darkmind-bg-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-darkmind-accent-blue"></div>
                  </label>
                }
              />
            </div>
          </section>
        </div>
      </Card>
    </div>
  );
}

function SettingRow({ label, description, action }: { label: string; description: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <p className="text-body font-medium">{label}</p>
        <p className="text-body-sm text-darkmind-text-muted">{description}</p>
      </div>
      <div className="flex-shrink-0">{action}</div>
    </div>
  );
}

function HelpView({ mode: _mode }: { mode: Mode }) {
  return (
    <div className="space-y-6 animate-in max-w-3xl">
      <div>
        <h1 className="text-h2 font-semibold">Help & Documentation</h1>
        <p className="mt-1 text-body text-darkmind-text-secondary">
          Get started with DARKMIND and find answers to common questions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <HelpCard
          title="Getting Started"
          description="Learn the basics of DARKMIND in 5 minutes"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          link="#"
        />
        <HelpCard
          title="AI Workspace Guide"
          description="Master the chat, research, and development tools"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          }
          link="#"
        />
        <HelpCard
          title="DARKMIND Mode"
          description="Understand goal-oriented planning and execution"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
          link="#"
        />
        <HelpCard
          title="Keyboard Shortcuts"
          description="Boost your productivity with shortcuts"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
          link="#"
        />
      </div>

      <Card className="card-elevated">
        <div className="p-6">
          <h3 className="text-h5 font-medium mb-4">Need more help?</h3>
          <div className="flex flex-wrap gap-3">
            <a href="#" className="btn btn-primary">Documentation</a>
            <a href="#" className="btn btn-secondary">Community Forum</a>
            <a href="#" className="btn btn-secondary">Report Issue</a>
          </div>
        </div>
      </Card>
    </div>
  );
}

function HelpCard({ title, description, icon, link }: { title: string; description: string; icon: React.ReactNode; link: string }) {
  return (
    <a href={link} className="card card-elevated p-5 hover:shadow-xl transition-shadow group">
      <div className="p-2 rounded-lg bg-darkmind-accent-blueLight text-darkmind-accent-blue mb-4 inline-block group-hover:bg-darkmind-accent-blue group-hover:text-darkmind-text-inverse transition-colors">
        {icon}
      </div>
      <h3 className="text-h5 font-medium mb-1">{title}</h3>
      <p className="text-body-sm text-darkmind-text-secondary">{description}</p>
    </a>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('card', className)}>{children}</div>;
}