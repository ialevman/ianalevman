import { createFileRoute, redirect } from "@tanstack/react-router";

/** The Shipping page became Collecting; keep old links working. */
export const Route = createFileRoute("/shipping")({
  beforeLoad: () => { throw redirect({ to: "/collecting", statusCode: 301 }); },
});
