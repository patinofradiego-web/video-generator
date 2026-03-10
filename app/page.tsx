"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [audioPrompt, setAudioPrompt] = useState("");
  const [duration, setDuration] = useState<"5" | "10" | "15">("5");
  const [status, setStatus] = useState<Status>("idle");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastPromptUsed, setLastPromptUsed] = useState<string | null>(null);
  const [lastAudioUsed, setLastAudioUsed] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const promptToSend = prompt.trim();
    if (!promptToSend) return;
    setStatus("loading");
    setErrorMessage(null);
    setVideoUrl(null);
    setLastPromptUsed(null);
    setLastAudioUsed(null);

    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptToSend,
          duration,
          audioPrompt: audioPrompt.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Error al generar el video.");
        setStatus("error");
        return;
      }

      if (data.url) {
        setVideoUrl(data.url);
        setLastPromptUsed(promptToSend);
        setLastAudioUsed(audioPrompt.trim() || null);
        setStatus("success");
      } else {
        setErrorMessage("No se recibió URL del video.");
        setStatus("error");
      }
    } catch {
      setErrorMessage("Error de conexión. Vuelve a intentarlo.");
      setStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-2xl font-semibold tracking-tight mb-2">
          Generador de video con IA
        </h1>
        <p className="text-zinc-400 mb-8">
          Escribe un prompt y genera un video con Kling v3 (fal.ai). Incluye audio y opcionalmente describe el tipo de sonido que quieres.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-zinc-300 mb-2">
              Prompt (imagen / escena)
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ej: A woman walking through a neon-lit Tokyo street at night, cinematic, slow motion"
              rows={4}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-y min-h-[100px]"
              disabled={status === "loading"}
            />
          </div>

          <div>
            <label htmlFor="audioPrompt" className="block text-sm font-medium text-zinc-300 mb-2">
              Audio (opcional)
            </label>
            <input
              id="audioPrompt"
              type="text"
              value={audioPrompt}
              onChange={(e) => setAudioPrompt(e.target.value)}
              placeholder="Ej: voz de mujer en español, música de película de carreras de Tokyo, ambiente de ciudad"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              disabled={status === "loading"}
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Describe la voz, música o sonido ambiente. Si lo dejas vacío se generará audio según la escena.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Duración
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="5"
                  checked={duration === "5"}
                  onChange={() => setDuration("5")}
                  disabled={status === "loading"}
                  className="rounded-full border-zinc-600 text-violet-500 focus:ring-violet-500"
                />
                <span>5 s</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="10"
                  checked={duration === "10"}
                  onChange={() => setDuration("10")}
                  disabled={status === "loading"}
                  className="rounded-full border-zinc-600 text-violet-500 focus:ring-violet-500"
                />
                <span>10 s</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="15"
                  checked={duration === "15"}
                  onChange={() => setDuration("15")}
                  disabled={status === "loading"}
                  className="rounded-full border-zinc-600 text-violet-500 focus:ring-violet-500"
                />
                <span>15 s</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading" || !prompt.trim()}
            className="w-full rounded-lg bg-violet-600 px-4 py-3 font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading" ? "Generando..." : "Generar video"}
          </button>
        </form>

        {status === "loading" && (
          <div className="mt-8 flex flex-col items-center gap-3 text-zinc-400">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
            <p>Esto puede tardar uno o dos minutos (más si incluye audio).</p>
          </div>
        )}

        {status === "error" && errorMessage && (
          <div className="mt-8 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-red-200">
            {errorMessage}
          </div>
        )}

        {status === "success" && videoUrl && (
          <div className="mt-8 space-y-3">
            <h2 className="text-lg font-medium text-zinc-300">Video generado</h2>
            {(lastPromptUsed || lastAudioUsed) && (
              <div className="rounded-lg border border-zinc-700 bg-zinc-900/50 px-4 py-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1">
                  Enviado a la IA
                </p>
                {lastPromptUsed && (
                  <p className="text-sm text-zinc-300 whitespace-pre-wrap break-words">
                    <span className="text-zinc-500">Escena:</span> {lastPromptUsed}
                  </p>
                )}
                {lastAudioUsed && (
                  <p className="text-sm text-zinc-300">
                    <span className="text-zinc-500">Audio:</span> {lastAudioUsed}
                  </p>
                )}
              </div>
            )}
            <div className="overflow-hidden rounded-lg border border-zinc-700 bg-black">
              <video
                src={videoUrl}
                controls
                className="w-full aspect-video"
                playsInline
              />
            </div>
            <p className="text-xs text-zinc-500">
              Si el resultado no coincide con el prompt, prueba a ser más concreto o reformular. La IA interpreta el texto y a veces prioriza parte de la descripción.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
