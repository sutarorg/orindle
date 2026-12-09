import { serializeJsonLd } from "@/lib/seo";

/** Renders a JSON-LD object safely (escapes "<" to prevent script breakout). */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
