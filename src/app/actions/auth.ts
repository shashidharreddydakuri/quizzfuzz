'use server';

import { cookies } from 'next/headers';

export async function getPlayerId() {
    const cookieStore = await cookies();
    return cookieStore.get('player_id')?.value;
}
