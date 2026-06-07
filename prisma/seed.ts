import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const now = new Date();
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60 * 1000);

async function main() {
  await prisma.$transaction([
    prisma.activityItem.deleteMany(),
    prisma.finding.deleteMany(),
    prisma.userGuild.deleteMany(),
    prisma.userAccount.deleteMany(),
    prisma.source.deleteMany(),
    prisma.invite.deleteMany(),
    prisma.server.deleteMany()
  ]);

  await prisma.server.createMany({
    data: [
      { id: "server-warsaw", guildId: "100000000001", name: "WARSAW-A1", alreadyJoined: true, memberCount: 12842, firstSeenAt: daysAgo(20), lastCheckedAt: minutesAgo(12) },
      { id: "server-berlin", guildId: "100000000002", name: "BERLIN-X4", alreadyJoined: false, memberCount: 8421, firstSeenAt: daysAgo(17), lastCheckedAt: minutesAgo(18) },
      { id: "server-nyc", guildId: "100000000003", name: "NYC-DATA", alreadyJoined: false, memberCount: 19304, firstSeenAt: daysAgo(12), lastCheckedAt: minutesAgo(23) },
      { id: "server-tok", guildId: "100000000004", name: "TOK-SYNC", alreadyJoined: false, memberCount: 6120, firstSeenAt: daysAgo(8), lastCheckedAt: minutesAgo(31) },
      { id: "server-lon", guildId: "100000000005", name: "LON-NODE", alreadyJoined: false, memberCount: 10492, firstSeenAt: daysAgo(4), lastCheckedAt: minutesAgo(44) }
    ]
  });

  await prisma.invite.createMany({
    data: Array.from({ length: 12 }, (_, index) => {
      const confidence = Math.max(23, 100 - index * 7);
      const guildIndex = (index % 5) + 1;
      return {
        id: `invite-${500 + index}`,
        inviteCode: `DS-INV-${500 + index}`,
        inviteUrl: `https://discord.gg/DS-INV-${500 + index}`,
        guildId: `10000000000${guildIndex}`,
        guildName: ["WARSAW-A1", "BERLIN-X4", "NYC-DATA", "TOK-SYNC", "LON-NODE"][index % 5],
        status: confidence > 60 ? "valid" : "expired",
        sourceUrl: `https://example.local/source/${index + 1}`,
        sourceType: ["WebRTC", "WebSocket", "GRPC", "HTTP/3"][index % 4],
        confidence,
        memberCount: 4000 + index * 731,
        lastCheckedAt: minutesAgo(index * 7 + 5)
      };
    })
  });

  await prisma.source.createMany({
    data: [
      { id: "source-1", url: "https://example.local/ragemp-redux", title: "RAGE:MP Redux graphics discussion", sourceType: "public-web", snippet: "Public lead mentioning Redux, ReShade, and visualsettings.dat.", foundAt: minutesAgo(8) },
      { id: "source-2", url: "https://example.local/altv-timecycle", title: "alt:V timecycle tuning notes", sourceType: "public-web", snippet: "Timecycle and bright sky configuration notes.", foundAt: minutesAgo(16) },
      { id: "source-3", url: "https://example.local/tracers-pack", title: "GTA V tracer lead thread", sourceType: "public-web", snippet: "Tracer effects and visual pack discussion.", foundAt: minutesAgo(22) },
      { id: "source-4", url: "https://example.local/reshade-blue-sky", title: "ReShade blue sky preset", sourceType: "public-web", snippet: "Blue sky ReShade preset with matching screenshots.", foundAt: minutesAgo(31) },
      { id: "source-5", url: "https://example.local/smooth-roads", title: "Smooth roads texture pack", sourceType: "public-web", snippet: "Smooth roads and high contrast lighting references.", foundAt: minutesAgo(44) },
      { id: "source-6", url: "https://example.local/visualsettings", title: "visualsettings.dat candidate", sourceType: "public-web", snippet: "Potential visualsettings.dat values for GTA V servers.", foundAt: minutesAgo(51) },
      { id: "source-7", url: "https://example.local/redux-pack-index", title: "Redux pack index", sourceType: "public-web", snippet: "Index of public graphics-pack discussion pages.", foundAt: minutesAgo(63) },
      { id: "source-8", url: "https://example.local/graphics-leads", title: "GTA V graphics leads", sourceType: "public-web", snippet: "General lead list for GTA V visual mods.", foundAt: minutesAgo(75) }
    ]
  });

  await prisma.finding.createMany({
    data: [
      { id: "finding-1", serverId: "server-warsaw", inviteId: "invite-500", possibleModName: "Midnight Redux", confidence: 94, reason: "Strong Redux and visualsettings overlap.", notes: "Matches current dashboard top result.", tagsJson: JSON.stringify(["redux", "visualsettings"]) },
      { id: "finding-2", serverId: "server-berlin", inviteId: "invite-501", possibleModName: "Blue Sky ReShade", confidence: 88, reason: "ReShade and blue sky terms found together.", notes: "", tagsJson: JSON.stringify(["reshade", "blue-sky"]) },
      { id: "finding-3", serverId: "server-nyc", inviteId: "invite-502", possibleModName: "Timecycle Pack", confidence: 82, reason: "Timecycle-heavy source text.", notes: "", tagsJson: JSON.stringify(["timecycle", "altv"]) },
      { id: "finding-4", serverId: "server-tok", inviteId: "invite-503", possibleModName: "Tracer Candidate", confidence: 77, reason: "Tracer language appears in public source.", notes: "", tagsJson: JSON.stringify(["tracers", "ragemp"]) },
      { id: "finding-5", serverId: "server-lon", inviteId: "invite-504", possibleModName: "Smooth Roads Redux", confidence: 71, reason: "Smooth roads and Redux terms co-occur.", notes: "", tagsJson: JSON.stringify(["redux", "smooth-roads"]) }
    ]
  });

  await prisma.activityItem.createMany({
    data: [
      { id: "activity-1", label: "OBJ-820", hash: "8f2a9c...f329", node: "WARSAW-A1", status: "valid", confidence: 100, createdAt: minutesAgo(3) },
      { id: "activity-2", label: "OBJ-821", hash: "1c92d3...e4a1", node: "BERLIN-X4", status: "valid", confidence: 95, createdAt: minutesAgo(9) },
      { id: "activity-3", label: "OBJ-822", hash: "77d1b2...c9f1", node: "NYC-DATA", status: "valid", confidence: 91, createdAt: minutesAgo(14) },
      { id: "activity-4", label: "OBJ-823", hash: "44e2f1...a0b2", node: "TOK-SYNC", status: "valid", confidence: 86, createdAt: minutesAgo(21) }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
