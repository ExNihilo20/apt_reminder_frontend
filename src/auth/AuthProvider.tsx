import React, { createContext, useEffect, useMemo, useState } from "react";
import keycloak from "./keycloak";

type AuthContextValue = {
  ready: boolean;
  authenticated: boolean;
  token: string | undefined;
  login: () => void;
  logout: () => void;
  refreshToken: (minValiditySeconds?: number) => Promise<string | undefined>;
};

export const AuthContext = createContext<AuthContextValue>({
  ready: false,
  authenticated: false,
  token: undefined,
  login: () => {},
  logout: () => {},
  refreshToken: async () => undefined,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    let mounted = true;

    keycloak
      .init({
        onLoad: "check-sso",       // don't force login on app load
        pkceMethod: "S256",
        checkLoginIframe: false,   // avoids iframe/cors headaches in dev
      })
      .then((auth) => {
        if (!mounted) return;
        setAuthenticated(auth);
        setToken(keycloak.token);
        setReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setReady(true);
      });

    // keep token state updated
    keycloak.onAuthSuccess = () => {
      setAuthenticated(true);
      setToken(keycloak.token);
    };
    keycloak.onAuthLogout = () => {
      setAuthenticated(false);
      setToken(undefined);
    };
    keycloak.onTokenExpired = async () => {
      try {
        const refreshed = await keycloak.updateToken(30);
        if (refreshed) setToken(keycloak.token);
      } catch {
        // if refresh fails, user will need to log in again
        setAuthenticated(false);
        setToken(undefined);
      }
    };

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    ready,
    authenticated,
    token,
    login: () => keycloak.login(),
    logout: () => keycloak.logout({ redirectUri: window.location.origin + "/" }),
    refreshToken: async (minValiditySeconds = 30) => {
      try {
        await keycloak.updateToken(minValiditySeconds);
        setToken(keycloak.token);
        return keycloak.token;
      } catch {
        setAuthenticated(false);
        setToken(undefined);
        return undefined;
      }
    },
  }), [ready, authenticated, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}