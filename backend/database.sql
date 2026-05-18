-- Run this in the Supabase SQL editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    company TEXT,
    role TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Conversations table (previously sessions)
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT now(),
    ended_at TIMESTAMPTZ
);

-- Meeting Context table (previously messages)
CREATE TABLE IF NOT EXISTS meeting_context (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    role TEXT NOT NULL, -- 'user' or 'assistant'
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Memories table (Hindsight memory layer)
CREATE TABLE IF NOT EXISTS memories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    fact TEXT NOT NULL,
    category TEXT, -- 'preference', 'event', 'objection', 'action_item'
    confidence INTEGER DEFAULT 80,
    timestamp TIMESTAMPTZ DEFAULT now()
);

-- Runtime Logs table (previously audit_logs)
CREATE TABLE IF NOT EXISTS runtime_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    model_used TEXT,
    tokens_input INTEGER,
    tokens_output INTEGER,
    cost_usd NUMERIC(10, 6),
    latency_ms INTEGER,
    task_complexity TEXT, -- 'SIMPLE', 'MEDIUM', 'COMPLEX'
    created_at TIMESTAMPTZ DEFAULT now()
);
