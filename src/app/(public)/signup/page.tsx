import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AuthForm from "@/components/forms/AuthForm";

export const metadata: Metadata = pageMetadata({
  title: "Create Advertiser Account",
  description:
    "Join Orindle News advertising — $99 USD/month, up to 20 active memberships at launch, shared rotation, no reserved positions.",
  path: "/signup",
  noIndex: true,
});

export default function SignupPage() {
  return (
    <div className="flex justify-center px-4 py-10 md:px-6 md:py-16">
      <div className="w-full max-w-[440px]">
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
