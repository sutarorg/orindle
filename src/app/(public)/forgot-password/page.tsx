import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AuthForm from "@/components/forms/AuthForm";

export const metadata: Metadata = pageMetadata({
  title: "Reset Password",
  description: "Request a password reset for your Orindle News advertiser account.",
  path: "/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <div className="flex justify-center px-4 py-10 md:px-6 md:py-16">
      <div className="w-full max-w-[440px]">
        <AuthForm mode="forgot-password" />
      </div>
    </div>
  );
}
