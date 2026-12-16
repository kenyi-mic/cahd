import Link from "next/link";
import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
export { metadata, viewport } from "next-sanity/studio";
export default function Studio() {
  if (
    !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
    !process.env.NEXT_PUBLIC_SANITY_DATASET
  )
    return (
      <main
        style={{
          padding: "12vw",
          background: "#123d32",
          color: "white",
          minHeight: "100vh",
          fontFamily: "system-ui",
        }}
      >
        <h1>CAHD Editorial</h1>
        <p>
          Studio needs a Sanity project and dataset. Follow the setup guide in
          README.md to enable staff sign-in.
        </p>
        <Link style={{ color: "#ffcb66" }} href="/en">
          Return to website
        </Link>
      </main>
    );
  return <NextStudio config={config} />;
}
