import { createAuthClient } from "better-auth/react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";
const serverUrl = API_BASE_URL.replace("/api/v1", "");

export const authClient = createAuthClient({
  baseURL: serverUrl,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signOut, useSession } = authClient;
