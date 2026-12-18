import * as React from "react";
import {
  Link,
  createMemoryRouter,
  resolvePath,
  useNavigate,
  useResolvedPath,
  type RouteObject,
} from "react-router";

/** How the list page navigates to the detail page. */
export type Target =
  | "link-relative" // <Link to="12">
  | "navigate-relative" // navigate("12")
  | "navigate-absolute" // navigate("/glossaries/12")
  | "navigate-resolved-at-render"; // navigate(resolvePath("12", useResolvedPath(".").pathname))

/** `nested`: list and detail are children of `glossaries`. `flat`: they are sibling routes. */
export type Shape = "nested" | "flat";

function List({ target }: { target: Target }) {
  const navigate = useNavigate();
  const here = useResolvedPath(".").pathname;
  if (target === "link-relative") return <Link to="12">Open</Link>;
  const to =
    target === "navigate-relative"
      ? "12"
      : target === "navigate-absolute"
        ? "/glossaries/12"
        : resolvePath("12", here).pathname;
  return <button onClick={() => void navigate(to)}>Open</button>;
}

/**
 * The detail suspends until the promise `wait()` returns settles, so React keeps the list on screen while the
 * router state is already on the detail page.
 */
function makeDetail(wait: () => Promise<void>) {
  return function Detail() {
    React.use(wait());
    return <h1>Detail</h1>;
  };
}

export function makeRouter(shape: Shape, target: Target, wait: () => Promise<void>) {
  const list = <List target={target} />;
  const Detail = makeDetail(wait);
  const routes: RouteObject[] =
    shape === "nested"
      ? [
          {
            path: "glossaries",
            children: [
              { index: true, element: list },
              { path: ":id", Component: Detail },
            ],
          },
        ]
      : [
          { path: "/glossaries", element: list },
          { path: "/glossaries/:id", Component: Detail },
        ];
  return createMemoryRouter(routes, { initialEntries: ["/glossaries"] });
}
