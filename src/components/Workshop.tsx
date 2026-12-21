"use client";
import { useState } from "react";
import { Heading } from "./ui";
const clues = {
  Interface: "The interface sent a valid request. Which service received it?",
  "API proxy":
    "The proxy sent the request to Cluster 3. Which cluster owns Camera 27?",
  "Video cluster":
    "Camera 27 is registered in Cluster 2. Check where the proxy sent the request.",
};
export default function Workshop() {
  const [active, set] = useState("");
  return (
    <section className="tint">
      <Heading label="TAC / Job Taster">Where did Camera 27 go?</Heading>
      <p>
        The screen shows an error instead of a video feed. Where would you
        investigate first?
      </p>
      <div className="row">
        {Object.keys(clues).map((k) => (
          <button key={k} aria-pressed={active === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      <p aria-live="polite">{clues[active as keyof typeof clues]}</p>
      <details>
        <summary>Reveal the cause</summary>
        <p>
          The proxy sent the request to Cluster 3. Camera 27 lives in Cluster 2.
          The interface showed the error, but the problem was in the routing.
        </p>
      </details>
    </section>
  );
}
