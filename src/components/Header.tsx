import Link from 'next/link';
import { Brain } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold text-primary hover:text-primary/80 transition-colors">
          <Brain className="w-7 h-7" />
          <span>Reframing Playground</span>
        </Link>
        {/* Navigation items can be added here if needed */}
      </div>
    </header>
  );
}
