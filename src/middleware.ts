export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/journal/:path*", "/insights/:path*"],
};
