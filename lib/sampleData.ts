import { addDays, format, startOfDay } from "date-fns";
import { createId } from "@/lib/storage";
import type { Hackathon } from "@/types/hackathon";

function offsetDate(daysFromToday: number): string {
  return format(addDays(startOfDay(new Date()), daysFromToday), "yyyy-MM-dd");
}

export function buildSampleHackathons(): Hackathon[] {
  const now = Date.now();
  return [
    {
      id: createId(),
      name: "Build for Bharat 2026",
      url: "https://devfolio.co/hackathons/build-for-bharat",
      prizePool: "₹5,00,000",
      category: "team",
      registered: true,
      registrationDeadline: offsetDate(-1),
      teamDeadline: offsetDate(4),
      eventStart: offsetDate(12),
      eventEnd: offsetDate(14),
      teamSizeLimit: 4,
      members: [
        { id: createId(), name: "Aarav" },
        { id: createId(), name: "Meera" },
      ],
      notes:
        "AI-assisted campus transit & accessibility planner. Ask Rohan for backend.",
      createdAt: now - 1000,
    },
    {
      id: createId(),
      name: "ETHIndia Winter Sprint",
      url: "https://ethindia.co/winter-sprint",
      prizePool: "$50,000",
      category: "team",
      registered: true,
      registrationDeadline: offsetDate(-3),
      teamDeadline: offsetDate(6),
      eventStart: offsetDate(24),
      eventEnd: offsetDate(26),
      teamSizeLimit: 4,
      members: [
        { id: createId(), name: "Aarav" },
        { id: createId(), name: "Diya" },
        { id: createId(), name: "Kabir" },
        { id: createId(), name: "Sana" },
      ],
      notes: "Zero-knowledge student credential verifier. Repo initialized.",
      createdAt: now - 2000,
    },
    {
      id: createId(),
      name: "Campus FinTech Hack",
      url: "https://unstop.com/hackathons/campus-fintech",
      prizePool: "₹1,50,000",
      category: "duo",
      registered: true,
      registrationDeadline: offsetDate(3),
      teamDeadline: offsetDate(5),
      eventStart: offsetDate(11),
      eventEnd: offsetDate(13),
      teamSizeLimit: 2,
      members: [{ id: createId(), name: "Aarav" }],
      notes:
        "Splitwise + UPI receipt parser for hostel groups. Need 1 frontend partner.",
      createdAt: now - 3000,
    },
    {
      id: createId(),
      name: "ClimateTech Solo Sprint",
      url: "https://dorahacks.io/hackathon/climatetech-open",
      prizePool: "$10,000",
      category: "solo",
      registered: true,
      registrationDeadline: offsetDate(-4),
      teamDeadline: null,
      eventStart: offsetDate(18),
      eventEnd: offsetDate(20),
      teamSizeLimit: 1,
      members: [{ id: createId(), name: "Aarav" }],
      notes: "Solar microgrid forecasting dashboard using open satellite data.",
      createdAt: now - 4000,
    },
    {
      id: createId(),
      name: "OpenSource AI Weekend",
      url: "https://huggingface.co/spaces/opensource-ai-weekend",
      prizePool: "$25,000 + Credits",
      category: "thinking",
      registered: false,
      registrationDeadline: offsetDate(2),
      teamDeadline: offsetDate(7),
      eventStart: offsetDate(30),
      eventEnd: offsetDate(32),
      teamSizeLimit: 3,
      members: [{ id: createId(), name: "Aarav" }],
      notes: "Exploring local-first study flashcard generator. Decide after finals.",
      createdAt: now - 5000,
    },
  ];
}
