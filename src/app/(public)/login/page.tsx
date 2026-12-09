import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AuthForm from "@/components/forms/AuthForm";

export const metadata: Metadata = pageMetadata({
  title: "Advertiser Login",
  description: "Log in to your Orindle News advertising membership.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="flex justify-center px-4 py-10 md:px-6 md:py-16">
      <div className="w-full max-w-[440px]">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
