import AuthGate from '@/components/AuthGate';
import ScoutPage from './scout/page';

export default function HomePage() {
  return (
    <AuthGate>
      <ScoutPage />
    </AuthGate>
  );
}
