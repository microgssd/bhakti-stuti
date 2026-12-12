"use client";
import { signInWithGoogle } from "@/lib/signin";

export default function SignInButton({ label, className = "btn solid" }: { label: string; className?: string }) {
  return <button type="button" className={className} onClick={() => signInWithGoogle()}>{label}</button>;
}
