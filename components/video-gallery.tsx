"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Play, X } from "lucide-react"
import type { Video } from "@/lib/videos"

const diaEmBrasilia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' })
function diaDoLance(video: Video) {
  const data = /\/gol-(\d{4})(\d{2})(\d{2})-\d{6}-/.exec(video.id)
  if (data) return [data[1], data[2], data[3]].join('-')
  const instante = Date.parse(video.data)
  return Number.isFinite(instante) ? diaEmBrasilia.format(instante) : ''
}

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
  const arquivo = new URL(video.src)
  arquivo.pathname = arquivo.pathname.replace(/[^/]+$/, nome => 'celular/' + nome)
  return <div className="flex justify-center p-2">
    <a className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground" href={arquivo.href} download>Baixar lance</a>
  </div>
}

type Marca = {src: string; href?: string; lado: string} | null
function Patrocinador({marca}: {marca?: Marca}) {
  if (!marca) return <span />
  const logo = <img src={marca.src} alt={marca.href ? "Patrocinador: "+new URL(marca.href).hostname : "Patrocinador do campo"} className="mx-auto max-h-[min(9vw,68px)] max-w-full object-contain" />
  return marca.href ? <a href={marca.href} target="_blank" rel="sponsored noopener noreferrer">{logo}</a> : logo
}
function MarcasDoLado({marcas, lado}: {marcas: Marca[]; lado: string}) {
  return <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
    {marcas.map((marca,i) => marca?.lado === lado && <div key={i} className="mx-auto w-24 max-w-full shrink-0"><Patrocinador marca={marca} /></div>)}
  </div>
}
export function VideoGallery({ videos, marcas }: { videos: Video[]; marcas: Marca[] }) {
  const router = useRouter()
  useEffect(() => {
    function atualizarGaleria() {
      if (document.visibilityState === "visible" && navigator.onLine) router.refresh()
    }
    const timer = window.setInterval(atualizarGaleria, 15000)
    document.addEventListener("visibilitychange", atualizarGaleria)
    window.addEventListener("online", atualizarGaleria)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", atualizarGaleria)
      window.removeEventListener("online", atualizarGaleria)
    }
  }, [router])

  const [ativo, setAtivo] = useState<Video | null>(null)

  const [dia, setDia] = useState('')
  const resultados = dia ? videos.filter(video => diaDoLance(video) === dia) : videos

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

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <label htmlFor="dia-do-lance" className="flex items-center gap-2 font-display text-lg uppercase tracking-wide">
          <CalendarDays aria-hidden="true" className="size-5 text-primary" /> Buscar por data
        </label>
        <input id="dia-do-lance" type="date" value={dia} onChange={event => setDia(event.target.value)} className="min-h-11 rounded-md border border-border bg-background px-3 text-foreground [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-primary" />
        {dia && <button type="button" onClick={() => setDia('')} className="min-h-11 rounded-md px-3 text-sm font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">Limpar filtro</button>}
      </div>
      {resultados.length === 0 && <p role="status" className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
        {dia ? 'Nenhum lance nesta data.' : 'Nenhum vídeo disponível neste campo ainda.'}
      </p>}
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {resultados.map((video) => (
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
              controlsList="nodownload"
              autoPlay
              playsInline
              className="block max-h-[65dvh] w-full bg-black object-contain"
            />
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-black px-3 py-1">
              <MarcasDoLado marcas={marcas} lado="esquerda" />
              <img src="/mascote-olho-no-lance.png" alt="Olho no Lance" className="h-[clamp(48px,9vw,88px)] w-auto max-h-[12dvh] object-contain" />
              <MarcasDoLado marcas={marcas} lado="direita" />
            </div>
            <DownloadCelular key={ativo.id} video={ativo} />
          </div>
        </div>
      )}
    </>
  )
}
