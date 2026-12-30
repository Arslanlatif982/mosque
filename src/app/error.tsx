"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main">
      <div className="page-head"><div className="wrap"><h1>This page did not load</h1><p>Try again. If it keeps happening, call 01475 725744.</p></div></div>
      <div className="wrap page-body"><button type="button" className="button primary" onClick={reset}>Try again</button></div>
    </main>
  );
}
