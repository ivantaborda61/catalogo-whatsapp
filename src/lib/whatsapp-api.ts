export type Button = { id: string; title: string };
export type Row = { id: string; title: string; description?: string };

export type Out =
  | { kind: "text"; body: string }
  | { kind: "buttons"; body: string; buttons: Button[] }
  | { kind: "list"; body: string; buttonText: string; rows: Row[] };

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

function toPayload(o: Out) {
  if (o.kind === "text") {
    return { type: "text", text: { body: o.body.slice(0, 4096) } };
  }

  if (o.kind === "buttons") {
    return {
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: o.body.slice(0, 1024) },
        action: {
          buttons: o.buttons.slice(0, 3).map((b) => ({
            type: "reply",
            reply: { id: b.id, title: b.title.slice(0, 20) },
          })),
        },
      },
    };
  }

  return {
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: o.body.slice(0, 1024) },
      action: {
        button: o.buttonText.slice(0, 20),
        sections: [
          {
            title: "Opciones",
            rows: o.rows.slice(0, 10).map((r) => ({
              id: r.id,
              title: r.title.slice(0, 24),
              description: r.description?.slice(0, 72),
            })),
          },
        ],
      },
    },
  };
}

export async function sendOutbound(to: string, outs: Out[]) {
  for (const o of outs) {
    const payload = { messaging_product: "whatsapp", to, ...toPayload(o) };

    if (!TOKEN || !PHONE_ID) {
      console.log("[WhatsApp dev]", JSON.stringify(payload, null, 2));
      continue;
    }

    const res = await fetch(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) console.error("WhatsApp API:", await res.text());
  }
}