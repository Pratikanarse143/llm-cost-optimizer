import { MODELS, getModelById } from './models.ts';
import type {
  AuditSummary,
  LineCostBreakdown,
  LlmModelSpec,
  ModelComparisonOption,
  QualityRequirement,
  TaskCapability,
  TaskType,
  WorkloadLine,
} from './types.ts';

export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export const ROUTING_EASY_SHARE_BY_TASK: Record<TaskType, { share: number; rationale: string }> = {
  classification: {
    share: 0.6,
    rationale: '60% of classification/extraction inputs match high-confidence patterns suitable for a small model.',
  },
  summarisation: {
    share: 0.45,
    rationale: '45% of documents are short/single-topic and summarise cleanly on a lightweight tier.',
  },
  chat: {
    share: 0.4,
    rationale: '40% of support/chat turns are greetings, FAQs, or simple clarifications.',
  },
  rag: {
    share: 0.35,
    rationale: '35% of RAG queries are direct single-chunk factual lookups rather than multi-hop synthesis.',
  },
  code: {
    share: 0.25,
    rationale: '25% of code requests are boilerplate, docstrings, or lint fixes; 75% stay on the primary model.',
  },
  agentic: {
    share: 0.2,
    rationale: '20% of agentic turns are simple formatting/validation steps while 80% require full planning.',
  },
};

export function meetsQualityRequirement(
  capability: TaskCapability,
  requirement: QualityRequirement,
): boolean {
  if (capability === 'unsuitable') return false;
  if (requirement === 'frontier') return capability === 'frontier';
  if (requirement === 'good_enough') {
    return capability === 'frontier' || capability === 'strong';
  }
  return capability === 'frontier' || capability === 'strong' || capability === 'capable';
}

export function computeRawMonthlyCost(
  model: LlmModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
): number {
  const safeReq = Math.max(0, requestsPerMonth);
  const safeIn = Math.max(0, avgInputTokens);
  const safeOut = Math.max(0, avgOutputTokens);
  const inputMillions = (safeReq * safeIn) / 1_000_000;
  const outputMillions = (safeReq * safeOut) / 1_000_000;
  return inputMillions * model.inputPer1M + outputMillions * model.outputPer1M;
}

export function computeCachingSavings(
  model: LlmModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  repeatedPrefixPct: number,
): { savingsUsd: number; note: string } {
  const pct = Math.min(100, Math.max(0, repeatedPrefixPct)) / 100;
  if (pct <= 0 || requestsPerMonth <= 0 || avgInputTokens <= 0) {
    return { savingsUsd: 0, note: 'No repeated prompt prefix configured.' };
  }
  if (!model.caching.supported) {
    return {
      savingsUsd: 0,
      note: `${model.name} does not expose discounted prompt caching.`,
    };
  }
  const prefixTokensPerReq = avgInputTokens * pct;
  if (prefixTokensPerReq < model.caching.minPrefixTokens) {
    return {
      savingsUsd: 0,
      note: `Repeated prefix (~${Math.round(prefixTokensPerReq)} tokens) is below ${model.name}'s ${model.caching.minPrefixTokens}-token cache minimum.`,
    };
  }

  const prefixMillions = (requestsPerMonth * prefixTokensPerReq) / 1_000_000;
  const uncachedCost = prefixMillions * model.inputPer1M;

  // Estimate cache miss/write frequency from TTL windows per 30-day month (43,200 minutes)
  const ttlMinutes = Math.max(1, model.caching.ttlMinutes);
  const windowsPerMonth = 43_200 / ttlMinutes;
  const missRate = Math.min(0.8, windowsPerMonth / Math.max(1, requestsPerMonth));
  const hitRate = 1 - missRate;

  const cachedCost =
    prefixMillions * (hitRate * model.caching.readPer1M + missRate * model.caching.writePer1M);

  const netSavings = Math.max(0, uncachedCost - cachedCost);
  if (netSavings <= 0.01) {
    return {
      savingsUsd: 0,
      note: 'Request volume is too sparse to amortize cache write TTL overhead.',
    };
  }

  return {
    savingsUsd: netSavings,
    note: `Caches ~${Math.round(prefixTokensPerReq)} prefix tokens (${Math.round(hitRate * 100)}% estimated cache hit rate).`,
  };
}

function buildTradeOffNote(
  option: LlmModelSpec,
  current: LlmModelSpec,
  taskType: TaskType,
): string {
  if (option.id === current.id) {
    return 'Current baseline model already active on this workload.';
  }
  const cap = option.taskCapability[taskType];
  if (option.tier === 'smallest') {
    return `${cap.toUpperCase()} tier for ${taskType}; minimal latency and lowest cost, best for clear/bounded prompts.`;
  }
  if (option.tier === 'mid') {
    return `${cap.toUpperCase()} tier for ${taskType}; balances lower per-token rates with strong reasoning headroom.`;
  }
  return `${cap.toUpperCase()} tier for ${taskType}; preserves flagship quality while lowering provider list rates.`;
}

export function calculateLineBreakdown(line: WorkloadLine): LineCostBreakdown {
  const currentModel = getModelById(line.modelId);
  const reqs = Math.max(0, Number(line.requestsPerMonth) || 0);
  const inTok = Math.max(0, Number(line.avgInputTokens) || 0);
  const outTok = Math.max(0, Number(line.avgOutputTokens) || 0);
  const prefixPct = Math.min(100, Math.max(0, Number(line.repeatedPrefixPct) || 0));
  const batchPct = Math.min(100, Math.max(0, Number(line.batchablePct) || 0));

  // Step 0: Current Monthly Spend
  const currentMonthlyUsd = computeRawMonthlyCost(currentModel, reqs, inTok, outTok);

  // Eligible models meeting quality requirement for task type
  const eligible = MODELS.filter((m) =>
    meetsQualityRequirement(m.taskCapability[line.taskType], line.qualityRequirement),
  );

  const ranked = (eligible.length > 0 ? eligible : [currentModel])
    .map((m) => ({
      model: m,
      rawCost: computeRawMonthlyCost(m, reqs, inTok, outTok),
    }))
    .sort((a, b) => a.rawCost - b.rawCost);

  // Step 1: Model Downgrade (only take savings if strictly cheaper than current)
  const cheapestEligible = ranked[0]!;
  const shouldDowngrade = cheapestEligible.rawCost < currentMonthlyUsd - 0.001;
  const recommendedModel = shouldDowngrade ? cheapestEligible.model : currentModel;
  const postDowngradeUsd = shouldDowngrade ? cheapestEligible.rawCost : currentMonthlyUsd;
  const downgradeSavingsUsd = Math.max(0, currentMonthlyUsd - postDowngradeUsd);

  // Step 2: Prompt Caching (strictly on recommendedModel, never on old model!)
  const cachingResult = computeCachingSavings(recommendedModel, reqs, inTok, prefixPct);
  const cachingSavingsUsd = Math.min(postDowngradeUsd, cachingResult.savingsUsd);
  const postCachingUsd = Math.max(0, postDowngradeUsd - cachingSavingsUsd);

  // Step 3: Batch Pricing (strictly on remaining post-caching spend!)
  let batchSavingsUsd = 0;
  let batchNote = 'No async traffic flagged for 24h batch processing.';
  if (batchPct > 0 && recommendedModel.batchDiscount > 0 && postCachingUsd > 0) {
    const batchFraction = batchPct / 100;
    if (recommendedModel.batchStacksWithCache) {
      batchSavingsUsd = postCachingUsd * batchFraction * recommendedModel.batchDiscount;
      batchNote = `${Math.round(batchPct)}% of traffic shifted to ${recommendedModel.providerName} Batch (${Math.round(recommendedModel.batchDiscount * 100)}% off).`;
    } else {
      // e.g. Groq: batch discount applies to raw list price and does not stack with caching
      const grossBatchDelta = postDowngradeUsd * batchFraction * recommendedModel.batchDiscount;
      const cacheOnBatchShare = cachingSavingsUsd * batchFraction;
      batchSavingsUsd = Math.max(0, grossBatchDelta - cacheOnBatchShare);
      batchNote = `${recommendedModel.providerName} Batch (50% off) applied on ${Math.round(batchPct)}% async share without double-counting cache.`;
    }
  } else if (batchPct > 0 && recommendedModel.batchDiscount === 0) {
    batchNote = `${recommendedModel.name} pricing already reflects off-peak / batch discount.`;
  }
  const postBatchUsd = Math.max(0, postCachingUsd - batchSavingsUsd);

  // Step 4: Smart Routing (only if recommendedModel is not already smallest & quality isn't 'cheapest')
  let routingTargetModel: LlmModelSpec | null = null;
  let routingSplitPct = 0;
  let routingSavingsUsd = 0;
  let routingReason = 'Already running on the smallest capable tier for this task.';

  if (recommendedModel.tier !== 'smallest' && line.qualityRequirement !== 'cheapest' && postBatchUsd > 0) {
    const smallCandidates = MODELS.filter(
      (m) =>
        m.tier === 'smallest' &&
        meetsQualityRequirement(m.taskCapability[line.taskType], 'cheapest'),
    )
      .map((m) => ({
        model: m,
        rawCost: computeRawMonthlyCost(m, reqs, inTok, outTok),
      }))
      .sort((a, b) => a.rawCost - b.rawCost);

    const bestSmall = smallCandidates[0];
    if (bestSmall && bestSmall.rawCost < postDowngradeUsd) {
      routingTargetModel = bestSmall.model;
      const splitRule = ROUTING_EASY_SHARE_BY_TASK[line.taskType];
      routingSplitPct = Math.round(splitRule.share * 100);
      const unitReductionRatio =
        postDowngradeUsd > 0 ? Math.max(0, 1 - bestSmall.rawCost / postDowngradeUsd) : 0;
      routingSavingsUsd = postBatchUsd * splitRule.share * unitReductionRatio;
      routingReason = splitRule.rationale;
    } else {
      routingReason = 'No smaller model satisfies baseline safety for this task type.';
    }
  } else if (line.qualityRequirement === 'cheapest') {
    routingReason = '100% of requests already routed to the cheapest capable model.';
  }

  const postRoutingUsd = Math.max(0, postBatchUsd - routingSavingsUsd);

  // Step 5: Meterline Committed Capacity (flat 20% off remaining optimized spend)
  const committedSavingsUsd = postRoutingUsd * METERLINE_COMMITTED_DISCOUNT;
  const postCommittedUsd = Math.max(0, postRoutingUsd - committedSavingsUsd);

  // Build top 3 distinct options
  const topThreeOptions: ModelComparisonOption[] = ranked.slice(0, 3).map((item) => ({
    modelId: item.model.id,
    modelName: item.model.name,
    providerName: item.model.providerName,
    tier: item.model.tier,
    capabilityForTask: item.model.taskCapability[line.taskType],
    rawMonthlyCostUsd: item.rawCost,
    savingsVsCurrentUsd: Math.max(0, currentMonthlyUsd - item.rawCost),
    tradeOffNote: buildTradeOffNote(item.model, currentModel, line.taskType),
  }));

  // 1-sentence reason
  let reasonSummary = '';
  if (downgradeSavingsUsd > 0.01) {
    reasonSummary = `Switching from ${currentModel.name} to ${recommendedModel.name} keeps ${line.qualityRequirement.replace('_', ' ')} quality for ${line.taskType} while cutting base token rates.`;
  } else if (cachingSavingsUsd + batchSavingsUsd + routingSavingsUsd > 0.01) {
    reasonSummary = `${currentModel.name} is already price-competitive for your quality bar; savings come from caching, batch scheduling, and routing.`;
  } else {
    reasonSummary = `${currentModel.name} is already well-matched to this workload; only Meterline committed capacity reduces list spend further.`;
  }

  return {
    lineId: line.id,
    label: line.label || `${currentModel.name} workload`,
    currentModel,
    recommendedModel,
    routingTargetModel,
    routingSplitPct,
    routingReason,
    currentMonthlyUsd,
    postDowngradeUsd,
    postCachingUsd,
    postBatchUsd,
    postRoutingUsd,
    postCommittedUsd,
    downgradeSavingsUsd,
    cachingSavingsUsd,
    cachingNote: cachingResult.note,
    batchSavingsUsd,
    batchNote,
    routingSavingsUsd,
    committedSavingsUsd,
    selfServeMonthlyUsd: postRoutingUsd,
    finalMonthlyUsd: postCommittedUsd,
    totalMonthlySavingsUsd: Math.max(0, currentMonthlyUsd - postCommittedUsd),
    reasonSummary,
    topThreeOptions,
  };
}

export function calculateAuditSummary(workloads: WorkloadLine[]): AuditSummary {
  const lines = workloads.map(calculateLineBreakdown);

  const currentMonthlyUsd = lines.reduce((sum, l) => sum + l.currentMonthlyUsd, 0);
  const selfServeMonthlyUsd = lines.reduce((sum, l) => sum + l.selfServeMonthlyUsd, 0);
  const finalMonthlyUsd = lines.reduce((sum, l) => sum + l.finalMonthlyUsd, 0);

  const downgrade = lines.reduce((sum, l) => sum + l.downgradeSavingsUsd, 0);
  const caching = lines.reduce((sum, l) => sum + l.cachingSavingsUsd, 0);
  const batch = lines.reduce((sum, l) => sum + l.batchSavingsUsd, 0);
  const routing = lines.reduce((sum, l) => sum + l.routingSavingsUsd, 0);
  const committed = lines.reduce((sum, l) => sum + l.committedSavingsUsd, 0);

  const selfServeMonthlySavingsUsd = Math.max(0, currentMonthlyUsd - selfServeMonthlyUsd);
  const committedMonthlySavingsUsd = Math.max(0, selfServeMonthlyUsd - finalMonthlyUsd);
  const totalMonthlySavingsUsd = Math.max(0, currentMonthlyUsd - finalMonthlyUsd);
  const annualSavingsUsd = totalMonthlySavingsUsd * 12;
  const savingsPct = currentMonthlyUsd > 0 ? (totalMonthlySavingsUsd / currentMonthlyUsd) * 100 : 0;

  let tierClassification: AuditSummary['tierClassification'] = 'standard';
  if (totalMonthlySavingsUsd >= 1000) {
    tierClassification = 'high_savings';
  } else if (totalMonthlySavingsUsd < 50) {
    tierClassification = 'already_efficient';
  }

  return {
    currentMonthlyUsd,
    selfServeMonthlyUsd,
    finalMonthlyUsd,
    selfServeMonthlySavingsUsd,
    committedMonthlySavingsUsd,
    totalMonthlySavingsUsd,
    annualSavingsUsd,
    savingsPct,
    leverTotals: {
      downgrade,
      caching,
      batch,
      routing,
      committed,
    },
    tierClassification,
    lines,
  };
}
