'use client';

import { create } from 'zustand';
import type { Question } from '@/lib/questions';

export type GamePhase = 'join' | 'lobby' | 'question' | 'answer_reveal' | 'leaderboard' | 'finished';

export type DevilFruit = 'gomu' | 'mera' | 'ope';

export interface LeaderboardEntry {
    id: string;
    nickname: string;
    devil_fruit_type: DevilFruit;
    score: number;
    streak_count: number;
}

export interface AnswerResult {
    correct: boolean;
    points_earned: number;
    new_score: number;
    new_streak: number;
    haki_activated: boolean;
    time_bonus: number;
}

interface GameState {
    // Player identity
    playerId: string | null;
    nickname: string;
    devilFruit: DevilFruit | null;

    // Game state
    phase: GamePhase;
    currentQuestion: Question | null;
    currentQuestionIndex: number;
    questionStartedAt: number | null;

    // Answering
    selectedAnswer: number | null;
    answerResult: AnswerResult | null;
    hasAnswered: boolean;

    // Scoring
    score: number;
    streak: number;
    hakiActive: boolean;

    // Leaderboard
    leaderboard: LeaderboardEntry[];

    // Crew count (live lobby)
    crewCount: number;

    // Audio
    isMuted: boolean;

    // Actions
    setPlayer: (id: string, nickname: string, devilFruit: DevilFruit) => void;
    setPhase: (phase: GamePhase) => void;
    setCurrentQuestion: (question: Question, index: number, startedAt: number) => void;
    selectAnswer: (option: number) => void;
    setAnswerResult: (result: AnswerResult) => void;
    setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
    setCrewCount: (count: number) => void;
    setHakiActive: (active: boolean) => void;
    toggleMute: () => void;
    resetForNextQuestion: () => void;
}

export const useGameStore = create<GameState>((set) => ({
    // Player identity
    playerId: null,
    nickname: '',
    devilFruit: null,

    // Game state
    phase: 'join',
    currentQuestion: null,
    currentQuestionIndex: 0,
    questionStartedAt: null,

    // Answering
    selectedAnswer: null,
    answerResult: null,
    hasAnswered: false,

    // Scoring
    score: 0,
    streak: 0,
    hakiActive: false,

    // Leaderboard
    leaderboard: [],

    // Crew count
    crewCount: 0,

    // Audio
    isMuted: false,

    // Actions
    setPlayer: (id, nickname, devilFruit) =>
        set({ playerId: id, nickname, devilFruit, phase: 'lobby' }),

    setPhase: (phase) => set({ phase }),

    setCurrentQuestion: (question, index, startedAt) =>
        set({
            currentQuestion: question,
            currentQuestionIndex: index,
            questionStartedAt: startedAt,
            selectedAnswer: null,
            answerResult: null,
            hasAnswered: false,
            phase: 'question',
        }),

    selectAnswer: (option) =>
        set({ selectedAnswer: option, hasAnswered: true }),

    setAnswerResult: (result) =>
        set({
            answerResult: result,
            score: result.new_score,
            streak: result.new_streak,
            hakiActive: result.haki_activated,
            phase: 'answer_reveal',
        }),

    setLeaderboard: (leaderboard) =>
        set({ leaderboard, phase: 'leaderboard' }),

    setCrewCount: (count) => set({ crewCount: count }),

    setHakiActive: (active) => set({ hakiActive: active }),

    toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

    resetForNextQuestion: () =>
        set({
            selectedAnswer: null,
            answerResult: null,
            hasAnswered: false,
            hakiActive: false,
        }),
}));
