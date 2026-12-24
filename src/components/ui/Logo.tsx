import Image from "next/image";
import logo from "../../../public/brand/logo.png";

/** הלוגו המקורי של UNIQUE (חולץ מהקובץ שסופק, ללא שינוי צורה או צבע; רקע שקוף). */
export function Logo({ className = "", height = 36 }: { className?: string; height?: number }) {
  return (
    <Image
      src={logo}
      alt="Unique"
      priority
      style={{ height, width: "auto" }}
      className={className}
      sizes="200px"
    />
  );
}
