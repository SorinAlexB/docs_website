"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import PdfCard from "@/components/PdfCard";
import pdfsMetadata from "@/data/pdfs-metadata.json";

const PdfViewer = dynamic(() => import("@/components/PdfViewer"), {
  ssr: false,
});

export default function Home() {
  const [viewerPdf, setViewerPdf] = useState<{
    filename: string;
    title: string;
  } | null>(null);

  return (
    <>
      <Hero />

      {/* PDF Gallery */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold text-foreground">Documents</h2>
        {pdfsMetadata.length === 0 ? (
          <p className="text-foreground/50">
            No documents yet. Add PDFs to <code>public/pdfs/</code> and entries
            to <code>src/data/pdfs-metadata.json</code>.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pdfsMetadata.map((pdf) => (
              <PdfCard
                key={pdf.filename}
                {...pdf}
                onOpen={() =>
                  setViewerPdf({
                    filename: pdf.filename,
                    title: pdf.title,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* PDF Viewer Modal */}
      {viewerPdf && (
        <PdfViewer
          filename={viewerPdf.filename}
          title={viewerPdf.title}
          onClose={() => setViewerPdf(null)}
        />
      )}
    </>
  );
}
