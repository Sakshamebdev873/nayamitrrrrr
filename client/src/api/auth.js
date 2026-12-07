import apiClient from './apiClient';

/** Returns the logged-in user ({ id }) from the auth cookie, or null. Never throws. */
export async function getSessionUser() {
  try {
    const res = await apiClient.get('/check');
    return res?.data?.isLoggedIn ? res.data.user : null;
  } catch {
    return null;
  }
}
