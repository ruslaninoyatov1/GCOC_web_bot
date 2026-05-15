import { SectionHeader } from '../components/shared/SectionHeader';

export function FriendsPage() {
  return (
    <div className="stack-lg">
      <section className="panel-surface">
        <SectionHeader
          title="Friends"
          description="Friend list, invite va play together flow uchun tayyor sahifa."
        />
        <div className="promo-card">
          <strong>Squad queue</strong>
          <p>Invite friend and book together features keyingi epiclarda shu page'ga ulanadi.</p>
        </div>
      </section>
    </div>
  );
}


