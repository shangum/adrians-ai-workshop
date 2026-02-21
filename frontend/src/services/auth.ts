const USER_ID_KEY = 'userId';
const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export const getCurrentUserId = (): string => {
  const storedId = localStorage.getItem(USER_ID_KEY);
  if (storedId) {
    return storedId;
  }
  // Store the default so subsequent calls persist it (optional, but good for consistency)
  localStorage.setItem(USER_ID_KEY, DEFAULT_USER_ID);
  return DEFAULT_USER_ID;
};

export const setCurrentUserId = (id: string): void => {
  localStorage.setItem(USER_ID_KEY, id);
};
