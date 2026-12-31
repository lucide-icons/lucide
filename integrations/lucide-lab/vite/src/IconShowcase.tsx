import { coconut, sausage } from '@lucide/lab';
import { Icon, LucideProvider } from 'lucide-react';

export default function IconShowcase() {
  return (
    <main aria-label="Lucide integration">
      <Icon
        data-testid="static-icon"
        iconNode={sausage}
      />
      <Icon
        data-testid="custom-icon"
        className="consumer-icon"
        color="red"
        iconNode={coconut}
        size={48}
        strokeWidth={4}
      />
      <LucideProvider
        color="purple"
        size={32}
      >
        <Icon
          data-testid="provider-icon"
          iconNode={sausage}
        />
      </LucideProvider>
    </main>
  );
}
