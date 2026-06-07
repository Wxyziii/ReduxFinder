export type PageId = "dashboard" | "grid" | "invites" | "screenshots" | "settings";
export type InviteStatus = "valid" | "expired" | "invalid" | "duplicate" | "joined" | "manual" | "manual-check-needed" | "unknown";

export interface DetailRecord {
  id: string;
  hash: string;
  confidence: number;
  node: string;
  status?: InviteStatus;
  timestamp: string;
  type: string;
  protocol: string;
  notes?: string;
  duplicateReason?: string;
  inviteUrl?: string;
  guildId?: string | null;
  guildName?: string | null;
  lastCheckedAt?: string | null;
  aiReason?: string | null;
  aiManualReason?: string | null;
}

export interface InviteLead extends DetailRecord {
  inviteToken: string;
  status: InviteStatus;
  interaction: string;
  sourceType?: string;
  tags?: string[];
}

export interface GridResult extends DetailRecord {
  age: string;
  sourceType: string;
  tags: string[];
  title?: string;
  url?: string;
  snippet?: string | null;
  inviteStatus?: InviteStatus;
  aiConfidence?: number | null;
  aiReason?: string | null;
  aiPlatform?: "RAGE:MP" | "alt:V" | "FiveM" | "singleplayer" | "unknown" | null;
  aiContentType?: "Redux" | "ReShade" | "ENB" | "visualsettings.dat" | "timecycle" | "tracers" | "graphics pack" | "unrelated" | null;
  aiPossibleModName?: string | null;
  aiTags?: string[];
  aiManualReason?: string | null;
  aiRankedAt?: string | null;
}

export interface ActivityItem {
  id: string;
  hash: string;
  node: string;
  confidence: number;
  status: InviteStatus;
  timestamp: string;
}

export interface SourceStats {
  label: string;
  value: string;
}

export interface TagStats {
  label: string;
  value: number;
}

export interface DashboardStats {
  totalLeads: number;
  validInvites: number;
  alreadyJoined: number;
  duplicatesRemoved: number;
  highConfidenceMatches: number;
  cards: SourceStats[];
  recentActivity: ActivityItem[];
  distribution: TagStats[];
  telemetry: {
    coreLoad: number;
    bufferIntegrity: number;
  };
  syslog: string[];
  activePeers: Array<{
    ip: string;
    node: string;
    status: string;
  }>;
}

export interface AuthStatus {
  connected: boolean;
  user: null | {
    id: string;
    username: string;
    globalName?: string | null;
    avatar?: string | null;
  };
  guildCount: number;
}

export interface UserGuild {
  id: string;
  guildId: string;
  name: string;
  icon?: string | null;
  owner?: boolean | null;
  permissions?: string | null;
  fetchedAt: string;
}

export interface ScreenshotRecord {
  id: string;
  filePath: string;
  originalName: string;
  visualDescription?: string | null;
  tagsJson?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScreenshotMatch {
  id: string;
  screenshotId: string;
  findingId?: string | null;
  inviteId?: string | null;
  score: number;
  reason: string;
  createdAt: string;
  finding?: {
    id: string;
    possibleModName?: string | null;
    confidence: number;
    tagsJson: string;
    invite?: InviteLead | null;
  } | null;
}
