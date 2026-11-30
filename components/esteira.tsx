import { FaixaAnimada } from "./faixa-animada"
const base = "https://pub-ebe8f2e68b96481385ce61f655e1c903.r2.dev/central/esteira/"
export async function Esteira() {
  let logos: string[] = Array(6).fill("padrao")
  let segundos = 30
  try {
    const r = await fetch(base + "config.json", {next: {revalidate: 30}})
    if (r.ok) {
      const c = await r.json()
      if (Array.isArray(c.logos)) logos = c.logos.slice(0,6).filter((v: unknown) => typeof v === "string" && /^(padrao|[a-f0-9]{64}\.png)$/.test(v))
      if ([18,30,48].includes(c.segundos)) segundos = c.segundos
    }
  } catch { /* Exibe os espaços padrão quando o armazenamento está indisponível. */ }
  if (!logos.length) return null
  return <FaixaAnimada>
    <div className="esteira-trilho" style={{animationDuration: segundos+"s"}}>
      {[0,1].map(copia => <div className="esteira-grupo" key={copia} aria-hidden={copia===1}>
        {logos.map((logo,i) => <img key={i} alt={logo==="padrao"?"Anuncie aqui":"Anunciante "+(i+1)} src={logo==="padrao"?"/anuncie-aqui.png":base+logo} />)}
      </div>)}
    </div>
  </FaixaAnimada>
}
