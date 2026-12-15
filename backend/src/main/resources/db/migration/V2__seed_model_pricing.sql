-- V2__seed_model_pricing.sql
-- Seed verified provider pricing across flagship, mid-tier, and compact tiers

INSERT INTO model_pricing (
    id, provider, model_id, display_name, tier,
    input_price_per_million, output_price_per_million,
    cache_write_per_million, cache_read_per_million,
    batch_discount_pct, min_cache_tokens, supports_caching, supports_batch, source_url
) VALUES
    ('11111111-1111-4111-8111-111111111101', 'OpenAI', 'gpt-5', 'GPT-5', 'FLAGSHIP', 1.250000, 10.000000, 1.250000, 0.125000, 50.00, 1024, TRUE, TRUE, 'https://openai.com/api/pricing/'),
    ('11111111-1111-4111-8111-111111111102', 'OpenAI', 'gpt-4o', 'GPT-4o', 'FLAGSHIP', 2.500000, 10.000000, 2.500000, 1.250000, 50.00, 1024, TRUE, TRUE, 'https://openai.com/api/pricing/'),
    ('11111111-1111-4111-8111-111111111103', 'OpenAI', 'gpt-5-mini', 'GPT-5 Mini', 'MID_TIER', 0.250000, 2.000000, 0.250000, 0.025000, 50.00, 1024, TRUE, TRUE, 'https://openai.com/api/pricing/'),
    ('11111111-1111-4111-8111-111111111104', 'OpenAI', 'gpt-5-nano', 'GPT-5 Nano', 'SMALL', 0.050000, 0.400000, 0.050000, 0.005000, 50.00, 1024, TRUE, TRUE, 'https://openai.com/api/pricing/'),

    ('22222222-2222-4222-8222-222222222201', 'Anthropic', 'claude-opus-5.5', 'Claude Opus 5.5', 'FLAGSHIP', 4.000000, 20.000000, 5.000000, 0.400000, 50.00, 1024, TRUE, TRUE, 'https://www.anthropic.com/pricing'),
    ('22222222-2222-4222-8222-222222222202', 'Anthropic', 'claude-sonnet-5.5', 'Claude Sonnet 5.5', 'MID_TIER', 2.000000, 10.000000, 2.500000, 0.200000, 50.00, 1024, TRUE, TRUE, 'https://www.anthropic.com/pricing'),
    ('22222222-2222-4222-8222-222222222203', 'Anthropic', 'claude-haiku-5.5', 'Claude Haiku 5.5', 'SMALL', 0.100000, 0.500000, 0.125000, 0.010000, 50.00, 2048, TRUE, TRUE, 'https://www.anthropic.com/pricing'),

    ('33333333-3333-4333-8333-333333333301', 'Google Gemini', 'gemini-2.5-pro', 'Gemini 2.5 Pro', 'FLAGSHIP', 1.250000, 10.000000, 1.250000, 0.312500, 50.00, 4096, TRUE, TRUE, 'https://ai.google.dev/gemini-api/docs/pricing'),
    ('33333333-3333-4333-8333-333333333302', 'Google Gemini', 'gemini-2.5-flash', 'Gemini 2.5 Flash', 'MID_TIER', 0.300000, 2.500000, 0.300000, 0.075000, 50.00, 4096, TRUE, TRUE, 'https://ai.google.dev/gemini-api/docs/pricing'),
    ('33333333-3333-4333-8333-333333333303', 'Google Gemini', 'gemini-2.5-flash-lite', 'Gemini 2.5 Flash-Lite', 'SMALL', 0.100000, 0.400000, 0.100000, 0.025000, 50.00, 4096, TRUE, TRUE, 'https://ai.google.dev/gemini-api/docs/pricing'),

    ('44444444-4444-4444-8444-444444444401', 'Mistral', 'mistral-large-3', 'Mistral Large 3', 'FLAGSHIP', 0.500000, 1.500000, NULL, NULL, 50.00, 0, FALSE, TRUE, 'https://mistral.ai/pricing'),
    ('44444444-4444-4444-8444-444444444402', 'Mistral', 'mistral-small-4', 'Mistral Small 4', 'MID_TIER', 0.150000, 0.600000, NULL, NULL, 50.00, 0, FALSE, TRUE, 'https://mistral.ai/pricing'),
    ('44444444-4444-4444-8444-444444444403', 'Mistral', 'ministral-8b', 'Ministral 8B', 'SMALL', 0.100000, 0.100000, NULL, NULL, 50.00, 0, FALSE, TRUE, 'https://mistral.ai/pricing'),

    ('55555555-5555-4555-8555-555555555501', 'DeepSeek', 'deepseek-v4-pro', 'DeepSeek V4 Pro', 'FLAGSHIP', 1.320000, 3.960000, 1.320000, 0.132000, 0.00, 64, TRUE, FALSE, 'https://api-docs.deepseek.com/quick_start/pricing'),
    ('55555555-5555-4555-8555-555555555502', 'DeepSeek', 'deepseek-flash', 'DeepSeek Flash', 'MID_TIER', 0.300000, 1.200000, 0.300000, 0.030000, 0.00, 64, TRUE, FALSE, 'https://api-docs.deepseek.com/quick_start/pricing'),

    ('66666666-6666-4666-8666-666666666601', 'Groq', 'llama-3.3-70b-versatile', 'Llama 3.3 70B Versatile', 'FLAGSHIP', 0.590000, 0.790000, NULL, NULL, 50.00, 0, FALSE, TRUE, 'https://groq.com/pricing'),
    ('66666666-6666-4666-8666-666666666602', 'Groq', 'gpt-oss-120b', 'GPT-OSS 120B', 'MID_TIER', 0.150000, 0.600000, 0.150000, 0.075000, 50.00, 1024, TRUE, TRUE, 'https://groq.com/pricing'),
    ('66666666-6666-4666-8666-666666666603', 'Groq', 'llama-3.1-8b-instant', 'Llama 3.1 8B Instant', 'SMALL', 0.050000, 0.080000, NULL, NULL, 50.00, 0, FALSE, TRUE, 'https://groq.com/pricing');
