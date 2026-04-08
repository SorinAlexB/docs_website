import fs from "fs";
import path from "path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

interface IndexEntry {
  filename: string;
  title: string;
  wordFreq: Record<string, number>;
  totalWords: number;
}

interface MetadataEntry {
  filename: string;
  title: string;
  description: string;
  tags: string[];
  category: string;
}

function copyWorker() {
  // Prefer react-pdf's own bundled pdfjs-dist to avoid version mismatches
  const candidates = [
    path.join(process.cwd(), "node_modules", "react-pdf", "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs"),
    path.join(process.cwd(), "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs"),
  ];
  const src = candidates.find(fs.existsSync);
  const dest = path.join(process.cwd(), "public", "pdf.worker.min.mjs");
  if (src) {
    fs.copyFileSync(src, dest);
    console.log(`Copied pdf.worker.min.mjs to public/ (from ${path.relative(process.cwd(), src)})`);
  } else {
    console.warn("pdf.worker.min.mjs not found in pdfjs-dist");
  }
}

function titleFromFilename(filename: string): string {
  return filename
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function syncMetadata(pdfFiles: string[], metadataPath: string): MetadataEntry[] {
  let metadata: MetadataEntry[] = [];
  if (fs.existsSync(metadataPath)) {
    metadata = JSON.parse(fs.readFileSync(metadataPath, "utf-8"));
  }

  // Add entries for new PDFs
  const changed = { value: false };
  for (const file of pdfFiles) {
    if (!metadata.find((m) => m.filename === file)) {
      metadata.push({
        filename: file,
        title: titleFromFilename(file),
        description: "",
        tags: [],
        category: "General",
      });
      console.log(`Added metadata for new PDF: ${file}`);
      changed.value = true;
    }
  }

  // Remove entries for deleted PDFs
  const before = metadata.length;
  metadata = metadata.filter((m) => pdfFiles.includes(m.filename));
  if (metadata.length !== before) {
    console.log(`Removed ${before - metadata.length} stale metadata entries`);
    changed.value = true;
  }

  if (changed.value) {
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + "\n");
    console.log("Updated pdfs-metadata.json");
  }

  return metadata;
}

function buildWordFrequency(text: string): { wordFreq: Record<string, number>; totalWords: number } {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  const freq: Record<string, number> = {};
  for (const word of words) {
    if (word.length >= 2) {
      freq[word] = (freq[word] || 0) + 1;
    }
  }
  return { wordFreq: freq, totalWords: words.length };
}

async function extractText(filePath: string): Promise<{ text: string; numPages: number }> {
  const data = new Uint8Array(fs.readFileSync(filePath));
  const doc = await getDocument({ data, useSystemFonts: true }).promise;
  const numPages = doc.numPages;
  const parts: string[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .filter((item: any) => "str" in item)
      .map((item: any) => item.str);
    parts.push(strings.join(" "));
  }

  return { text: parts.join("\n"), numPages };
}

async function buildIndex() {
  copyWorker();

  const pdfsDir = path.join(process.cwd(), "public", "pdfs");
  const metadataPath = path.join(
    process.cwd(),
    "src",
    "data",
    "pdfs-metadata.json"
  );
  const outputPath = path.join(process.cwd(), "public", "search-index.json");

  if (!fs.existsSync(pdfsDir)) {
    console.log("No pdfs directory found, creating empty index.");
    fs.writeFileSync(outputPath, JSON.stringify([]));
    return;
  }

  const pdfFiles = fs
    .readdirSync(pdfsDir)
    .filter((f) => f.toLowerCase().endsWith(".pdf"));

  const metadata = syncMetadata(pdfFiles, metadataPath);

  const index: IndexEntry[] = [];

  for (const file of pdfFiles) {
    const filePath = path.join(pdfsDir, file);
    const meta = metadata.find((m) => m.filename === file);
    const title = meta?.title ?? file.replace(".pdf", "");

    try {
      const { text, numPages } = await extractText(filePath);
      const { wordFreq, totalWords } = buildWordFrequency(text);
      index.push({
        filename: file,
        title,
        wordFreq,
        totalWords,
      });
      console.log(`Indexed: ${file} (${numPages} pages, ${totalWords} words)`);
    } catch (err) {
      console.error(`Failed to parse ${file}:`, err);
    }
  }

  fs.writeFileSync(outputPath, JSON.stringify(index));
  console.log(`Search index built with ${index.length} entries.`);
}

buildIndex();
