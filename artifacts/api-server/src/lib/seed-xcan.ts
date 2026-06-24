import {
  db,
  xcanResourcesTable,
  xcanJobsTable,
  xcanChecklistTable,
} from "@workspace/db";
import { logger } from "./logger";

const RESOURCES: Array<typeof xcanResourcesTable.$inferInsert> = [
  {
    title: "Local Housing Assistance Office",
    description:
      "Help finding transitional and permanent housing, including programs that work with people who have a record. Walk-ins welcome.",
    category: "Housing",
    phone: "211",
    website: "https://www.211.org",
    address: "Call 211 for your nearest office",
  },
  {
    title: "Reentry Job Readiness Center",
    description:
      "Free resume help, interview practice, and connections to fair-chance employers who hire people coming home.",
    category: "Employment",
    phone: "1-877-872-5627",
    website: "https://www.careeronestop.org",
    address: "American Job Centers nationwide",
  },
  {
    title: "Community Health Clinic",
    description:
      "Low-cost and free medical, dental, and mental health care on a sliding scale, regardless of insurance status.",
    category: "Healthcare",
    phone: "1-877-464-4772",
    website: "https://findahealthcenter.hrsa.gov",
    address: "Find a center near you online",
  },
  {
    title: "Get Your State ID & Documents",
    description:
      "Step-by-step help replacing your ID, birth certificate, and Social Security card — the first things you need to move forward.",
    category: "Documents",
    phone: "1-800-772-1213",
    website: "https://www.ssa.gov/number-card",
    address: "Local SSA and DMV offices",
  },
  {
    title: "Food Assistance (SNAP)",
    description:
      "Apply for food benefits and find local food banks and pantries with no-cost groceries and hot meals.",
    category: "Food",
    phone: "211",
    website: "https://www.fns.usda.gov/snap",
    address: "Apply online or by phone",
  },
  {
    title: "Free Legal Aid",
    description:
      "Help with record expungement, child support, housing disputes, and understanding the terms of your release.",
    category: "Legal",
    phone: "211",
    website: "https://www.lsc.gov/about-lsc/what-legal-aid/get-legal-help",
    address: "Local legal aid societies",
  },
  {
    title: "Mental Health & Crisis Support",
    description:
      "Free, confidential, 24/7 support for stress, anxiety, and tough moments. You are not alone — call or text anytime.",
    category: "Healthcare",
    phone: "988",
    website: "https://988lifeline.org",
    address: "Call or text 988, available 24/7",
  },
  {
    title: "Adult Education & GED Program",
    description:
      "Free classes to finish your GED, build computer skills, or train for a new trade at your own pace.",
    category: "Education",
    phone: "1-877-872-5627",
    website: "https://www.careeronestop.org/FindTraining",
    address: "Community colleges and learning centers",
  },
  {
    title: "Substance Recovery Support",
    description:
      "Confidential treatment referrals and peer support groups to help you stay grounded and healthy.",
    category: "Healthcare",
    phone: "1-800-662-4357",
    website: "https://www.samhsa.gov/find-help/national-helpline",
    address: "SAMHSA national helpline, 24/7",
  },
  {
    title: "Transportation Assistance",
    description:
      "Reduced-fare transit passes and rideshare programs to help you get to work, appointments, and interviews.",
    category: "Transportation",
    phone: "211",
    website: "https://www.211.org",
    address: "Ask your local transit authority",
  },
];

const JOBS: Array<typeof xcanJobsTable.$inferInsert> = [
  {
    title: "Warehouse Associate",
    company: "Horizon Logistics",
    location: "On-site",
    type: "Full-time",
    description:
      "Pick, pack, and ship orders in a supportive team environment. No experience required — paid training provided. Fair-chance employer.",
    payRange: "$18 - $21 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Line Cook",
    company: "Second Helping Kitchen",
    location: "On-site",
    type: "Full-time",
    description:
      "Prepare meals in a fast-paced kitchen. We hire based on character and work ethic, not your past. Meals and flexible shifts included.",
    payRange: "$16 - $20 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Construction Laborer",
    company: "Cornerstone Builders",
    location: "On-site",
    type: "Full-time",
    description:
      "Join a crew building homes and commercial spaces. Learn a trade with opportunities to advance to skilled positions.",
    payRange: "$19 - $24 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Customer Service Representative",
    company: "BrightLine Support",
    location: "Remote",
    type: "Full-time",
    description:
      "Help customers by phone and chat from home. Paid training, a quiet workspace, and reliable internet are all you need.",
    payRange: "$17 - $19 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Landscaping Crew Member",
    company: "GreenStart Grounds",
    location: "On-site",
    type: "Seasonal",
    description:
      "Outdoor work maintaining lawns and gardens. Great for those who like staying active. No experience needed.",
    payRange: "$16 - $18 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Delivery Driver",
    company: "QuickRoute Couriers",
    location: "On-site",
    type: "Part-time",
    description:
      "Deliver packages on a flexible schedule. Valid driver's license required. Mileage reimbursed.",
    payRange: "$18 - $22 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Janitorial Technician",
    company: "FreshSpace Facilities",
    location: "On-site",
    type: "Full-time",
    description:
      "Keep offices and buildings clean and safe. Evening shifts available. Steady, dependable work with benefits.",
    payRange: "$15 - $18 / hour",
    secondChanceFriendly: true,
  },
  {
    title: "Peer Support Specialist",
    company: "New Path Community Services",
    location: "On-site",
    type: "Full-time",
    description:
      "Use your lived experience to support others on their reentry journey. Training and certification provided.",
    payRange: "$20 - $25 / hour",
    secondChanceFriendly: true,
  },
];

const CHECKLIST: Array<typeof xcanChecklistTable.$inferInsert> = [
  {
    title: "Get a state ID or driver's license",
    description: "Your ID is the key that unlocks most other steps. Start here.",
    category: "Documents",
  },
  {
    title: "Replace your Social Security card",
    description: "Needed for employment and most benefit applications.",
    category: "Documents",
  },
  {
    title: "Find a safe place to stay",
    description: "Secure transitional or permanent housing for your first weeks home.",
    category: "Housing",
  },
  {
    title: "Apply for food assistance (SNAP)",
    description: "Make sure you have steady access to meals while you get settled.",
    category: "Food",
  },
  {
    title: "Set up a bank account",
    description: "A checking account makes it easier to get paid and manage money.",
    category: "Finances",
  },
  {
    title: "Open or update your phone and email",
    description: "Employers and case workers need a reliable way to reach you.",
    category: "Essentials",
  },
  {
    title: "Schedule a health check-up",
    description: "Connect with a clinic for medical, dental, or mental health care.",
    category: "Healthcare",
  },
  {
    title: "Update your resume",
    description: "List your skills and experience — the job center can help you build one.",
    category: "Employment",
  },
  {
    title: "Meet with your supervision officer",
    description: "Stay on top of any check-ins or conditions of your release.",
    category: "Legal",
  },
  {
    title: "Reconnect with supportive family or friends",
    description: "A strong support network makes every other step easier.",
    category: "Support",
  },
];

export async function ensureXcanSeedData(): Promise<void> {
  try {
    const existingResources = await db.select().from(xcanResourcesTable).limit(1);
    if (existingResources.length === 0) {
      await db.insert(xcanResourcesTable).values(RESOURCES);
      logger.info({ count: RESOURCES.length }, "Seeded X-Can resources");
    }

    const existingJobs = await db.select().from(xcanJobsTable).limit(1);
    if (existingJobs.length === 0) {
      await db.insert(xcanJobsTable).values(JOBS);
      logger.info({ count: JOBS.length }, "Seeded X-Can jobs");
    }

    const existingChecklist = await db.select().from(xcanChecklistTable).limit(1);
    if (existingChecklist.length === 0) {
      await db.insert(xcanChecklistTable).values(CHECKLIST);
      logger.info({ count: CHECKLIST.length }, "Seeded X-Can checklist");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed X-Can data");
  }
}
