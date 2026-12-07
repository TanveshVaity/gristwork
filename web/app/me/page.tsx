"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { postAuth } from "@/lib/auth";

// Temporary page for testing auth.
export default function Me() {
  const router = useRouter();
  const [user, setUser] = useState<object | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/user", { headers: { Accept: "application/json" } }).then(async (res) => {
      if (res.ok) setUser(await res.json());
      else router.replace("/login");
    });
  }, [router]);

  async function logout() {
    const message = await postAuth("logout", {});
    setError(message);
    if (!message) {
      setUser(null);
      router.push("/login");
    }
  }

  return (
    <main className="p-8">
      <pre className="whitespace-pre-wrap text-sm">{user ? JSON.stringify(user, null, 2) : "Loading..."}</pre>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={logout} className="mt-4 cursor-pointer underline">
        Log out
      </button>
    </main>
  );
}
