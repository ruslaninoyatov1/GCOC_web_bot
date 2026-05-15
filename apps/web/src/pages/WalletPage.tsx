import { SectionHeader } from '../components/shared/SectionHeader';
import { useAppStore } from '../store/app-store';

export function WalletPage() {
  const user = useAppStore((state) => state.user);

  return (
    <div className="stack-lg">
      <section className="panel-surface">
        <SectionHeader
          title="Hamyon va sodiqlik"
          description="Hozircha bu bo'limning asosiy ko'rinishi tayyor. Keyingi bosqichda real tranzaksiyalar ulanadi."
        />
        <div className="triple-grid">
          <div className="metric-card">
            <span>Sodiqlik ballari</span>
            <strong>{user?.loyaltyPoints ?? 0}</strong>
          </div>
          <div className="metric-card">
            <span>Cashback</span>
            <strong>0 so&apos;m</strong>
          </div>
          <div className="metric-card">
            <span>Daraja</span>
            <strong>Boshlang'ich</strong>
          </div>
        </div>
      </section>
    </div>
  );
}


