import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const { student_name, class_name } = await req.json();
    if (!student_name || !class_name) return json({ exists: false }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data, error } = await supabase
      .from("student_results_4")
      .select("id")
      .eq("student_name", String(student_name).trim())
      .eq("class_name", class_name)
      .limit(1);

    if (error) throw error;
    return json({ exists: (data?.length ?? 0) > 0 });
  } catch (e) {
    console.error(e);
    return json({ error: "server_error" }, 500);
  }
});
