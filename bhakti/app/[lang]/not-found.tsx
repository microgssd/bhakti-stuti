import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="label">404</span>
        <h1>Page not found · पेज नहीं मिला · পেজ পাওয়া যায়নি</h1>
        <p><Link href="/" style={{ textDecoration: "underline" }}>Home · होम · হোম</Link></p>
      </header>
    </div>
  );
}
