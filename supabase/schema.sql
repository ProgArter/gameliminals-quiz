-- =============================================
-- GRAND LINE QUIZ — Supabase Schema
-- Run this in your Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLE: game_state (Singleton — one row only)
-- =============================================
CREATE TABLE game_state (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    status TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'question', 'answer_reveal', 'leaderboard', 'finished')),
    current_question_index INTEGER NOT NULL DEFAULT 0,
    question_started_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert the singleton row
INSERT INTO game_state (id, status, current_question_index) VALUES (1, 'lobby', 0);

-- =============================================
-- TABLE: players
-- =============================================
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nickname TEXT NOT NULL,
    devil_fruit_type TEXT NOT NULL CHECK (devil_fruit_type IN ('gomu', 'mera', 'ope')),
    score INTEGER NOT NULL DEFAULT 0,
    streak_count INTEGER NOT NULL DEFAULT 0,
    joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for leaderboard queries
CREATE INDEX idx_players_score ON players (score DESC);

-- =============================================
-- TABLE: answers
-- =============================================
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL,
    chosen_option INTEGER NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    points_earned INTEGER NOT NULL DEFAULT 0,
    time_taken_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(player_id, question_index)
);

-- =============================================
-- RPC: submit_answer
-- Atomic scoring + streak logic
-- Prevents double-submission via UNIQUE constraint
-- =============================================
CREATE OR REPLACE FUNCTION submit_answer(
    p_player_id UUID,
    p_question_index INTEGER,
    p_chosen_option INTEGER,
    p_correct_option INTEGER,
    p_time_taken_ms INTEGER DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
AS $$
DECLARE
    v_is_correct BOOLEAN;
    v_current_streak INTEGER;
    v_multiplier NUMERIC;
    v_base_points INTEGER := 100;
    v_time_bonus INTEGER := 0;
    v_points_earned INTEGER;
    v_new_score INTEGER;
    v_new_streak INTEGER;
    v_haki_activated BOOLEAN := FALSE;
BEGIN
    -- Check if already answered
    IF EXISTS (SELECT 1 FROM answers WHERE player_id = p_player_id AND question_index = p_question_index) THEN
        RETURN json_build_object('error', 'already_answered');
    END IF;

    -- Determine correctness
    v_is_correct := (p_chosen_option = p_correct_option);

    -- Get current streak
    SELECT streak_count INTO v_current_streak FROM players WHERE id = p_player_id;

    IF v_is_correct THEN
        -- Calculate time bonus (faster = more points, max 50 bonus)
        IF p_time_taken_ms IS NOT NULL AND p_time_taken_ms < 10000 THEN
            v_time_bonus := GREATEST(0, 50 - (p_time_taken_ms / 200));
        END IF;

        -- Check if Haki multiplier applies (streak was >= 3 before this answer)
        IF v_current_streak >= 3 THEN
            v_multiplier := 1.5;
            v_haki_activated := TRUE;
        ELSE
            v_multiplier := 1.0;
        END IF;

        v_points_earned := FLOOR((v_base_points + v_time_bonus) * v_multiplier);
        v_new_streak := v_current_streak + 1;
    ELSE
        v_points_earned := 0;
        v_new_streak := 0;
    END IF;

    -- Insert the answer
    INSERT INTO answers (player_id, question_index, chosen_option, is_correct, points_earned, time_taken_ms)
    VALUES (p_player_id, p_question_index, p_chosen_option, v_is_correct, v_points_earned, p_time_taken_ms);

    -- Update player score and streak
    UPDATE players
    SET score = score + v_points_earned,
        streak_count = v_new_streak
    WHERE id = p_player_id
    RETURNING score INTO v_new_score;

    RETURN json_build_object(
        'correct', v_is_correct,
        'points_earned', v_points_earned,
        'new_score', v_new_score,
        'new_streak', v_new_streak,
        'haki_activated', v_haki_activated,
        'time_bonus', v_time_bonus
    );
END;
$$;

-- =============================================
-- RPC: get_leaderboard (top 50)
-- =============================================
CREATE OR REPLACE FUNCTION get_leaderboard()
RETURNS TABLE(id UUID, nickname TEXT, devil_fruit_type TEXT, score INTEGER, streak_count INTEGER)
LANGUAGE sql
AS $$
    SELECT id, nickname, devil_fruit_type, score, streak_count
    FROM players
    ORDER BY score DESC
    LIMIT 50;
$$;

-- =============================================
-- RPC: reset_game
-- Resets the entire game state for another round
-- SECURITY DEFINER = runs as DB owner, bypasses RLS
-- =============================================
CREATE OR REPLACE FUNCTION reset_game()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM answers;
    DELETE FROM players;
    UPDATE game_state SET status = 'lobby', current_question_index = 0, question_started_at = NULL, updated_at = NOW();
END;
$$;

-- =============================================
-- RPC: get_crew_count
-- =============================================
CREATE OR REPLACE FUNCTION get_crew_count()
RETURNS INTEGER
LANGUAGE sql
AS $$
    SELECT COUNT(*)::INTEGER FROM players;
$$;

-- =============================================
-- Row Level Security
-- =============================================
ALTER TABLE game_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- Allow public read on game_state
CREATE POLICY "Anyone can read game_state" ON game_state FOR SELECT USING (true);

-- Allow public read/insert on players (users join themselves)
CREATE POLICY "Anyone can read players" ON players FOR SELECT USING (true);
CREATE POLICY "Anyone can insert players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update their own player" ON players FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete players" ON players FOR DELETE USING (true);

-- Allow public insert on answers (via RPC) and read own
CREATE POLICY "Anyone can insert answers" ON answers FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read answers" ON answers FOR SELECT USING (true);
CREATE POLICY "Anyone can delete answers" ON answers FOR DELETE USING (true);

-- Allow game_state updates (admin will use service key or anon for simplicity in event)
CREATE POLICY "Anyone can update game_state" ON game_state FOR UPDATE USING (true);

