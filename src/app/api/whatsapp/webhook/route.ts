import { NextResponse } from "next/server";
import { handleMessage } from "@/lib/flow";
import { sendOutbound } from "@/lib/whatsapp-api";

export const dynamic = "force-dynamic";

// Verificación que Meta llama al configurar la URL
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type InboundMsg = {
  from: string;
  type: string;
  text?: { body: string };
  interactive?: {
    button_reply?: { id: string; title: string };
    list_reply?: { id: string; title: string };
  };
};

export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  const value = payload?.entry?.[0]?.changes?.[0]?.value;
  const messages: InboundMsg[] = value?.messages ?? [];
  const name: string | undefined = value?.contacts?.[0]?.profile?.name;

  for (const msg of messages) {
    const reply = msg.interactive?.button_reply ?? msg.interactive?.list_reply;
    const input = reply
      ? { id: reply.id }
      : msg.type === "text"
        ? { text: msg.text?.body }
        : { text: "menu" }; // imágenes, audios, etc. muestran el menú

    try {
      const outs = await handleMessage({ phone: msg.from, name, ...input });
      await sendOutbound(msg.from, outs);
    } catch (e) {
      console.error("Error del bot:", e);
      await sendOutbound(msg.from, [
        { kind: "text", body: "Tuvimos un problema 🙏 Escribe *menu* para empezar de nuevo." },
      ]);
    }
  }

  return NextResponse.json({ ok: true });
}