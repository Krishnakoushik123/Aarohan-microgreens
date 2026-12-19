import { Metadata } from "next";
import { Suspense } from "react";
import { LoginPage } from "./login-page";

export const metadata: Metadata = {
  title: "Admin Login - Aarohan Microgreens",
  description: "Sign in to access the admin dashboard",
};

export default function Login() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginPage />
    </Suspense>
  );
}