import Image from "next/image";

/** The owner's supplied symbol, background removed; decorative beside the wordmark. */
export default function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return <Image src="/brand/orindle-mark.png" width={24} height={24} alt="" aria-hidden="true" className={`orindle-brand-mark${inverted ? " orindle-brand-mark-inverted" : ""}`} />;
}
