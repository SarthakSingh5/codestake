import { Suspense } from "react";
import AuthForm from "../components/AuthForm";

export const metadata = {
  title: "Log in — OweUs",
  description: "Log in to your OweUs account",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
