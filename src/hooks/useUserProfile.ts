export interface UserProfile {
  id: string;
  display_name: string;
  username: string;
  avatar_url?: string;
  bio?: string;
}

export const useUserProfile = (userId: string) => {
  // TODO: Implement user profile fetching
  return {
    profile: null as UserProfile | null,
    loading: false,
    error: null,
  };
};