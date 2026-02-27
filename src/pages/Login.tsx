import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../auth/AuthProvider";

export default function Login() {
  const { ready, authenticated, login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && authenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [ready, authenticated, navigate]);

  return (
    <div style={{ padding: 40 }}>
      <h1>Login</h1>
      <p>This will redirect to Keycloak.</p>

      <button onClick={login} disabled={!ready}>
        Sign In
      </button>
    </div>
  );
}