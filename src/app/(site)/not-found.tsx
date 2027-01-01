import Link from "next/link";
import { PageHead } from "@/components/blocks";

export default function NotFound() {
  return (
    <main id="main">
      <PageHead title="Page not found" intro="This page does not exist or has moved." />
      <div className="wrap page-body"><Link className="button primary" href="/">Go to the home page</Link></div>
    </main>
  );
}
