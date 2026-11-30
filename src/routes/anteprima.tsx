import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/anteprima')({
  head: () => ({ meta: [{ title: 'Anteprima interattiva | Polisportiva Nino Romano' }, { name: 'robots', content: 'noindex,nofollow' }] }),
  component: PreviewPage,
})

const demoMatches = [
  { date: '06 dic', competition: 'Serie C Femminile', home: 'Nino Romano', away: 'Volley Etneo', venue: 'Palestra', status: 'In programma' },
  { date: '13 dic', competition: 'Serie C Femminile', home: 'New Randazzo', away: 'Nino Romano', venue: 'Trasferta', status: 'In programma' },
  { date: '20 dic', competition: '1ª Divisione Femminile', home: 'Nino Romano', away: 'Volley Milazzo', venue: 'Palestra', status: 'In programma' },
]
const demoNews = [
  { category: 'Società', date: 'Anteprima', title: 'La Nino Romano si prepara alla nuova sfida', excerpt: 'Esempio di articolo: qui troveranno spazio comunicati ufficiali, aggiornamenti e notizie della società.' },
  { category: 'Match report', date: 'Anteprima', title: 'Il racconto della partita', excerpt: 'Esempio di impaginazione per cronaca, tabellino, protagoniste e galleria fotografica.' },
]
const demoStandings = [
  { team: 'Nino Romano', p: 4, w: 3, l: 1, pts: 9 },
  { team: 'Barcellona', p: 4, w: 3, l: 1, pts: 9 },
  { team: 'New Randazzo', p: 4, w: 2, l: 2, pts: 6 },
  { team: 'Zafferana', p: 4, w: 1, l: 3, pts: 3 },
]

function PreviewPage() {
  const [section, setSection] = useState('home')
  const [competition, setCompetition] = useState('Serie C Femminile')
  const [articleStatus, setArticleStatus] = useState('Bozza')
  const [notice, setNotice] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const rows = useMemo(() => demoStandings.slice().sort((a, b) => b.pts - a.pts || b.w - a.w), [])
  const sections = [
    ['home', 'Home'], ['societa', 'Società'], ['squadre', 'Squadre'], ['news', 'News'],
    ['calendario', 'Calendario'], ['classifiche', 'Classifiche'], ['admin', 'Area gestione'],
  ]
  const showNotice = (message: string) => setNotice(message)

  return (
    <main className="min-h-screen bg-[#080d1b] text-white">
      <div className="sticky top-0 z-30 border-b border-amber-300/30 bg-[#171b27]/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-black uppercase tracking-[.2em] text-amber-300">Modalità anteprima · non pubblicata</p><p className="text-xs text-slate-300">Contenuti dimostrativi · nessun dato viene salvato</p></div>
          <Link to="/" className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10">Torna al sito V2</Link>
        </div>
      </div>
      <header className="border-b border-white/10 bg-[#090d18]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d92738] font-black">NR</span><div><p className="font-black tracking-wide">NINO ROMANO</p><p className="text-xs text-slate-400">POLISPORTIVA · MILAZZO</p></div></div>
          <button className="rounded-lg border border-white/20 px-3 py-2 text-sm md:hidden" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? 'Chiudi' : 'Menu'}</button>
          <nav className={`${mobileMenu ? 'flex' : 'hidden'} w-full flex-col gap-2 md:flex md:w-auto md:flex-row md:gap-5`}>
            {sections.map(([id, label]) => <button key={id} onClick={() => { setSection(id); setMobileMenu(false); setNotice('') }} className={`text-left text-sm font-semibold transition hover:text-red-300 ${section === id ? 'text-red-300' : 'text-slate-300'}`}>{label}</button>)}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {notice && <div role="status" className="mb-6 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">{notice}</div>}
        {section === 'home' && <section className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:py-16">
          <div><p className="text-xs font-bold uppercase tracking-[.25em] text-red-300">Milazzo · Pallavolo</p><h1 className="mt-5 text-6xl font-black leading-[.95] tracking-tight sm:text-8xl">Il cuore <span className="text-[#e33b4b]">è rossoblù.</span></h1><p className="mt-7 max-w-xl text-lg leading-8 text-slate-300">La casa digitale della Polisportiva Nino Romano: squadre, campionati, notizie e vita di società.</p><div className="mt-8 flex flex-wrap gap-3"><button onClick={() => setSection('squadre')} className="rounded-full bg-[#d92738] px-6 py-3 font-bold">Scopri le squadre</button><button onClick={() => setSection('calendario')} className="rounded-full border border-white/20 px-6 py-3 font-bold">Vai al calendario</button></div></div>
          <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#183b63] to-[#101827] p-8"><div className="aspect-square rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_35%,#315d8c,#13243b_65%,#0b1424)] p-8"><div className="flex h-full flex-col justify-between"><span className="text-xs font-bold uppercase tracking-[.3em] text-red-200">Polisportiva · Milazzo</span><div className="self-center text-8xl font-black text-white/90">NR</div><div><p className="text-xs uppercase tracking-widest text-red-200">Energia · Impegno · Comunità</p><p className="mt-2 text-3xl font-black">Dentro il gioco.</p></div></div></div><p className="mt-4 text-right text-xs text-slate-400">Visual dimostrativo</p></div>
          <div className="lg:col-span-2 grid gap-4 sm:grid-cols-3">{[['01','Territorio','Milazzo, casa nostra'],['02','Squadra','Crescere insieme'],['03','Passione','Sempre rossoblù']].map(x=><article key={x[0]} className="rounded-2xl border border-white/10 bg-white/[.03] p-6"><p className="text-xs font-bold text-red-300">{x[0]} · {x[1]}</p><h2 className="mt-3 text-xl font-bold">{x[2]}</h2></article>)}</div>
        </section>}

        {section === 'societa' && <section><Kicker>La società · Milazzo</Kicker><h1 className="mt-3 text-5xl font-black">Una storia <span className="text-red-400">rossoblù.</span></h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">Questa pagina presenta identità, progetto sportivo, persone e legame con il territorio. I testi istituzionali definitivi saranno inseriti dopo approvazione della società.</p><div className="mt-10 grid gap-5 md:grid-cols-2">{[['Identità e valori','La visione e i principi della Polisportiva.'],['Persone e organizzazione','Dirigenti, staff, collaboratori e ruoli societari.'],['Il legame con Milazzo','La comunità e il territorio in cui la società vive.'],['Contatti ufficiali','Recapiti e canali ufficiali della società.']].map(x=><article key={x[0]} className="rounded-2xl border border-white/10 bg-white/[.03] p-7"><h2 className="text-2xl font-bold">{x[0]}</h2><p className="mt-3 leading-7 text-slate-400">{x[1]}</p><span className="mt-5 inline-block text-xs font-bold uppercase tracking-widest text-amber-300">Da completare con dati approvati</span></article>)}</div></section>}

        {section === 'squadre' && <section><Kicker>Il volley · Nino Romano</Kicker><h1 className="mt-3 text-5xl font-black">Le nostre <span className="text-red-400">squadre.</span></h1><div className="mt-8 grid gap-5 md:grid-cols-2">{[['Serie C Femminile','Prima squadra · attività agonistica'],['1ª Divisione Femminile','Attività agonistica'],['Under 17 Femminile','Settore giovanile'],['Under 15 Femminile','Settore giovanile'],['Under 14 Femminile','Settore giovanile']].map((x,i)=><article key={x[0]} className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#172a43] to-[#101827] p-6"><p className="text-xs font-bold uppercase tracking-widest text-red-300">{x[1]}</p><h2 className="mt-3 text-2xl font-black">{x[0]}</h2><div className="mt-6 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-xs">Scheda squadra</span><span className="rounded-full bg-white/10 px-3 py-1 text-xs">Roster</span><span className="rounded-full bg-white/10 px-3 py-1 text-xs">Staff</span></div><p className="mt-4 text-sm text-slate-400">Anteprima grafica: nomi, fotografie e numeri di maglia saranno popolati da dati ufficiali.</p></article>)}</div></section>}

        {section === 'news' && <section><Kicker>Dentro la stagione</Kicker><h1 className="mt-3 text-5xl font-black">News & <span className="text-red-400">aggiornamenti.</span></h1><div className="mt-8 grid gap-5 md:grid-cols-2">{demoNews.map(n=><article key={n.title} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]"><div className="h-40 bg-gradient-to-br from-[#8e2436] to-[#152d4b] p-6"><span className="rounded-full bg-black/20 px-3 py-1 text-xs font-bold">{n.category}</span><p className="mt-12 text-xs uppercase tracking-widest text-white/70">{n.date} · ESEMPIO</p></div><div className="p-6"><h2 className="text-2xl font-bold">{n.title}</h2><p className="mt-3 leading-7 text-slate-400">{n.excerpt}</p><button onClick={() => showNotice('Anteprima articolo: in produzione si aprirà la pagina completa con testo, immagini e condivisione.')} className="mt-5 font-bold text-red-300">Leggi articolo ↗</button></div></article>)}</div></section>}

        {section === 'calendario' && <section><Kicker>La stagione · appuntamenti</Kicker><h1 className="mt-3 text-5xl font-black">Calendario <span className="text-red-400">rossoblù.</span></h1><p className="mt-4 text-slate-400">Partite dimostrative: date e avversarie qui sotto non costituiscono calendario ufficiale.</p><div className="mt-7 space-y-3">{demoMatches.map((m,i)=><article key={i} className="grid gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:grid-cols-[90px_1fr_auto] sm:items-center"><div><p className="text-xl font-black text-red-300">{m.date}</p><p className="text-xs text-slate-500">ESEMPIO</p></div><div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">{m.competition}</p><h2 className="mt-1 text-lg font-bold">{m.home} <span className="text-red-300">vs</span> {m.away}</h2><p className="mt-1 text-sm text-slate-500">{m.venue}</p></div><span className="rounded-full border border-amber-300/30 px-3 py-2 text-xs font-bold text-amber-200">{m.status}</span></article>)}</div></section>}

        {section === 'classifiche' && <section><Kicker>Campionati · risultati verificati</Kicker><h1 className="mt-3 text-5xl font-black">Le <span className="text-red-400">classifiche.</span></h1><label className="mt-7 block text-sm font-bold text-slate-300">Competizione<select value={competition} onChange={e=>setCompetition(e.target.value)} className="mt-2 block w-full max-w-sm rounded-xl border border-white/15 bg-[#111827] px-4 py-3"><option>Serie C Femminile</option><option>1ª Divisione Femminile</option><option>Under 17 Femminile</option><option>Under 15 Femminile</option><option>Under 14 Femminile</option></select></label><div className="mt-6 overflow-x-auto rounded-2xl border border-white/10"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-white/[.06] text-xs uppercase tracking-wider text-slate-400"><tr>{['#','Squadra','PG','V','P','PT'].map(x=><th key={x} className="px-4 py-4">{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.team} className="border-t border-white/10"><td className="px-4 py-4 text-slate-500">{i+1}</td><td className="px-4 py-4 font-bold">{r.team}</td><td className="px-4 py-4">{r.p}</td><td className="px-4 py-4">{r.w}</td><td className="px-4 py-4">{r.l}</td><td className="px-4 py-4 font-black text-red-300">{r.pts}</td></tr>)}</tbody></table></div><p className="mt-3 text-xs text-amber-300">Tabella dimostrativa · non è una classifica ufficiale di campionato.</p><p className="mt-2 text-sm text-slate-400">Competizione selezionata: {competition}</p></section>}

        {section === 'admin' && <section><Kicker>Area riservata · simulazione</Kicker><h1 className="mt-3 text-5xl font-black">Gestione <span className="text-red-400">contenuti.</span></h1><p className="mt-4 max-w-2xl text-slate-300">Questa è una simulazione locale dei passaggi editoriali. Non è un login reale e non salva dati su database.</p><div className="mt-8 grid gap-5 lg:grid-cols-2"><article className="rounded-2xl border border-white/10 bg-white/[.03] p-6"><h2 className="text-2xl font-bold">Nuovo articolo</h2><label className="mt-5 block text-sm text-slate-300">Titolo<input className="mt-2 w-full rounded-xl border border-white/15 bg-[#0b1220] px-4 py-3" defaultValue="Esempio di comunicato societario" /></label><label className="mt-4 block text-sm text-slate-300">Contenuto<textarea className="mt-2 min-h-28 w-full rounded-xl border border-white/15 bg-[#0b1220] px-4 py-3" defaultValue="Testo dimostrativo dell'articolo..." /></label><p className="mt-4 text-sm">Stato: <strong className="text-amber-200">{articleStatus}</strong></p><div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>{setArticleStatus('Bozza');showNotice('Bozza simulata: nessun dato salvato.')}} className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold">Salva bozza</button><button onClick={()=>{setArticleStatus('In revisione');showNotice('Invio in revisione simulato: nessun dato salvato.')}} className="rounded-full bg-[#d92738] px-4 py-2 text-sm font-bold">Invia in revisione</button></div></article><article className="rounded-2xl border border-white/10 bg-white/[.03] p-6"><h2 className="text-2xl font-bold">Flusso editoriale</h2><ol className="mt-5 space-y-4">{['Bozza','In revisione','Approvato','Pubblicato'].map((s,i)=><li key={s} className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full ${articleStatus===s?'bg-red-500':'bg-white/10'} text-xs font-black`}>{i+1}</span><span className={articleStatus===s?'font-bold text-white':'text-slate-400'}>{s}</span></li>)}</ol><p className="mt-6 text-xs leading-6 text-slate-500">Workflow reale, permessi, audit e pubblicazione richiedono integrazione server e autenticazione verificata.</p></article></div></section>}
      </div>
      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs text-slate-500">Polisportiva Nino Romano · Anteprima privata V2 · Dati dimostrativi non ufficiali</footer>
    </main>
  )
}

function Kicker({ children }: { children: string }) {
  return <p className="text-xs font-bold uppercase tracking-[.24em] text-red-300">{children}</p>
}
