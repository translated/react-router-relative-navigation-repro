import * as React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { makeRouter } from "./routes";

/**
 * Browser demo: the detail page suspends for 3 seconds the first time it renders. Click
 * "Open", then click it again within those 3 seconds, and the router ends on /glossaries/12/12 (no route matches).
 */
let threeSeconds: Promise<void> | undefined;
const wait = () =>
  (threeSeconds ??= new Promise<void>((resolve) => setTimeout(resolve, 3000)));
const router = makeRouter("nested", "link-relative", wait);

function Location() {
  const [path, setPath] = React.useState(router.state.location.pathname);
  const [log, setLog] = React.useState<string[]>([]);
  React.useEffect(
    () =>
      router.subscribe((state) => {
        setPath(state.location.pathname);
        setLog((entries) => [...entries, state.location.pathname]);
      }),
    [],
  );
  return (
    <aside style={{ fontFamily: "monospace", marginTop: 24 }}>
      <p>router.state.location: {path}</p>
      <p>locations so far: {log.join(" → ") || "none"}</p>
      <p>
        The detail suspends for 3 s once; reload the page to try again.
      </p>
    </aside>
  );
}

createRoot(document.getElementById("root")!).render(
  <>
    <RouterProvider router={router} />
    <Location />
  </>,
);
