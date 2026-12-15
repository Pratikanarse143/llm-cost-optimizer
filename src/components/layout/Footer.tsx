import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 text-slate-950 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 17l6-6 4 4 6-8" />
                  <path d="M16 7h4v4" />
                </svg>
              </span>
              <span className="font-display text-base font-bold tracking-tight">
                LLM Cost Optimizer
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Deterministic AI API spend intelligence for engineering teams. Identify model
              downgrades, prompt caching gains, batch discounts, and intelligent routing without
              creating an account.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/#features" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/analyze" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                  Cost Analyzer
                </Link>
              </li>
              <li>
                <Link to="/docs" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                  Documentation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Supported Providers
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>OpenAI &middot; Anthropic</li>
              <li>Google Gemini &middot; Mistral</li>
              <li>DeepSeek &middot; Groq / Together AI</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} LLM Cost Optimizer. Deterministic Java &amp; React architecture.
          </p>
          <p>
            No account registration required &middot; Illustrative landing metrics labeled explicitly
          </p>
        </div>
      </div>
    </footer>
  );
}
