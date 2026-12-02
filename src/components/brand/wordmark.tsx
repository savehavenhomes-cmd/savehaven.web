import Link from "next/link";
import Image from "next/image";
import headerLogo from "../../../assets/savehavenlogo.svg";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="Save Haven Homes home">
      <Image
        src={headerLogo}
        alt=""
        width={173}
        height={66}
        priority
        className="wordmark-image"
      />
    </Link>
  );
}
