"use client"
import { useState, type ReactNode } from "react"
import { Play, Pause } from "lucide-react"

export function FaixaAnimada({children}: {children: ReactNode}) {
  const [pausada, mudar] = useState(false)
  const Icone = pausada ? Play : Pause
  return <aside aria-label="Anunciantes" className="esteira" data-pausada={pausada}>
    {children}
    <button type="button" className="esteira-pausa grid place-items-center" aria-label={pausada ? "Retomar anúncios" : "Pausar anúncios"} onClick={() => mudar(!pausada)}>
      <Icone size={14} aria-hidden="true" />
    </button>
  </aside>
}
