import { Card } from '../ui/Card';

interface ProviderCard {
  name: string;
  accent: string;
  flagship: string;
  midTier: string;
  small: string;
  supportsCaching: string;
}

const PROVIDERS: ProviderCard[] = [
  {
    name: 'OpenAI',
    accent: 'text-emerald-600 dark:text-emerald-400',
    flagship: 'GPT-5 / GPT-4o',
    midTier: 'GPT-5 Mini',
    small: 'GPT-5 Nano',
    supportsCaching: 'Prompt Cache + 50% Batch',
  },
  {
    name: 'Anthropic',
    accent: 'text-amber-600 dark:text-amber-400',
    flagship: 'Claude Opus 5.5',
    midTier: 'Claude Sonnet 5.5',
    small: 'Claude Haiku 5.5',
    supportsCaching: '90% Cache Read + 50% Batch',
  },
  {
    name: 'Google Gemini',
    accent: 'text-blue-600 dark:text-blue-400',
    flagship: 'Gemini 2.5 Pro',
    midTier: 'Gemini 2.5 Flash',
    small: 'Gemini 2.5 Flash-Lite',
    supportsCaching: 'Context Caching + 50% Batch',
  },
  {
    name: 'Mistral',
    accent: 'text-orange-600 dark:text-orange-400',
    flagship: 'Mistral Large 3',
    midTier: 'Mistral Small 4',
    small: 'Ministral 8B',
    supportsCaching: '50% Batch API',
  },
  {
    name: 'DeepSeek',
    accent: 'text-indigo-600 dark:text-indigo-400',
    flagship: 'DeepSeek V4 Pro',
    midTier: 'DeepSeek Flash',
    small: 'Off-Peak Routing',
    supportsCaching: 'Automatic Prefix Cache Hit',
  },
  {
    name: 'Groq / Together AI',
    accent: 'text-cyan-600 dark:text-cyan-400',
    flagship: 'Llama 3.3 70B',
    midTier: 'GPT-OSS 120B',
    small: 'Llama 3.1 8B Instant',
    supportsCaching: 'Low-Latency Batch & Cache',
  },
];

export function ProvidersSection() {
  return (
    <section className="border-b border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-slate-950 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Supported AI Providers
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Flagship, mid-tier, and compact pricing across 6 model ecosystems
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Every provider model table is traceable to official published documentation and
            evaluated for task suitability before any downgrade is recommended.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROVIDERS.map((provider) => (
            <Card key={provider.name} interactive className="p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className={`font-display text-base font-bold ${provider.accent}`}>
                  {provider.name}
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {provider.supportsCaching}
                </span>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Flagship</dt>
                  <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                    {provider.flagship}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Mid-Tier</dt>
                  <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                    {provider.midTier}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Small / Fast</dt>
                  <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                    {provider.small}
                  </dd>
                </div>
              </dl>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
