"use client";

import { useState, useCallback, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface PdfViewerProps {
  filename: string;
  title: string;
  onClose: () => void;
}

export default function PdfViewer({ filename, title, onClose }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.2);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
    },
    []
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && pageNumber < numPages)
        setPageNumber((p) => p + 1);
      if (e.key === "ArrowLeft" && pageNumber > 1)
        setPageNumber((p) => p - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, pageNumber, numPages]);

  return (
    <div
      className="pdf-modal-backdrop fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="my-8 w-full max-w-4xl rounded-lg border border-border bg-surface">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="truncate text-lg font-semibold text-primary-light">
            {title}
          </h2>
          <div className="flex items-center gap-3">
            {/* Zoom */}
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
              className="rounded bg-background px-2 py-1 text-sm text-foreground hover:bg-surface-hover"
            >
              −
            </button>
            <span className="text-xs text-foreground/60">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(3, s + 0.2))}
              className="rounded bg-background px-2 py-1 text-sm text-foreground hover:bg-surface-hover"
            >
              +
            </button>

            {/* Page nav */}
            <span className="mx-2 text-sm text-foreground/60">|</span>
            <button
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              className="rounded bg-background px-2 py-1 text-sm text-foreground hover:bg-surface-hover disabled:opacity-30"
            >
              ←
            </button>
            <span className="text-xs text-foreground/60">
              {pageNumber} / {numPages}
            </span>
            <button
              onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
              disabled={pageNumber >= numPages}
              className="rounded bg-background px-2 py-1 text-sm text-foreground hover:bg-surface-hover disabled:opacity-30"
            >
              →
            </button>

            {/* Download */}
            <a
              href={`/pdfs/${filename}`}
              download
              className="rounded bg-primary/20 px-3 py-1 text-sm text-primary-light hover:bg-primary/30"
            >
              Download
            </a>

            {/* Close */}
            <button
              onClick={onClose}
              className="rounded bg-background px-2 py-1 text-sm text-foreground hover:bg-red-900/50 hover:text-red-400"
            >
              ✕
            </button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex justify-center overflow-auto p-4">
          <Document
            file={`/pdfs/${filename}`}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <div className="py-20 text-center text-foreground/50">
                Loading PDF…
              </div>
            }
            error={
              <div className="py-20 text-center text-red-400">
                Failed to load PDF. Make sure the file exists in public/pdfs/.
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              renderTextLayer={true}
              renderAnnotationLayer={true}
            />
          </Document>
        </div>
      </div>
    </div>
  );
}
