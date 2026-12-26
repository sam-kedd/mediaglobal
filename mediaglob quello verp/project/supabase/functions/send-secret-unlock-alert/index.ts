import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
    const resendApiKey = Deno.env.get("RESEND_API_KEY") as string | undefined;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const body = await req.json().catch(() => ({}));
    const visitorName: string | undefined = body.visitorName;
    const timestamp: string | undefined = body.timestamp;
    const when = timestamp
      ? new Date(timestamp).toLocaleString("it-IT", { timeZone: "Europe/Rome" })
      : new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome" });

    const { data } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "secret_unlock_emails")
      .maybeSingle();

    const emails: string[] = Array.isArray(data?.value) ? data.value : [];

    await supabase.from("admin_action_log").insert({
      action: `Sblocco segreto area admin tramite logo${visitorName ? ` — visitatore: ${visitorName}` : ""} — ${when}`,
    });

    if (emails.length === 0) {
      return new Response(JSON.stringify({ sent: 0, reason: "no_recipients" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sentCount = 0;
    const failures: string[] = [];

    if (resendApiKey) {
      const subject = "Avviso MediaGlobal: area admin sbloccata con il logo segreto";
      const textBody = [
        "Attenzione,",
        "",
        "L'area amministratore di MediaGlobal è stata sbloccata tramite il logo segreto.",
        "",
        `Data e ora: ${when}`,
        `Visitatore: ${visitorName ?? "Sconosciuto"}`,
        "",
        "Se non sei stato tu, ti consigliamo di verificare la sicurezza del sito.",
        "",
        "MediaGlobal",
      ].join("\n");

      for (const email of emails) {
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "MediaGlobal <onboarding@resend.dev>",
              to: email,
              subject,
              text: textBody,
            }),
          });
          if (res.ok) sentCount++;
          else failures.push(`${email}: ${res.status}`);
        } catch {
          failures.push(`${email}: network error`);
        }
      }
    } else {
      // No Resend key configured — log the alert so the admin sees it
      await supabase.from("admin_action_log").insert({
        action: `Avviso email non inviato (RESEND_API_KEY non configurata) — destinatari: ${emails.join(", ")}`,
      });
    }

    if (sentCount > 0) {
      await supabase.from("admin_action_log").insert({
        action: `Avviso email inviato a ${sentCount} indirizz${sentCount === 1 ? "o" : "i"} per sblocco segreto`,
      });
    }

    return new Response(JSON.stringify({ sent: sentCount, recipients: emails, failures }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
