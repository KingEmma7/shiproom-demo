import type { ActivityItem, Mentor, Project } from "./types";

const now = Date.now();

export const EVENT = {
  name: "Cursor Build Night Accra",
  slug: "accra-2026-05",
  venue: "Accra",
  community: "Cursor Ghana Community",
};

export const INITIAL_MENTORS: Mentor[] = [
  { id: "m1", name: "Ada Mensah", isAvailable: true },
  { id: "m2", name: "Kofi Asante", isAvailable: false },
  { id: "m3", name: "Ama Boateng", isAvailable: true },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "p1",
    builderName: "Yaw Osei",
    title: "MarketMate SMS",
    pitch: "Inventory alerts for market vendors via SMS.",
    githubUrl: "https://github.com/example/marketmate",
    stage: "building",
    helpRequested: false,
    updatedAt: new Date(now - 1000 * 60 * 12).toISOString(),
  },
  {
    id: "p2",
    builderName: "Efua Tetteh",
    title: "Trotro Tracker",
    pitch: "Live bus stops for Accra trotro routes.",
    stage: "needs_help",
    helpRequested: true,
    helpNote: "Stuck on GTFS import for Kaneshie routes.",
    updatedAt: new Date(now - 1000 * 60 * 8).toISOString(),
  },
  {
    id: "p3",
    builderName: "Kwame Adjei",
    title: "Clinic Queue",
    pitch: "Walk-in queue board for small clinics.",
    stage: "polishing",
    helpRequested: false,
    updatedAt: new Date(now - 1000 * 60 * 25).toISOString(),
  },
  {
    id: "p4",
    builderName: "Abena Owusu",
    title: "ShipRoom Accra",
    pitch: "Live build board for tonight’s room.",
    stage: "demo_ready",
    helpRequested: false,
    demoReadyAt: new Date(now - 1000 * 60 * 5).toISOString(),
    updatedAt: new Date(now - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "p5",
    builderName: "Daniel Quaye",
    title: "AgroQuote API",
    pitch: "Wholesale produce prices for mobile agents.",
    stage: "shipped",
    helpRequested: false,
    shippedAt: new Date(now - 1000 * 60 * 45).toISOString(),
    updatedAt: new Date(now - 1000 * 60 * 45).toISOString(),
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "a1",
    kind: "shipped",
    message: "Daniel Quaye shipped AgroQuote API",
    at: new Date(now - 1000 * 60 * 45).toISOString(),
    projectId: "p5",
  },
  {
    id: "a2",
    kind: "demo_ready",
    message: "Abena Owusu marked ShipRoom Accra ready to demo",
    at: new Date(now - 1000 * 60 * 5).toISOString(),
    projectId: "p4",
  },
  {
    id: "a3",
    kind: "help_requested",
    message: "Efua Tetteh requested help on Trotro Tracker",
    at: new Date(now - 1000 * 60 * 8).toISOString(),
    projectId: "p2",
  },
];
