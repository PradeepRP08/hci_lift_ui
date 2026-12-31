import { Link } from 'react-router';
import { Compass } from 'lucide-react';
import { useElevatorStore } from '../store/useElevatorStore';
import { getTranslations } from '../utils/i18n';

export function NotFoundPage() {
  const lang = useElevatorStore((s) => s.prefs.language);
  const t = getTranslations(lang);

  return (
    <div className="panel-surface p-10 flex flex-col items-center justify-center text-center gap-4 min-h-[420px]">
      <div className="w-16 h-16 rounded-2xl bg-card border border-border-strong flex items-center justify-center text-accent-cyan">
        <Compass className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 className="text-3xl font-extrabold text-text-primary">404 — {t.pageNotFound}</h1>
      <p className="text-sm text-text-secondary max-w-md">{t.pageNotFoundDesc}</p>
      <Link
        to="/deck"
        className="min-h-[56px] px-6 rounded-xl bg-accent-cyan text-text-on-cyan font-bold inline-flex items-center justify-center glow-cyan"
      >
        {t.returnDashboard}
      </Link>
    </div>
  );
}
