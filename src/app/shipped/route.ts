import { handoffRequest } from "@/lib/orders/handoff";
import { handoffDeps } from "@/lib/orders/handoff-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function GET(request: Request) { return handoffRequest(request, handoffDeps()); }
export function POST(request: Request) { return handoffRequest(request, handoffDeps()); }
