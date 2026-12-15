-- V1__init_schema.sql
-- Initial PostgreSQL schema for LLM Cost Optimizer

CREATE TABLE model_pricing (
    id                      UUID PRIMARY KEY,
    provider                VARCHAR(60) NOT NULL,
    model_id                VARCHAR(120) NOT NULL UNIQUE,
    display_name            VARCHAR(150) NOT NULL,
    tier                    VARCHAR(30) NOT NULL,
    input_price_per_million NUMERIC(12, 6) NOT NULL,
    output_price_per_million NUMERIC(12, 6) NOT NULL,
    cache_write_per_million NUMERIC(12, 6),
    cache_read_per_million  NUMERIC(12, 6),
    batch_discount_pct      NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    min_cache_tokens        INTEGER NOT NULL DEFAULT 0,
    supports_caching        BOOLEAN NOT NULL DEFAULT FALSE,
    supports_batch          BOOLEAN NOT NULL DEFAULT FALSE,
    source_url              VARCHAR(500) NOT NULL,
    active                  BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_model_pricing_provider_tier ON model_pricing (provider, tier);
CREATE INDEX idx_model_pricing_active ON model_pricing (active);

CREATE TABLE pricing_history (
    id                      UUID PRIMARY KEY,
    model_pricing_id        UUID NOT NULL REFERENCES model_pricing(id) ON DELETE CASCADE,
    input_price_per_million NUMERIC(12, 6) NOT NULL,
    output_price_per_million NUMERIC(12, 6) NOT NULL,
    cache_read_per_million  NUMERIC(12, 6),
    effective_from          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    source_note             VARCHAR(300),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pricing_history_model_date ON pricing_history (model_pricing_id, effective_from DESC);

CREATE TABLE optimization_reports (
    id                          UUID PRIMARY KEY,
    share_token                 VARCHAR(64) NOT NULL UNIQUE,
    title                       VARCHAR(200) NOT NULL,
    current_monthly_usd         NUMERIC(14, 2) NOT NULL,
    optimized_monthly_usd       NUMERIC(14, 2) NOT NULL,
    monthly_savings_usd         NUMERIC(14, 2) NOT NULL,
    annual_savings_usd          NUMERIC(14, 2) NOT NULL,
    downgrade_savings_usd       NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    caching_savings_usd         NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    batch_savings_usd           NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    routing_savings_usd         NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    committed_savings_usd       NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    tier_classification         VARCHAR(40) NOT NULL,
    is_public                   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_optimization_reports_share_token ON optimization_reports (share_token);
CREATE INDEX idx_optimization_reports_created_at ON optimization_reports (created_at DESC);

CREATE TABLE workloads (
    id                          UUID PRIMARY KEY,
    name                        VARCHAR(160) NOT NULL,
    provider                    VARCHAR(60) NOT NULL,
    model_id                    VARCHAR(120) NOT NULL,
    requests_per_month          BIGINT NOT NULL,
    avg_input_tokens            INTEGER NOT NULL,
    avg_output_tokens           INTEGER NOT NULL,
    task_type                   VARCHAR(40) NOT NULL,
    quality_requirement         VARCHAR(40) NOT NULL,
    repeated_prefix_pct         INTEGER NOT NULL DEFAULT 0,
    batch_eligible_pct          INTEGER NOT NULL DEFAULT 0,
    intake_source               VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workloads_provider_model ON workloads (provider, model_id);

CREATE TABLE report_workloads (
    id                          UUID PRIMARY KEY,
    report_id                   UUID NOT NULL REFERENCES optimization_reports(id) ON DELETE CASCADE,
    workload_id                 UUID REFERENCES workloads(id) ON DELETE SET NULL,
    workload_name               VARCHAR(160) NOT NULL,
    current_provider            VARCHAR(60) NOT NULL,
    current_model_id            VARCHAR(120) NOT NULL,
    recommended_provider        VARCHAR(60) NOT NULL,
    recommended_model_id        VARCHAR(120) NOT NULL,
    requests_per_month          BIGINT NOT NULL,
    avg_input_tokens            INTEGER NOT NULL,
    avg_output_tokens           INTEGER NOT NULL,
    task_type                   VARCHAR(40) NOT NULL,
    quality_requirement         VARCHAR(40) NOT NULL,
    current_monthly_usd         NUMERIC(14, 2) NOT NULL,
    optimized_monthly_usd       NUMERIC(14, 2) NOT NULL,
    downgrade_savings_usd       NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    caching_savings_usd         NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    batch_savings_usd           NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    routing_savings_usd         NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    committed_savings_usd       NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    rationale                   TEXT,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_report_workloads_report_id ON report_workloads (report_id);

-- Private lead/email table separated from public OptimizationReport payloads
CREATE TABLE leads (
    id                          UUID PRIMARY KEY,
    report_id                   UUID NOT NULL REFERENCES optimization_reports(id) ON DELETE CASCADE,
    email                       VARCHAR(255) NOT NULL,
    company_name                VARCHAR(160),
    email_sent                  BOOLEAN NOT NULL DEFAULT FALSE,
    email_sent_at               TIMESTAMPTZ,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_report_id ON leads (report_id);
CREATE INDEX idx_leads_email ON leads (email);
