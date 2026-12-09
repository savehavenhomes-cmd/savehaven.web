import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import {
  RouteAwareSiteHeader,
  SiteHeader,
} from "@/components/layout/site-header";

export default function PublicSiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<SiteHeader />}>
        <RouteAwareSiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
