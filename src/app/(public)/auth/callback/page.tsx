import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'Sign-in callback',robots:{index:false,follow:false}};
export default function Callback(){return <div className="mx-auto max-w-[600px] px-5 py-16"><h1 className="text-3xl font-bold">Sign-in is not connected</h1><p className="mt-4 leading-7 text-ink-secondary">The authentication service is not available yet, so this page cannot confirm an account or sign you in. No session has been created.</p><Link className="mt-6 inline-flex min-h-11 items-center rounded border border-line px-4 font-semibold" href="/login">Return to login</Link></div>}
