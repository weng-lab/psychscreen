import Box from "@mui/material/Box";
import type { GenomicRegion } from "@weng-lab/genomebrowser";
import { useLayoutEffect, useRef, useState } from "react";
import GenomeBrowserView from "./GenomeBrowserView";
import type { GenomeBrowserSession } from "./sessions";

export default function GeneBrowserPanel({
  region,
  visible,
  createSession,
  defaultTrackIds,
}: {
  region: GenomicRegion | undefined;
  createSession: (region: GenomicRegion) => GenomeBrowserSession;
  defaultTrackIds: readonly string[];
  visible: boolean;
}) {
  const [session, setSession] = useState(() => region && createSession(region));
  const previousRegionRef = useRef(region);

  // Keep the track store alive while the next gene's coordinates load.
  if (!session && region) setSession(createSession(region));

  useLayoutEffect(() => {
    if (!session || !region) return;

    const previous = previousRegionRef.current;
    if (
      previous?.chromosome === region.chromosome &&
      previous.start === region.start &&
      previous.end === region.end
    )
      return;

    previousRegionRef.current = region;
    session.setRegion(region);
  }, [region, session]);

  if (!session) return null;

  return (
    <Box sx={{ display: visible && region ? "block" : "none" }}>
      <GenomeBrowserView
        browserStore={session.browserStore}
        trackStore={session.trackStore}
        defaultTrackIds={defaultTrackIds}
      />
    </Box>
  );
}
