import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RouterProvider } from "react-router";
import { afterEach, expect, test } from "vitest";

import { makeRouter, type Shape, type Target } from "./routes";

afterEach(cleanup);

const pending = new Promise<void>(() => {});
const never = () => pending;
const tick = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));

/** Clicks "Open" twice; the second click lands while the detail page is still suspended. */
async function clickTwice(shape: Shape, target: Target) {
  const router = makeRouter(shape, target, never);
  await act(async () => {
    render(<RouterProvider router={router} />);
  });
  const open = screen.getByText("Open");

  await act(async () => fireEvent.click(open));
  await tick();
  const afterFirst = router.state.location.pathname;
  // The router is on the detail page, but React still shows the list.
  expect(screen.getByText("Open")).toBe(open);

  await act(async () => fireEvent.click(open));
  await tick();
  const afterSecond =
    router.state.navigation.location?.pathname ?? router.state.location.pathname;

  return { href: open.getAttribute("href"), afterFirst, afterSecond };
}

const cases: Array<[Shape, Target]> = [
  ["nested", "link-relative"],
  ["nested", "navigate-relative"],
  ["nested", "navigate-absolute"],
  ["nested", "navigate-resolved-at-render"],
  ["flat", "link-relative"],
  ["flat", "navigate-relative"],
];

for (const [shape, target] of cases) {
  test(`${shape} routes, ${target}: a second click goes where the first did`, async () => {
    const { href, afterFirst, afterSecond } = await clickTwice(shape, target);
    if (target === "link-relative") expect(href).toBe("/glossaries/12");
    expect(afterFirst).toBe("/glossaries/12");
    expect(afterSecond).toBe("/glossaries/12"); // actual on the failing cases: /glossaries/12/12
  });
}
