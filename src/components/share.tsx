"use client";
import { useState } from "react";

export function Share({ url }: { url: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="share">
      <a className="button outline" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Help build our new mosque in Inverclyde: ${url}`)}`}>Share on WhatsApp</a>
      <button
        type="button"
        className="button outline"
        onClick={() =>
          navigator.clipboard.writeText(url).then(
            () => setMessage("Link copied."),
            () => setMessage(`Copy this link: ${url}`),
          )
        }
      >
        Copy link
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
