// Deletes the signed-in person's account. Every Goliath table references auth.users with
// "on delete cascade", so removing the auth user removes their plans, workouts, friends,
// messages, shares and notification settings with it.
// Authenticates the caller itself (verify_jwt off) so browser CORS preflights get through.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "not signed in" }, 401);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // the token must belong to a real, signed-in user (the public anon key has no user and is refused)
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return json({ error: "not signed in" }, 401);

  const { error: delErr } = await admin.auth.admin.deleteUser(data.user.id);
  if (delErr) return json({ error: "could not delete" }, 500);
  return json({ deleted: true });
});
