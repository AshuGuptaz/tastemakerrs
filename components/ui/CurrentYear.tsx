"use client";

import { useEffect, useState } from "react";

/** Static pages are built once, so a year printed by the server goes stale on 1 January. `built` is that year. */
export default function CurrentYear({ built }: { built: number }) {
  const [year, setYear] = useState(built);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
