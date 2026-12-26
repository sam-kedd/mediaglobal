import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const when = () => new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome" });

const formalEmail = (eventLabel: string, detail: string, visitorName: string | undefined, date: string) => [
  `Gentile Amministratore di MediaGlobal,`,
  ``,
  `La informiamo che si è verificato il seguente evento sul sito istituzionale:`,
  ``,
  `Tipo di evento: ${eventLabel}`,
  detail ? `Dettagli: ${detail}` : null,
  visitorName ? `Visitatore: ${visitorName}` : null,
  `Data e ora: ${date}`,
  ``,
  `La presente comunicazione è stata generata automaticamente dal sistema di monitoraggio di MediaGlobal per garantirle la piena tracciabilità di tutte le attività svolte sul sito.`,
  ``,
  `Qualora lo ritenesse necessario, potrà consultare il pannello di amministrazione per ulteriori informazioni o per le azioni eventualmente da intraprendere.`,
  ``,
  `Restiamo a sua completa disposizione per ogni ulteriore chiarimento.`,
  ``,
  `Cordiali saluti,`,
  `Sistema di notifiche MediaGlobal`,
].filter((line) => line !== null).join("\n");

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
    const eventKey: string = typeof body.eventKey === "string" && body.eventKey.trim() ? body.eventKey.trim().slice(0, 80) : "generic";
    const eventLabel: string = typeof body.eventLabel === "string" && body.eventLabel.trim() ? body.eventLabel.trim().slice(0, 160) : "Evento sul sito";
    const detail: string = typeof body.detail === "string" ? body.detail.slice(0, 1200) : "";
    const visitorName: string | undefined = typeof body.visitorName === "string" ? body.visitorName.slice(0, 120) : undefined;
    const date = when();

    const { data: settingsRow } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "site_event_notifications")
      .maybeSingle();

    const config = (settingsRow?.value ?? {}) as {
      recipients?: string[];
      events?: Record<string, { enabled?: boolean }>;
    };
    const recipients: string[] = Array.isArray(config.recipients) ? config.recipients : [];
    const eventEnabled = config.events?.[eventKey]?.enabled !== false;

    await supabase.from("admin_action_log").insert({
      action: `Evento sito: ${eventLabel}${detail ? ` — ${detail}` : ""}${visitorName ? ` — visitatore: ${visitorName}` : ""} — ${date}`,
    });

    if (!eventEnabled) {
      return new Response(JSON.stringify({ sent: 0, reason: "event_disabled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (recipients.length === 0) {
      return new Response(JSON.stringify({ sent: 0, reason: "no_recipients" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sentCount = 0;
    const failures: string[] = [];

    if (resendApiKey) {
      const subject = `MediaGlobal — ${eventLabel}`;
      const textBody = formalEmail(eventLabel, detail, visitorName, date);

      for (const email of recipients) {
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
      await supabase.from("admin_action_log").insert({
        action: `Avviso email non inviato (RESEND_API_KEY non configurata) — destinatari: ${recipients.join(", ")}`,
      });
    }

    return new Response(JSON.stringify({ sent: sentCount, recipients: recipients.length, failures }), {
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
