# React Router: a relative navigation from a page still on screen lands on a doubled path

A list page at `/glossaries` links to its detail with a relative target, `<Link to="12">` or `navigate("12")`. The detail page suspends. Click once: the router moves to `/glossaries/12` while React keeps the list on screen. Click again: the router goes to `/glossaries/12/12`, which matches no route, although the link's `href` is `/glossaries/12`.

## Run it

```sh
npm install
npm test     # the relative cases fail with: expected '/glossaries/12/12' to be '/glossaries/12'
npm run dev  # browser demo: click "Open" twice within 3 seconds
```

- `src/routes.tsx`: the routes, nested (list as the index route of `glossaries`, detail as its `:id` child) or flat (sibling routes), and the four ways the list navigates.
- `src/relative-navigation.test.tsx`: clicks "Open" twice while the detail suspends and reads where the router ends.
- `src/main.tsx`: the same nested routes in the browser, with the detail suspending for 3 seconds.

## Results

| Case | 8.3.1 | 8.5.5 |
| --- | --- | --- |
| Nested routes, `<Link to="12">` or `navigate("12")` | fails | fails |
| Flat routes, `<Link to="12">` or `navigate("12")` | passes | fails |
| Nested routes, `navigate("/glossaries/12")` | passes | passes |
| Nested routes, `navigate(resolvePath("12", useResolvedPath(".").pathname))` | passes | passes |

To try another version: `npm install --save-exact react-router@<version>`, then `npm test`.
