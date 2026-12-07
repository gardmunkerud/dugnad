import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Slik virker det' };

const C = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="card space-y-2 text-[15px] leading-relaxed"><h2 className="card-title">{title}</h2>{children}</section>
);

export default function How() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1>Slik virker det</h1>
      <p className="hero-sub">Dugnad har to spor, som holdes helt adskilt: én tidsbank der alle timer er like mye verdt, og én markedsplass for betalte ekstrajobber.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card space-y-2" style={{ borderTop: '4px solid var(--timer)' }}>
          <span className="tag timer">Dugnadstimer</span>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>1 time hjelp = 1 time på kontoen, uansett oppgave</li>
            <li>Brukes på hjelp fra andre – kan aldri veksles til penger</li>
            <li>Startkapital 3 timer, inntil 5 timer i minus</li>
            <li>Bedrifter kan kjøpe timer til et dugnadsfond</li>
          </ul>
        </div>
        <div className="card space-y-2" style={{ borderTop: '4px solid var(--jobb)' }}>
          <span className="tag jobb">Dugnadsjobber</span>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Betalt i kroner, oppdragsgiver setter timepris</li>
            <li>Utbetales som lønn med skattetrekk</li>
            <li>Oppdragsgiver betaler inn før oppstart</li>
            <li>Plattformen tar et gebyr på oppdraget</li>
          </ul>
        </div>
      </div>

      <C title="Hvorfor to spor?">
        <p>Hvis timer kunne veksles til penger, ville en time snekring raskt bli «verdt» mer enn en time hagearbeid, og tidsbanken ville blitt et dårlig betalt jobbmarked. Det ville også gjort timene skattepliktige og gjort Dugnad til en e-pengeutsteder. Derfor er sporene adskilt: timer for gjensidig hjelp, kroner for jobber.</p>
      </C>

      <C title="Slik kan ingen stjele timer">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li><b>Én person, én konto.</b> Innlogging med BankID. Bedrifter verifiseres med organisasjonsnummer.</li>
          <li><b>Dobbel bokføring.</b> Timer flyttes alltid fra én konto til en annen. Summen av alle kontoer er null, og loggen kan bare legges til, aldri endres.</li>
          <li><b>Sperring (escrow).</b> Timene låses når oppdraget bookes og frigjøres først når <i>begge</i> parter har bekreftet antall timer.</li>
          <li><b>Innsjekk på stedet.</b> Hjelperen skanner en tidsbegrenset QR-kode hos oppdragsgiver. Tidspunkt og posisjon lagres.</li>
          <li><b>Grenser.</b> Nye kontoer har lave tak, og ført tid mer enn 50 % over estimatet krever eksplisitt godkjenning.</li>
          <li><b>Mønstergjenkjenning.</b> To kontoer som bare bytter timer med hverandre, eller timer som føres uten innsjekk, flagges for manuell kontroll.</li>
          <li><b>Mekling.</b> Ved uenighet holdes timene sperret til en megler har avgjort saken.</li>
        </ol>
      </C>

      <C title="Tre nivåer av kompetanse">
        <p><span className="tag">Åpen</span> Alle med BankID. Hage, flytting, maling, følge, enkel IT-hjelp.</p>
        <p><span className="tag fag">Fagarbeid</span> Dokumentert fagbrev, utdanning eller portefølje, pluss omtaler. Snekring, regnskap, ingeniørarbeid.</p>
        <p><span className="tag autorisert">✓ Autorisert</span> Kontrollert mot offentlige registre: Helsepersonellregisteret, Advokatregisteret, DSBs register over elvirksomheter. Helsefaglig og juridisk veiledning, elektroarbeid gjennom registrert foretak.</p>
      </C>

      <C title="Ting som må avklares før lansering">
        <p className="text-sm text-muted">Dette er ikke juridisk rådgivning, men punkter som må sjekkes med advokat, Skatteetaten og NAV:</p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li><b>Skatt:</b> Bytte av tjenester kan i prinsippet være skattepliktig. Tidsbanker for vennetjenester er i praksis sjelden skattlagt, men det bør avklares med Skatteetaten.</li>
          <li><b>NAV-ytelser:</b> Lønn fra jobbsporet kan påvirke uføretrygd og AAP. Timer i tidsbanken bør ikke gjøre det, men det må bekreftes.</li>
          <li><b>Elektro:</b> Elektriske installasjoner kan bare utføres av registrert elvirksomhet. Privatpersoner kan kun gi råd og hjelpe med enkle oppgaver.</li>
          <li><b>Helse og juss:</b> Ansvar, taushetsplikt og forsikring ved veiledning.</li>
          <li><b>Arbeidsrett:</b> Hvem er arbeidsgiver i jobbsporet? EUs plattformarbeid-direktiv (innføringsfrist i EU desember 2026) kan bli relevant via EØS.</li>
          <li><b>Forsikring:</b> Ansvars- og ulykkesforsikring for hjelpere i begge spor.</li>
        </ul>
      </C>

      <C title="Om prototypen">
        <p className="text-sm text-muted">Alle personer, bedrifter og oppdrag er oppdiktet. Det som skjer i demoen lagres bare i din nettleser. «Tilbakestill demoen» finnes under Mine oppdrag.</p>
      </C>
    </div>
  );
}
