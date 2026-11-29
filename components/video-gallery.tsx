"use client"

import { useEffect, useState } from "react"
import { Play, X } from "lucide-react"
import type { Video } from "@/lib/videos"

function titulo(video: Video) {
  const t = /\/gol-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})-/.exec(video.id)
  if (t) return 'Lance ' + t[3] + '/' + t[2] + '/' + t[1] + ' ' + t[4] + ':' + t[5] + ':' + t[6]
  if (!video.data) return 'Lance'
  return 'Lance ' + new Date(video.data).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false }).replace(',', '')
}

function Capa({ video }: { video: Video }) {
  const [usarVideo, setUsarVideo] = useState(false)
  const nome = video.src.split('/').pop() || ''
  const capa = video.src.slice(0, -nome.length) + 'capas/' + nome.replace(/\.mp4$/i, '.jpg')
  return <span className="relative block aspect-video w-full bg-black">
    {usarVideo ? <video src={video.src + '#t=0.001'} preload="metadata" muted playsInline aria-hidden="true" className="size-full object-contain" /> : <img src={capa} alt="" loading="lazy" onError={() => setUsarVideo(true)} className="size-full object-contain" />}
    <Play aria-hidden="true" className="absolute bottom-2 left-2 size-8 rounded-full bg-black/65 p-2 fill-white text-white" />
  </span>
}

function DownloadCelular({ video }: { video: Video }) {
  const [pronto, setPronto] = useState(false)
  const arquivo = new URL(video.src)
  arquivo.pathname = arquivo.pathname.replace(/[^/]+$/, nome => 'celular/' + nome)
  arquivo.searchParams.set('download', titulo(video).replaceAll('/', '-').replaceAll(':', '-') + '.mp4')
  const url = arquivo.href
  useEffect(() => {
    const controle = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function verificar() {
      try {
        const resposta = await fetch(url, { method: 'HEAD', cache: 'no-store', signal: controle.signal })
        if (resposta.ok) { setPronto(true); return }
      } catch { /* Repetir enquanto o player estiver aberto. */ }
      if (!controle.signal.aborted) timer = setTimeout(verificar, 8000)
    }
    verificar()
    return () => { controle.abort(); clearTimeout(timer) }
  }, [url])
  return <div className="flex justify-center p-2">{pronto
    ? <a className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground" href={url} download>Baixar · 3840 × 1080</a>
    : <span role="status" className="text-sm text-muted-foreground">Preparando download para celular…</span>}
  </div>
}

export function VideoGallery({ videos }: { videos: Video[] }) {
  const [ativo, setAtivo] = useState<Video | null>(null)

  // Fecha o player com a tecla Esc e bloqueia o scroll do fundo.
  useEffect(() => {
    if (!ativo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAtivo(null)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [ativo])

  if (videos.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
        Nenhum vídeo disponível neste campo ainda.
      </p>
    )
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <li key={video.id}>
            <button
              type="button"
              onClick={() => setAtivo(video)}
              className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Capa video={video} />
              <span className="flex flex-col gap-1 p-4">
                <span className="font-display text-lg font-semibold leading-tight tracking-tight">
                  {titulo(video)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {ativo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={titulo(ativo)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setAtivo(null)}
        >
          <div
            className="relative max-h-[95dvh] w-full max-w-4xl overflow-y-auto rounded-xl border border-border bg-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border p-4">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {titulo(ativo)}
              </h2>
              <button
                type="button"
                onClick={() => setAtivo(null)}
                aria-label="Fechar player"
                className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <video
              key={ativo.id}
              src={ativo.src}
              controls
              controlsList={ativo.campo === "campo-2" ? "nodownload" : undefined}
              autoPlay
              playsInline
              className="block max-h-[65dvh] w-full bg-black object-contain"
            />
            <div className="flex justify-center bg-black py-1">
              <img src="/logo_olho_no_lance.png" alt="Olho no Lance" className="h-[clamp(48px,9vw,88px)] w-auto max-h-[12dvh] object-contain" />
            </div>
            {ativo.campo === "campo-2" && <DownloadCelular key={ativo.id} video={ativo} />}
          </div>
        </div>
      )}
    </>
  )
}
