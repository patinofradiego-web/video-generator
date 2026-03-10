import { fal } from "@fal-ai/client";
import { NextResponse } from "next/server";

// Kling v3 permite 5, 10 y 15 segundos y suele seguir mejor el prompt que v1.6
const MODEL = "fal-ai/kling-video/v3/standard/text-to-video";

const DURATIONS = ["5", "10", "15"] as const;
type Duration = (typeof DURATIONS)[number];

function isValidDuration(d: unknown): d is Duration {
  return typeof d === "string" && DURATIONS.includes(d as Duration);
}

export async function POST(request: Request) {
  const apiKey = process.env.FAL_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "FAL_KEY no configurada en el servidor." },
      { status: 500 }
    );
  }

  fal.config({ credentials: apiKey });

  let body: { prompt?: string; duration?: string; audioPrompt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de la petición inválido." },
      { status: 400 }
    );
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json(
      { error: "El prompt es obligatorio." },
      { status: 400 }
    );
  }

  const duration: Duration = isValidDuration(body.duration) ? body.duration : "5";
  const audioPrompt = typeof body.audioPrompt === "string" ? body.audioPrompt.trim() : "";
  const fullPrompt = audioPrompt
    ? `${prompt}\n\nAudio / Sonido: ${audioPrompt}`
    : prompt;

  try {
    const result = await fal.subscribe(MODEL, {
      input: {
        prompt: fullPrompt,
        duration,
        generate_audio: true,
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS" && update.logs) {
          update.logs.map((log) => log.message).forEach(console.log);
        }
      },
    });

    const data = result.data as { video?: { url?: string } };
    const videoUrl = data?.video?.url;

    if (!videoUrl) {
      return NextResponse.json(
        { error: "No se recibió URL de video en la respuesta." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: videoUrl, duration });
  } catch (err) {
    console.error("Error fal.ai:", err);
    const message = err instanceof Error ? err.message : "Error al generar el video.";
    return NextResponse.json(
      { error: message },
      { status: 502 }
    );
  }
}
