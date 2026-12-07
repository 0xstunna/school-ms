
import { auth } from '../db/firebase.js';

const USERS_ENDPOINT =
  (import.meta.env?.VITE_USERS_ENDPOINT &&
    String(import.meta.env.VITE_USERS_ENDPOINT)) ||
  '/api/users';

async function request(path = '', options = {}) {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('You must be signed in to manage users.');
  }

  const idToken = await currentUser.getIdToken();

  const response = await fetch(`${USERS_ENDPOINT}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'User management request failed.');
  }

  return result;
}

export async function listSchoolUsers() {
  const result = await request();
  return result.users;
}

export async function createSchoolUser(data) {
  const result = await request('', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return result.user;
}

export async function updateSchoolUser(uid, data) {
  const result = await request(`/${encodeURIComponent(uid)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return result.user;
}

export async function setSchoolUserActive(uid, active) {
  const result = await request(`/${encodeURIComponent(uid)}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
  return result.user;
}
