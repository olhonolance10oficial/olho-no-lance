import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { SiteLogo } from "@/components/site-logo"
import { VideoGallery } from "@/components/video-gallery"
import { CAMPOS, getVideosByCampo, isCampoId } from "@/lib/videos"

export function generateStaticParams() {
  return [{ campo: "campo-1" }, { campo: "campo-2" }]
}

// Revalida a listagem periodicamente para que novos vídeos enviados ao
// Supabase Storage apareçam automaticamente, sem alterar o código.
export const revalidate = 30

export default async function CampoPage({
  params,
}: {
  params: Promise<{ campo: string }>
}) {
  const { campo } = await params

  if (!isCampoId(campo)) {
    notFound()
  }

  const base = `https://pub-ebe8f2e68b96481385ce61f655e1c903.r2.dev/central/player/${campo}/`
  const sponsors = fetch(base+"config.json", {next:{revalidate:30}})
    .then(async response => {
      if (!response.ok) return []
      const config = await response.json()
      if (!Array.isArray(config.logos)) return []
      return config.logos.map((logo: unknown, i: number) => {
        if (typeof logo !== "string" || !/^[a-f0-9]{64}\.png$/.test(logo)) return null
        const link = config.links?.[i]
        const url = typeof link === "string" && URL.canParse(link) ? new URL(link) : null
        const href = url && ["http:","https:"].includes(url.protocol) && !url.username && !url.password ? url.href : undefined
        return {src:base+logo,href,lado:config.lados?.[i] ?? (i === 0 ? "esquerda" : "direita")}
      })
    }).catch(() => [])
  const [videos, marcas] = await Promise.all([getVideosByCampo(campo), sponsors])
  const info = CAMPOS[campo]

  return (
    <main className="flex-1">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <SiteLogo className="text-base" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Voltar
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-5 py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-primary">
              Galeria
            </span>
            <h1 className="mt-1 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">
              {info.label}
            </h1>
          </div>
          <span className="shrink-0 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-muted-foreground">
            {videos.length} {videos.length === 1 ? "vídeo" : "vídeos"}
          </span>
        </div>

        <VideoGallery videos={videos} marcas={marcas} />
      </section>
    </main>
  )
}
