import type { ActivityItem, GridResult, InviteLead, SourceStats, TagStats } from "../types";

const hashes = ["8f2a9c...f329", "1c92d3...e4a1", "77d1b2...c9f1", "44e2f1...a0b2", "2d3f4a...9b1c"];
const nodes = ["WARSAW-A1", "BERLIN-X4", "NYC-DATA", "TOK-SYNC", "LON-NODE"];
const protocols = ["WebRTC", "WebSocket", "GRPC", "HTTP/3"];
const tags = ["redux", "reshade", "visualsettings", "timecycle", "tracers"];

export const sourceStats: SourceStats[] = [
  { label: "Processed", value: "24,812" },
  { label: "Bandwidth", value: "1.2GB/s" },
  { label: "Precision", value: "99.8%" },
  { label: "Nodes", value: "128" },
  { label: "Latency", value: "12ms" },
  { label: "Valid Findings", value: "842" }
];

export const activityItems: ActivityItem[] = Array.from({ length: 10 }, (_, index) => {
  const confidence = Math.floor(100 - index * 4.5);
  return {
    id: `OBJ-${820 + index}`,
    hash: hashes[index % hashes.length],
    node: nodes[index % nodes.length],
    confidence,
    status: confidence > 60 ? "valid" : "expired",
    timestamp: `14:${String(2 + index).padStart(2, "0")}:44 UTC`
  };
});

export const gridResults: GridResult[] = Array.from({ length: 15 }, (_, index) => {
  const confidence = [94, 88, 82, 77, 71, 69, 64, 58, 91, 86, 74, 53, 49, 83, 79][index];
  return {
    id: `OBJ-${1200 + index}`,
    hash: hashes[index % hashes.length],
    node: nodes[index % nodes.length],
    age: `${(index * 7 + 3) % 59}m ago`,
    confidence,
    sourceType: protocols[index % protocols.length],
    tags: [tags[index % tags.length], tags[(index + 2) % tags.length]],
    timestamp: `14:${String(10 + index).padStart(2, "0")}:44 UTC`,
    type: "cluster_v4",
    protocol: protocols[index % protocols.length],
    notes: ""
  };
});

export const inviteLeads: InviteLead[] = Array.from({ length: 12 }, (_, index) => {
  const confidence = Math.max(23, 100 - index * 7);
  return {
    id: `INV-${500 + index}`,
    inviteToken: `DS-INV-${500 + index}`,
    hash: hashes[index % hashes.length],
    node: nodes[index % nodes.length],
    confidence,
    status: confidence > 60 ? "valid" : "expired",
    interaction: "Open",
    timestamp: `15:${String(index * 3).padStart(2, "0")}:20 UTC`,
    type: "invite_candidate",
    protocol: protocols[index % protocols.length],
    notes: ""
  };
});

export const distributionStats: TagStats[] = protocols.map((label, index) => ({
  label,
  value: [72, 54, 48, 36][index]
}));

export const syslogLines = [
  "[NET] Establishing peer via TOK-SYNC...",
  "[DATA] Hash collision check: 0x8f2a -> NULL",
  "[INT] New invite block extracted (842 findings)",
  "[SEC] Node handshake success (WARSAW-DELTA)"
];

export const activePeers = Array.from({ length: 6 }, (_, index) => ({
  ip: `104.22.11.${20 + index}`,
  node: `PX-NODE-${index}`,
  status: "ACTIVE"
}));
