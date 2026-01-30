import { cookies } from 'next/headers';
import PlayerClient from './PlayerClient';
import { redirect } from 'next/navigation';

export default async function PlayerPage({ params }: { params: Promise<{ pin: string }> }) {
    const { pin } = await params;
    const cookieStore = await cookies();
    const playerId = cookieStore.get('player_id')?.value;

    if (!playerId) {
        redirect('/'); // Or back to join if cookie missing
    }

    return <PlayerClient sessionId={pin} playerId={playerId} />;
}
