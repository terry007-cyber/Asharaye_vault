import React, { createContext, useState, useContext } from 'react';

interface UserSession {
  email: string | null;
  setUserEmail: (email: string | null) => void;
  userDirectory: string | null; 
}

export const UserContext = createContext<UserSession>({
  email: null,
  setUserEmail: () => {},
  userDirectory: null,
});

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [email, setEmail] = useState<string | null>(null);

  const sanitizeEmailForDirectory = (email: string | null): string | null => {
    if (!email) return null;
    return email.replace(/[@.]/g, '_');
  };

  const setUserEmail = (newUserEmail: string | null) => {
    setEmail(newUserEmail);
  };

  const userDirectory = sanitizeEmailForDirectory(email);

  return (
    <UserContext.Provider value={{ email, setUserEmail, userDirectory }}>
      {children}
    </UserContext.Provider>
  );
};