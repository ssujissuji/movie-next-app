// src/types/user.d.ts
 interface User {
  id: string;
  email: string;
  name: string;
}

 interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
}
