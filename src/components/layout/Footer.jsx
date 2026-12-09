import { Link } from 'react-router-dom';
import { MODEL_INFO } from '@/utils/constants';
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border px-4 py-5 sm:px-6 lg:px-8" data-testid="footer">
      <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>LungXAI · Clinical decision support only — not a substitute for professional diagnosis.</p>
        <div className="flex items-center gap-4">
          <span className="font-mono">
            {MODEL_INFO.name} 
          </span>
          <Link to="/help" className="hover:text-foreground">
            Documentation
          </Link>
          <Link to="/help#contact" className="hover:text-foreground">
            Support
          </Link>
        </div>
      </div>
    </footer>
  );
}
