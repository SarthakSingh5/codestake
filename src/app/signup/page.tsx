import { Suspense } from "react";
import AuthForm from "../components/AuthForm";

export const metadata = {
  title: "Sign up — CodeStake",
  description: "Create your CodeStake account",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
