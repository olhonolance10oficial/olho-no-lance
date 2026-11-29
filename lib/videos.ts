export type CampoId = "campo-1" | "campo-2"

export type Video = {
  id: string
  campo: CampoId
  titulo: string
  descricao: string
  /** URL pública do vídeo (mp4) no Cloudflare R2. */
  src: string
  /** Imagem de capa exibida antes de dar play. */
  poster: string
  /** Data de envio do arquivo, usada para ordenação/exibição. */
  data: string
}

export const CAMPOS: Record<CampoId, { nome: string; label: string }> = {
  "campo-1": { nome: "Fluminensinho Campo 1", label: "FLUMINENSINHO CAMPO 1" },
  "campo-2": { nome: "Fluminensinho Campo 2", label: "FLUMINENSINHO CAMPO 2" },
}


const base = "https://pub-ebe8f2e68b96481385ce61f655e1c903.r2.dev"

export async function getVideosByCampo(campo: CampoId): Promise<Video[]> {
  const resposta = await fetch(base + "/" + campo + "/index.json", {next: {revalidate: 30}})
  if (!resposta.ok) throw new Error("Falha ao carregar os replays de " + campo)
  const nomes: string[] = await resposta.json()
  const limite = Date.now() - 10 * 24 * 60 * 60 * 1000
  return nomes.filter(nome => {
    const t = /^gol-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})-/.exec(nome)
    if (!t) return true
    const instante = Date.parse(t[1] + "-" + t[2] + "-" + t[3] + "T" + t[4] + ":" + t[5] + ":" + t[6] + "-03:00")
    return instante > limite
  }).map(nome => {
    const pasta = base + "/" + campo + "/"
    return {
      id: campo + "/" + nome, campo, titulo: nome, descricao: "", data: "",
      src: pasta + encodeURIComponent(nome),
      poster: pasta + "capas/" + encodeURIComponent(nome.replace(/\.mp4$/i, ".jpg"))
    }
  })
}

export function isCampoId(value: string): value is CampoId {
  return value === "campo-1" || value === "campo-2"
}
