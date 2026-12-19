import { clerkMiddleware, createRouteMatcher, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Everything is protected by default. Add routes here only when they must be
// reachable without a session.
const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/healthz",
]);

const isApiRoute = createRouteMatcher(["/api/(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (isPublicRoute(request)) return;

  const { userId } = await auth();
  if (!userId) {
    if (isApiRoute(request)) return NextResponse.json({error:"Sign in to the executive preview."},{status:401});
    await auth.protect();
    return;
  }
  // Fail closed unless the current verified primary email was approved.
  const allowed=(process.env.EXECUTIVE_PREVIEW_EMAILS??"").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
  let approved=false;
  if (allowed.length) {
    try {
      const client=await clerkClient();
      const user=await client.users.getUser(userId);
      approved=user.emailAddresses.some(e=>e.id===user.primaryEmailAddressId&&e.verification?.status==="verified"&&allowed.includes(e.emailAddress.toLowerCase()));
    } catch { /* deny on authentication lookup failure */ }
  }
  if (!approved) {
    if (isApiRoute(request)) return NextResponse.json({error:"This account has not been approved for the executive preview."},{status:403});
    return new NextResponse("<!doctype html><html><head><title>HomeSwipe | Executive preview</title><meta name='viewport' content='width=device-width, initial-scale=1'></head><body style='margin:0;min-height:100vh;display:grid;place-items:center;background:#101827;color:white;font:16px system-ui'><main style='max-width:420px;padding:32px'><h1>HomeSwipe Executive Preview</h1><p>This private demo is only open to approved accounts. Please contact Freddie to request access using your verified email.</p></main></body></html>",{status:403,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store"}});
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jinja2|txt|xml|ico|webp|avif|jpg|jpeg|gif|svg|ttf|woff2?|eot|otf|map|json|wasm)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
