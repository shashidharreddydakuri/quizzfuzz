'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState } from 'react';

export type Player = {
    id: string;
    nickname: string;
    score: number;
};

export type GameSession = {
    id: string;
    pin: string;
    status: 'lobby' | 'playing' | 'leaderboard' | 'finished';
    current_question: number;
    kahoot_id: string;
    host_id: string;
};

export function useGameSession(sessionId: string, initialSession?: GameSession) {
    const [session, setSession] = useState<GameSession | null>(initialSession || null);
    const [players, setPlayers] = useState<Player[]>([]);
    const supabase = createClient();

    useEffect(() => {
        if (!sessionId) return;

        // 1. Fetch initial players
        const fetchPlayers = async () => {
            const { data } = await supabase
                .from('players')
                .select('*')
                .eq('session_id', sessionId);
            if (data) setPlayers(data);
        };
        fetchPlayers();

        // 2. Fetch initial session if not provided
        if (!initialSession) {
            const fetchSession = async () => {
                const { data } = await supabase.from('sessions').select('*').eq('id', sessionId).single();
                if (data) setSession(data);
            }
            fetchSession();
        }

        // 3. Subscribe to Players changes (joins, score updates)
        const playersChannel = supabase
            .channel(`players-${sessionId}`)
            .on(
                'postgres_changes',
                {
                    event: '*', // Insert (join), Update (score), Delete (leave)
                    schema: 'public',
                    table: 'players',
                    filter: `session_id=eq.${sessionId}`,
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setPlayers((prev) => [...prev, payload.new as Player]);
                    } else if (payload.eventType === 'DELETE') {
                        setPlayers((prev) => prev.filter((p) => p.id !== payload.old.id));
                    } else if (payload.eventType === 'UPDATE') {
                        setPlayers((prev) =>
                            prev.map((p) => (p.id === payload.new.id ? (payload.new as Player) : p))
                        );
                    }
                }
            )
            .subscribe();

        // 4. Subscribe to Session changes (status updates)
        const sessionChannel = supabase
            .channel(`session-${sessionId}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'sessions',
                    filter: `id=eq.${sessionId}`,
                },
                (payload) => {
                    setSession(payload.new as GameSession);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(playersChannel);
            supabase.removeChannel(sessionChannel);
        };
    }, [sessionId, supabase, initialSession]);

    return { session, players };
}
