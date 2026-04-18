import { createContext, useContext, useState } from "react";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [geburtsjahr, setGeburtsjahr] = useState(1991);
  const [einkommen, setEinkommen] = useState(45000);
  const [kinder, setKinder] = useState(0);

  return (
    <UserContext.Provider value={{ geburtsjahr, setGeburtsjahr, einkommen, setEinkommen, kinder, setKinder }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
