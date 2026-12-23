type DbUser = {
  id: number;
  email: string;
  name: string;
  avatar: string | null;
  isDemo: boolean;
};

export const publicUser = (u: DbUser) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  avatar: u.avatar,
  isDemo: u.isDemo,
});
