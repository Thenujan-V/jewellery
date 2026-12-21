import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="theme-ink flex min-h-[92svh] items-end">
      <div className="shell pb-16 pt-[calc(var(--header-h)+40px)] lg:pb-24">
        <h1 className="display t-hero">
          <span className="nk-rise block">This piece isn’t</span> <span className="nk-rise block [--i:1]">on display</span>
        </h1>
        <p className="nk-rise lede mt-8 max-w-md [--i:2]">The page may have moved. The collections are a good place to start.</p>
        <div className="nk-rise mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 [--i:3]">
          <Link href="/collections/" className="btn-solid">Browse collections</Link>
          <Link href="/" className="link-u text-[15px]">Home</Link>
        </div>
      </div>
    </section>
  );
}
