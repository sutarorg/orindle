"use client";
import Link from "next/link";
import BrandMark from "@/components/brand/BrandMark";
import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { SECTIONS } from "./sections";
import { signOut } from "@/lib/server/auth-actions";

function Nav({ close }: { close?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="admin-nav">
      {SECTIONS.map((s) => (
        <Link
          onClick={close}
          aria-current={path === s.href ? "page" : undefined}
          className={path === s.href ? "active" : ""}
          key={s.key}
          href={s.href}
        >
          <span aria-hidden="true" className="admin-icon">
            {s.icon}
          </span>
          {s.label}
        </Link>
      ))}
    </nav>
  );
}

function SignOutForm() {
  const router = useRouter();
  return (
    <form
      action={async () => {
        await signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      <button type="submit" className="admin-signout">
        Sign out
      </button>
    </form>
  );
}

export default function AdminShell({
  children,
  adminEmail,
}: {
  children: React.ReactNode;
  adminEmail?: string | null;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          <BrandMark />
          Orindle <span>Admin</span>
        </Link>
        <p className="admin-nav-label">WORKSPACE</p>
        <Nav />
        <div className="admin-side-bottom">
          <span>SESSION</span>
          {adminEmail ? (
            <p className="admin-session-email" title={adminEmail}>
              {adminEmail}
            </p>
          ) : null}
          <SignOutForm />
          <Link href="/">← Visit Orindle News</Link>
        </div>
      </aside>
      <div className="admin-area">
        <header className="admin-top">
          <Link className="admin-brand admin-mobile-brand" href="/admin">
            <BrandMark />
            Orindle <span>Admin</span>
          </Link>
          <span className="admin-top-caption">Owner workspace</span>
          <span className="admin-private">◈ &nbsp;Private workspace</span>
          <button
            className="admin-menu"
            onClick={() => modal.current?.showModal()}
            aria-label="Open admin menu"
          >
            ☰
          </button>
        </header>
        <main id="admin-main" tabIndex={-1} className="admin-main">
          {children}
        </main>
      </div>
      <dialog ref={modal} className="admin-dialog" aria-label="Admin menu">
        <div className="admin-dialog-head">
          <span className="admin-brand">
            <BrandMark />
            Orindle <span>Admin</span>
          </span>
          <button
            aria-label="Close admin menu"
            onClick={() => modal.current?.close()}
          >
            ×
          </button>
        </div>
        <Nav close={() => modal.current?.close()} />
        <Link
          className="admin-dialog-link"
          href="/"
          onClick={() => modal.current?.close()}
        >
          ← Visit Orindle News
        </Link>
      </dialog>
    </div>
  );
}
