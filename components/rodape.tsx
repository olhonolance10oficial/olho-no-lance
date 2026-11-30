function Instagram() {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
}

function Youtube() {
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M22.4 7.1c-.3-1.1-1.1-2-2.3-2.3C18.2 4.3 12 4.3 12 4.3s-6.2 0-8.1.5c-1.2.3-2 1.2-2.3 2.3C1 9 1 12 1 12s0 3 .6 4.9c.3 1.1 1.1 2 2.3 2.3 1.9.5 8.1.5 8.1.5s6.2 0 8.1-.5c1.2-.3 2-1.2 2.3-2.3.6-1.9.6-4.9.6-4.9s0-3-.6-4.9zM9.7 15.5v-7l6 3.5z"/></svg>
}

function TikTok() {
  return <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" aria-hidden="true"><path d="M16.6 1c.3 3.2 2 5 5.1 5.3v3.6a9.3 9.3 0 0 1-5.1-1.5v7.7a7.1 7.1 0 1 1-6.2-7v3.8a3.4 3.4 0 1 0 2.4 3.2V1z"/></svg>
}

const perfis = [
  { nome: "Instagram", Icone: Instagram, href: "https://www.instagram.com/olhonolance10oficial?knvt=OG41aTZ4dm91bDJi&utm_source=qr" },
  { nome: "TikTok", Icone: TikTok, href: "https://www.tiktok.com/@olhonolance10ofic?_r=1&_t=ZS-9Bq7gXi4UPC" },
  { nome: "YouTube", Icone: Youtube, href: "https://youtube.com/@olhonolance10oficial?si=m-jt6SfJRp5qp34I" },
]

export function Rodape() {
  return <footer className="mx-auto w-full max-w-6xl px-5 py-6 text-center text-xs text-muted-foreground">
    <nav aria-label="Redes sociais" className="mb-2 flex justify-center gap-2">
      {perfis.map(({nome, Icone, href}) => <a key={nome} href={href} target="_blank" rel="noopener noreferrer" aria-label={"Olho no Lance no "+nome} title={nome} className="grid size-11 place-items-center rounded-full text-foreground hover:bg-secondary focus-visible:outline-2">
        <Icone/>
      </a>)}
    </nav>
    OLHO NO LANCE — todos os lances, num só lugar.
  </footer>
}

