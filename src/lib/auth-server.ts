import { cookies } from 'next/headers';
import { verifySessionToken } from './session';

export async function getAuthUserId(): Promise<string | null> {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session_token');
    if (!sessionToken?.value) return null;
    return verifySessionToken(sessionToken.value);
}

export async function isUserLoggedIn() {
    const userId = await getAuthUserId();
    return !!userId;
}
