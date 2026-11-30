const base = "https://pub-ebe8f2e68b96481385ce61f655e1c903.r2.dev/central/esteira/"
export async function Esteira() {
  let logos: string[] = Array(6).fill("padrao")
  let segundos = 30
  let links: unknown[] = []
  try {
    const r = await fetch(base + "config.json", {next: {revalidate: 30}})
    if (r.ok) {
      const c = await r.json()
      if (Array.isArray(c.logos)) logos = c.logos.slice(0,6).filter((v: unknown) => typeof v === "string" && /^(padrao|[a-f0-9]{64}\.png)$/.test(v))
      if (Array.isArray(c.links)) links = c.links.slice(0,6)
      if ([18,30,48].includes(c.segundos)) segundos = c.segundos
    }
  } catch { /* Exibe os espaços padrão quando o armazenamento está indisponível. */ }
  if (!logos.length) return null
  return <aside aria-label="Anunciantes" className="esteira" data-links="opcionais">
    <div className="esteira-trilho" style={{animationDuration: segundos+"s"}}>
      {[0,1].map(copia => <div className="esteira-grupo" key={copia} aria-hidden={copia===1}>
        {logos.map((logo,i) => {
          const valor = links[i]
          const src = logo==="padrao"?"/anuncie-aqui.png":base+logo
          const alt = logo==="padrao"?"Anuncie aqui":"Anunciante "+(i+1)
          if (typeof valor==="string" && URL.canParse(valor)) {
            const url=new URL(valor)
            if (["https:","http:"].includes(url.protocol) && !url.username && !url.password)
              return <a key={i} href={url.href} target="_blank" rel="sponsored noopener noreferrer" tabIndex={copia===1?-1:0} aria-label={"Abrir "+url.hostname}><img src={src} alt={alt}/></a>
          }
          return <img key={i} src={src} alt={alt}/>
        })}
      </div>)}
    </div>
  </aside>
}
