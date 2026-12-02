import Image from "next/image";
import Link from "next/link";
import newLogo from "../../../assets/new_logo.svg";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="Save Haven Homes home">
      <Image
        src={newLogo}
        alt=""
        width={160}
        height={64}
        priority
        className="wordmark-image"
      />
    </Link>
  );
}
