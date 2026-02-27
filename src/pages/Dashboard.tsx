import { useContext, useState } from "react";
import { AuthContext } from "../auth/AuthProvider";

export default function Dashboard() {
  const { token, logout, refreshToken } = useContext(AuthContext);
  const [result, setResult] = useState<string>("");

  const callSecure = async () => {
    const t = await refreshToken(30);
    if (!t) {
      setResult("No token available (please sign in again).");
      return;
    }

    const res = await fetch("http://localhost:8000/api/secure", {
      headers: {
        Authorization: `Bearer ${t}`,
      },
    });

    const text = await res.text();
    setResult(`${res.status} ${res.statusText}\n${text}`);
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Dashboard</h1>

      <div style={{ marginTop: 16 }}>
        <button onClick={callSecure}>Call /api/secure</button>
        <button onClick={logout} style={{ marginLeft: 12 }}>
          Logout
        </button>
      </div>

      <pre style={{ marginTop: 20, padding: 12, background: "#f4f4f4" }}>
        {result || "Click “Call /api/secure” to test backend auth."}
      </pre>

      <details style={{ marginTop: 20 }}>
        <summary>Token (debug)</summary>
        <pre style={{ whiteSpace: "pre-wrap" }}>{token || "(none)"}</pre>
      </details>
    </div>
  );
}