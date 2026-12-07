import type { ContentKey, Topic, Unit } from '@/types'

// Illustrative topic maps for the prototype. They follow the broad shape of each
// syllabus but are not the official documents.

const unit = (
  content: ContentKey,
  slug: string,
  title: string,
  topics: [slug: string, title: string, summary: string][],
): Unit => ({
  id: `${content}.${slug}`,
  title,
  topics: topics.map(([t, tt, summary]) => ({ id: `${content}.${t}`, title: tt, summary })),
})

const m = (slug: string, title: string, topics: [string, string, string][]) =>
  unit('maths', slug, title, topics)
const p = (slug: string, title: string, topics: [string, string, string][]) =>
  unit('physics', slug, title, topics)
const c = (slug: string, title: string, topics: [string, string, string][]) =>
  unit('chemistry', slug, title, topics)
const k = (slug: string, title: string, topics: [string, string, string][]) =>
  unit('cs', slug, title, topics)
const e = (slug: string, title: string, topics: [string, string, string][]) =>
  unit('english', slug, title, topics)

export const SYLLABUS: Record<ContentKey, Unit[]> = {
  maths: [
    m('u-number', 'Number', [
      ['numbers', 'Types of numbers', 'Primes, factors, multiples, rational and irrational numbers.'],
      ['fractions', 'Fractions, decimals and percentages', 'Converting between forms and working with percentage change.'],
      ['standard-form', 'Standard form', 'Writing and calculating with very large and very small numbers.'],
      ['ratio', 'Ratio, rate and proportion', 'Sharing in a ratio, direct and inverse proportion.'],
    ]),
    m('u-algebra', 'Algebra and graphs', [
      ['expressions', 'Expressions and factorising', 'Expanding brackets, factorising and algebraic fractions.'],
      ['quadratics', 'Quadratic equations', 'Factorising, the formula, completing the square and graphs.'],
      ['inequalities', 'Inequalities', 'Solving and representing linear inequalities and regions.'],
      ['sequences', 'Sequences', 'Term-to-term rules and nth term of linear and quadratic sequences.'],
      ['functions', 'Functions', 'Function notation, composite and inverse functions.'],
    ]),
    m('u-geometry', 'Geometry and mensuration', [
      ['angles', 'Angles', 'Parallel lines, polygons and angle reasoning.'],
      ['circle-theorems', 'Circle theorems', 'Angles at the centre, in a semicircle and in cyclic quadrilaterals.'],
      ['similarity', 'Similarity and congruence', 'Scale factors for length, area and volume.'],
      ['mensuration', 'Mensuration', 'Area, volume and surface area of solids and sectors.'],
    ]),
    m('u-trig', 'Trigonometry', [
      ['trigonometry', 'Trigonometry', 'Right-angled triangles, angles of elevation, sine and cosine rules.'],
      ['vectors', 'Vectors and transformations', 'Column vectors, magnitude and geometric transformations.'],
    ]),
    m('u-stats', 'Statistics and probability', [
      ['data', 'Data representation', 'Histograms, cumulative frequency and box plots.'],
      ['averages', 'Averages and spread', 'Mean, median, mode, range and interquartile range.'],
      ['probability', 'Probability', 'Single and combined events, tree diagrams.'],
    ]),
  ],
  physics: [
    p('u-motion', 'Motion, forces and energy', [
      ['motion', 'Motion', 'Speed, velocity, acceleration and motion graphs.'],
      ['forces', 'Forces', 'Resultant force, F = ma, terminal velocity and moments.'],
      ['energy', 'Energy, work and power', 'Energy stores, transfers, efficiency and power.'],
      ['pressure', 'Pressure', 'Pressure in solids, liquids and the atmosphere.'],
    ]),
    p('u-thermal', 'Thermal physics', [
      ['particles', 'Kinetic particle model', 'States of matter and gas pressure in particle terms.'],
      ['thermal', 'Thermal energy transfer', 'Conduction, convection and radiation.'],
    ]),
    p('u-waves', 'Waves', [
      ['waves', 'Wave properties', 'Wavelength, frequency, speed and wave behaviour.'],
      ['light', 'Light and lenses', 'Reflection, refraction, critical angle and thin lenses.'],
    ]),
    p('u-electric', 'Electricity and magnetism', [
      ['electricity', 'Electricity', 'Current, potential difference, resistance and power.'],
      ['circuits', 'Circuits', 'Series and parallel circuits and electrical safety.'],
      ['electromagnetism', 'Electromagnetic effects', 'Motors, generators and transformers.'],
    ]),
    p('u-nuclear', 'Nuclear and space physics', [
      ['radioactivity', 'Radioactivity', 'Alpha, beta, gamma, half-life and safety.'],
      ['space', 'Space physics', 'The Solar System, stars and the Universe.'],
    ]),
  ],
  chemistry: [
    c('u-matter', 'Particles and bonding', [
      ['states', 'States of matter', 'Particle arrangement, diffusion and changes of state.'],
      ['atomic', 'Atomic structure', 'Protons, neutrons, electrons and isotopes.'],
      ['bonding', 'Chemical bonding', 'Ionic, covalent and metallic bonding and structures.'],
    ]),
    c('u-quant', 'Stoichiometry', [
      ['formulae', 'Formulae and equations', 'Writing and balancing chemical equations.'],
      ['moles', 'The mole concept', 'Moles, molar mass, gas volumes and concentration.'],
    ]),
    c('u-change', 'Chemical change', [
      ['electrolysis', 'Electrochemistry', 'Electrolysis of molten and aqueous substances.'],
      ['energetics', 'Chemical energetics', 'Exothermic and endothermic reactions, bond energies.'],
      ['rates', 'Rates of reaction', 'Collision theory, catalysts and measuring rate.'],
      ['acids', 'Acids, bases and salts', 'pH, neutralisation and preparing salts.'],
    ]),
    c('u-inorganic', 'Inorganic chemistry', [
      ['periodic', 'The Periodic Table', 'Group trends and transition elements.'],
      ['metals', 'Metals', 'Reactivity, extraction and corrosion.'],
      ['environment', 'Chemistry of the environment', 'Water, air quality and climate.'],
    ]),
    c('u-organic', 'Organic and practical chemistry', [
      ['organic', 'Organic chemistry', 'Alkanes, alkenes, alcohols, acids and polymers.'],
      ['analysis', 'Experimental techniques', 'Separation methods and identification tests.'],
    ]),
  ],
  cs: [
    k('u-data', 'Data', [
      ['number-systems', 'Number systems', 'Binary, denary, hexadecimal, shifts and two’s complement.'],
      ['representation', 'Text, sound and images', 'Character sets, sampling, resolution and file size.'],
      ['transmission', 'Data transmission', 'Packets, error detection and encryption.'],
    ]),
    k('u-systems', 'Computer systems', [
      ['hardware', 'Hardware', 'The processor, fetch–decode–execute, storage and sensors.'],
      ['software', 'Software', 'Operating systems, interrupts and language translators.'],
      ['internet', 'The internet and security', 'The web, cookies, threats and protections.'],
      ['emerging', 'Automation and AI', 'Automated systems, robotics and artificial intelligence.'],
    ]),
    k('u-programming', 'Algorithms and programming', [
      ['algorithms', 'Algorithm design', 'Searching, sorting, validation and trace tables.'],
      ['programming', 'Programming', 'Variables, selection, iteration, arrays and procedures.'],
      ['databases', 'Databases', 'Fields, primary keys and basic SQL.'],
      ['logic', 'Boolean logic', 'Logic gates, truth tables and logic circuits.'],
    ]),
  ],
  english: [
    e('u-reading', 'Reading', [
      ['comprehension', 'Comprehension', 'Locating and inferring information from a passage.'],
      ['summary', 'Summary writing', 'Selecting points and writing them concisely.'],
      ['language-effects', 'Writer’s effects', 'Explaining how word choice creates meaning.'],
    ]),
    e('u-writing', 'Writing', [
      ['directed', 'Directed writing', 'Writing for a given audience, purpose and form.'],
      ['composition', 'Composition', 'Narrative, descriptive and argumentative writing.'],
      ['accuracy', 'Grammar and accuracy', 'Punctuation, agreement and sentence control.'],
    ]),
  ],
}

const index = new Map<string, Topic & { unitTitle: string; content: ContentKey }>()
for (const [content, units] of Object.entries(SYLLABUS) as [ContentKey, Unit[]][]) {
  for (const u of units) {
    for (const t of u.topics) index.set(t.id, { ...t, unitTitle: u.title, content })
  }
}

export const topicById = (id: string) => index.get(id)
export const topicTitle = (id: string) => index.get(id)?.title ?? 'General'
export const topicsFor = (content: ContentKey | null | undefined): Topic[] =>
  content ? SYLLABUS[content].flatMap((u) => u.topics) : []
