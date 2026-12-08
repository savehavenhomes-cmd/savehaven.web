import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { landDocuments } from "@/lib/documents";

export const metadata: Metadata = {
  title: "Land Purchase Documents",
  description:
    "Learn about common documents involved in a land purchase and what to review for each plot.",
};

export default function DocumentsPage() {
  return (
    <section className="section documents-page">
      <div className="section-inner">
        <Link href="/#documents" className="documents-back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to document overview
        </Link>
        <div className="documents-page-heading">
          <p className="eyebrow eyebrow-maroon">Land purchase guide</p>
          <h1>Land documents, explained.</h1>
          <p>
            Get familiar with common property documents and what they can tell
            you. The documents available can vary by plot and ownership history.
          </p>
        </div>
        <div className="documents-directory-grid">
          {landDocuments.map(({ title, text }, index) => (
            <article className="documents-directory-card" key={title}>
              <span className="documents-directory-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="documents-page-action">
          <p>
            Always review the records available for the specific plot before
            making a decision.
          </p>
          <Link href="/#properties" className="button button-primary">
            Explore available land <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
