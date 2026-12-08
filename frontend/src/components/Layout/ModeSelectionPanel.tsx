import { MODES } from '@/lib/utils';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function ModeSelectionPanel() {
  const modes = MODES.filter(m => m.id !== 'workspace');

  return (
    <aside className="w-96 lg:w-[380px] bg-darkmind-bg-secondary border-l border-darkmind-border-primary flex flex-col hidden lg:flex">
      <div className="p-6 border-b border-darkmind-border-primary">
        <h2 className="text-h5 font-semibold text-darkmind-text-primary">Выбор режима</h2>
        <p className="text-sm text-darkmind-text-secondary mt-1">Выберите подходящий режим работы:</p>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          {modes.map((mode) => (
            <NavLink
              key={mode.id}
              to={`/mode/${mode.id}`}
              className={cn(
                'relative p-4 rounded-xl border transition-all',
                'hover:bg-darkmind-bg-hover hover:border-darkmind-accent-purple/50',
                'group'
              )}
            >
              <div className="w-10 h-10 rounded-lg bg-darkmind-bg-tertiary flex items-center justify-center mb-3 group-hover:bg-darkmind-accent-purple/20 transition-colors">
                <span className="text-2xl">{mode.icon}</span>
              </div>
              <h3 className="font-semibold text-darkmind-text-primary group-hover:text-darkmind-accent-purple transition-colors">{mode.name}</h3>
              <p className="text-xs text-darkmind-text-secondary mt-1 line-clamp-2">{mode.description}</p>
            </NavLink>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-darkmind-border-primary">
        <button className="w-full btn-primary btn-lg btn-block group">
          Начать работу
          <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
        <p className="text-center text-xs text-darkmind-text-tertiary mt-3">
          Ваш личный ИИ-ассистент для обучения, работы и разработки
        </p>
      </div>
    </aside>
  );
}