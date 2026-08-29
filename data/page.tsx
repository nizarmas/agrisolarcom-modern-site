const benefits = [
  { title: "Preserves the agricultural landscape", text: "Installed within the existing greenhouse envelope, the system avoids separate solar structures, additional land occupation and intrusive visual impact." },
  { title: "No special infrastructure", text: "A modular solution designed for existing plastic or glass greenhouses—without building a new solar field or replacing the greenhouse." },
  { title: "Supports water savings", text: "Crop-responsive shading can reduce excess radiation, heat stress and crop water demand by improving the greenhouse microclimate." },
  { title: "Continuous climate intelligence", text: "PAR, DLI and greenhouse climate data are collected continuously to guide light management, system control and cultivation decisions." },
];

const proof = [["10+ years", "of greenhouse agrivoltaic R&D"], ["6 sites", "validated through European research"], ["≈50 kWp", "potential capacity per 1,000 m²"], ["25–35%", "semi-transparent PV modules"]];

export default function Home() {
  return (
    <main>
      <header className="nav">
        <a className="brand" href="#top">AGRISOLARCOM</a>
        <nav><a href="#solution">Solution</a><a href="#evidence">Evidence</a><a href="#delivery">Turnkey</a><a href="#company">Company</a></nav>
        <a className="button small" href="#assessment">Assess my greenhouse</a>
      </header>

      <section className="hero" id="top">
        <p className="eyebrow">Dynamic agrivoltaics for existing greenhouses</p>
        <h1>Grow crops.<br/>Generate power.<br/><em>Use the same greenhouse.</em></h1>
        <p className="lead">ASC Dynamic Greenhouse AgriPV transforms existing greenhouses into intelligent solar-growing environments—without sacrificing agricultural continuity.</p>
        <div className="actions"><a className="button" href="#assessment">Request a greenhouse assessment</a><a className="textlink" href="#solution">Discover the solution →</a></div>
        <div className="metrics">{proof.map(([value,label]) => <div key={value}><strong>{value}</strong><span>{label}</span></div>)}</div>
      </section>

      <section className="section" id="solution">
        <div className="sectionhead"><div><p className="eyebrow">The greenhouse-first solution</p><h2>Solar energy designed around the crop</h2></div><p>AgriSolarCom combines patented mechanics, semi-transparent bifacial PV, dynamic tracking and crop-responsive control in one modular system for existing greenhouses.</p></div>
        <p className="eyebrow">Four advantages that matter in the field</p>
        <div className="grid3">{benefits.map(item => <article className="card" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
        <div className="specs"><div><span>Geometric coverage</span><strong>Up to 40%</strong></div><div><span>Tracking range</span><strong>30°–150°</strong></div><div><span>Control</span><strong>PAR · DLI · Climate</strong></div><div><span>Designed lifetime</span><strong>25 years</strong></div></div>
      </section>

      <section className="section dark" id="evidence">
        <p className="eyebrow">Proof, not promises</p><h2>Validated in research and operating greenhouses</h2>
        <div className="grid3"><article><h3>REGACE</h3><p>Greenhouse AgriPV research across six sites in Israel and Europe, combining energy, crop and climate monitoring.</p></article><article><h3>COMGRAV</h3><p>Israel–Türkiye research on semi-transparent bifacial modules, DLI-based control and dynamic light management, published in Renewable Energy.</p></article><article><h3>Zemer commercial pilot</h3><p>Farmer-operated cucumber and tomato greenhouses demonstrated agricultural continuity and maintained crop production under tested conditions.</p></article></div>
        <aside className="claim"><strong>Crop production maintained under tested conditions.</strong><p>Every project is evaluated for its specific crop, climate, greenhouse geometry and operating strategy.</p></aside>
      </section>

      <section className="section" id="delivery">
        <div className="sectionhead"><div><p className="eyebrow">One partner. Complete delivery.</p><h2>A Turnkey path from greenhouse to grid</h2></div><p>AgriSolarCom delivers the complete project with local engineering and EPC partners where required.</p></div>
        <div className="steps"><article><span>01</span><div><h3>Assess</h3><p>Greenhouse structure, crop, energy use and grid opportunity.</p></div></article><article><span>02</span><div><h3>Design & permit</h3><p>Agronomic, structural and electrical design, permitting and grid connection.</p></div></article><article><span>03</span><div><h3>Supply & install</h3><p>Complete mechanical, PV, control, monitoring and commissioning package.</p></div></article><article><span>04</span><div><h3>Operate & support</h3><p>Monitoring, optimisation, maintenance and warranty support.</p></div></article></div>
      </section>

      <section className="section pale" id="company">
        <div className="sectionhead"><div><p className="eyebrow">About AgriSolarCom</p><h2>Born from European research. Built for commercial deployment.</h2></div><p>AgriSolarCom is led by Dr. Ibrahim Yehia, physicist, solar-energy expert and agrivoltaics entrepreneur. The company brings more than a decade of R&D into a commercially ready solution for growers and EPC partners.</p></div>
        <div className="specs"><div><span>Initial market</span><strong>Sicily</strong></div><div><span>Initial market</span><strong>Puglia</strong></div><div><span>Initial market</span><strong>Campania</strong></div><div><span>Partnerships</span><strong>Selected projects across Europe</strong></div></div>
      </section>

      <section className="section assessment" id="assessment">
        <div><p className="eyebrow">Start with your greenhouse</p><h2>Is your greenhouse suitable for AgriPV?</h2><p>Send us the basic project information. Our preliminary assessment will review structural suitability, potential PV capacity, expected energy generation and indicative investment and payback.</p><p>Useful information: location, greenhouse area and dimensions, crops, electricity consumption, grid connection, photos and plans.</p></div>
        <form><label>Full name<input placeholder="Your name" /></label><label>Company<input placeholder="Farm or company" /></label><label>Email<input type="email" placeholder="name@company.com" /></label><label>Phone / WhatsApp<input placeholder="+39…" /></label><label>Location<input placeholder="City, region, country" /></label><label>Greenhouse area<input placeholder="m² or hectares" /></label><label className="wide">Project details<textarea rows={4} placeholder="Greenhouse type, dimensions, crops and available plans…" /></label><button className="button wide" type="button">Request my assessment</button><p className="note wide">Contact delivery and privacy consent will be connected before publication.</p></form>
      </section>

      <footer><div><strong>AGRISOLARCOM</strong><p>Dynamic greenhouse agrivoltaics</p></div><div><p>[COMPANY EMAIL]</p><p>[PHONE / WHATSAPP]</p><p>[OFFICE ADDRESS]</p></div><div><p>Company Profile · Technology Datasheet</p><p>Commercial projects and EPC partnerships</p></div></footer>
    </main>
  );
}
