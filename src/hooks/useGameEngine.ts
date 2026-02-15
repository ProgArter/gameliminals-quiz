'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/store/useGameStore';
import { questions } from '@/lib/questions';
import { audioManager } from '@/lib/audio';
import type { RealtimeChannel } from '@supabase/supabase-js';

export function useGameEngine() {
    const channelRef = useRef<RealtimeChannel | null>(null);
    const {
        playerId,
        setPhase,
        setCurrentQuestion,
        setLeaderboard,
        setCrewCount,
        setAnswerResult,
        setHakiActive,
    } = useGameStore();

    useEffect(() => {
        // Subscribe to the game broadcast channel
        const channel = supabase.channel('game', {
            config: {
                broadcast: { self: false },
            },
        });

        channel
            .on('broadcast', { event: 'new_question' }, (payload) => {
                const { question_index, started_at } = payload.payload;
                const question = questions[question_index];
                if (question) {
                    // Reset state for new question
                    useGameStore.getState().resetForNextQuestion();
                    setCurrentQuestion(question, question_index, started_at);
                    audioManager?.play('question_reveal');
                    audioManager?.stopBGM();
                }
            })
            .on('broadcast', { event: 'reveal_answer' }, (payload) => {
                const { question_index: _qi } = payload.payload;
                setPhase('answer_reveal');
            })
            .on('broadcast', { event: 'show_leaderboard' }, (payload) => {
                const { leaderboard } = payload.payload;
                setLeaderboard(leaderboard);
                audioManager?.play('poster_flip');
            })
            .on('broadcast', { event: 'crew_count' }, (payload) => {
                setCrewCount(payload.payload.count);
            })
            .on('broadcast', { event: 'game_start' }, () => {
                setPhase('lobby');
                audioManager?.stopBGM();
            })
            .on('broadcast', { event: 'game_reset' }, () => {
                setPhase('lobby');
            })
            .subscribe();

        channelRef.current = channel;

        return () => {
            channel.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Submit answer to Supabase RPC
    const submitAnswer = async (chosenOption: number) => {
        const state = useGameStore.getState();
        if (!state.playerId || !state.currentQuestion || state.hasAnswered) return;

        // Optimistic UI — select immediately
        useGameStore.getState().selectAnswer(chosenOption);
        audioManager?.play('click_select');

        // Calculate time taken
        const timeTaken = state.questionStartedAt
            ? Date.now() - state.questionStartedAt
            : null;

        try {
            const { data, error } = await supabase.rpc('submit_answer', {
                p_player_id: state.playerId,
                p_question_index: state.currentQuestionIndex,
                p_chosen_option: chosenOption,
                p_correct_option: state.currentQuestion.correctOption,
                p_time_taken_ms: timeTaken,
            });

            if (error) {
                console.error('Error submitting answer:', error);
                return;
            }

            if (data && !data.error) {
                setAnswerResult({
                    correct: data.correct,
                    points_earned: data.points_earned,
                    new_score: data.new_score,
                    new_streak: data.new_streak,
                    haki_activated: data.haki_activated,
                    time_bonus: data.time_bonus,
                });

                // Play sound
                if (data.correct) {
                    audioManager?.play('correct_answer');
                } else {
                    audioManager?.play('wrong_answer');
                }

                // Trigger Haki
                if (data.new_streak >= 3) {
                    setHakiActive(true);
                    audioManager?.play('haki_burst');
                    setTimeout(() => setHakiActive(false), 2000);
                }
            }
        } catch (err) {
            console.error('Submit answer failed:', err);
        }
    };

    // Join game
    const joinGame = async (nickname: string, devilFruit: 'gomu' | 'mera' | 'ope') => {
        try {
            const { data, error } = await supabase
                .from('players')
                .insert({ nickname, devil_fruit_type: devilFruit })
                .select('id')
                .single();

            if (error) throw error;

            useGameStore.getState().setPlayer(data.id, nickname, devilFruit);

            // Broadcast updated crew count
            const { data: countData } = await supabase.rpc('get_crew_count');
            if (countData !== null) {
                // Set locally too (self:false means we won't receive our own broadcast)
                useGameStore.getState().setCrewCount(countData);
                if (channelRef.current) {
                    channelRef.current.send({
                        type: 'broadcast',
                        event: 'crew_count',
                        payload: { count: countData },
                    });
                }
            }

            return data.id;
        } catch (err) {
            console.error('Join game failed:', err);
            return null;
        }
    };

    return { submitAnswer, joinGame };
}
