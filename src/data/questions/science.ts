import { A1, B1, M1, bank } from './helpers'

const p = bank('physics', 'ph')
const c = bank('chemistry', 'ch')
const t = String.raw

export const PHYSICS_QUESTIONS = [
  p.short({
    topic: 'motion', level: 'foundation', skill: 'method', series: 2024,
    stem: 'A cyclist accelerates uniformly from 3.0 m/s to 11.0 m/s in 4.0 s. Calculate the acceleration.',
    unit: 'm/s²',
    points: [
      M1('Uses change in velocity ÷ time', ['11-3', '11.0-3.0', '8/4', '8.0/4.0', '(v-u)/t']),
      A1('2.0 m/s²', ['last:2']),
    ],
    model: t`$a = \dfrac{11.0 - 3.0}{4.0} = 2.0\text{ m/s}^2$.`,
    why: 'Acceleration is the change in velocity each second, not the final velocity divided by time.',
  }),
  p.written({
    topic: 'motion', level: 'standard', skill: 'application', series: 2023,
    stem: 'A train accelerates from rest to 15 m/s in 20 s, travels at 15 m/s for 40 s, then decelerates to rest in 10 s. Use the speed–time graph to calculate the total distance travelled.',
    diagram: 'velocity-time',
    unit: 'm',
    points: [
      M1('Uses the area under the graph', ['area', '150', '1/2*20*15', '0.5*20*15', '1/2x20x15']),
      M1('Adds all three sections: 150 + 600 + 75', ['600'], ['75', '150']),
      A1('825 m', ['825']),
    ],
    model: t`$\tfrac12(20)(15) + (40)(15) + \tfrac12(10)(15) = 825\text{ m}$.`,
    why: 'Distance is the area under a speed–time graph. Split it into two triangles and a rectangle.',
  }),
  p.written({
    topic: 'forces', level: 'challenge', skill: 'explanation', series: 2025,
    stem: 'A skydiver jumps from a stationary balloon. Explain, in terms of forces, why the skydiver reaches a terminal velocity.',
    diagram: 'forces-falling',
    points: [
      B1('At first weight is the larger force, so the skydiver accelerates', ['weight', 'gravity', 'gravitational'], ['accelerat', 'speed up', 'speeds up', 'faster']),
      B1('Air resistance increases as speed increases', ['air resistance', 'drag'], ['increas', 'greater', 'bigger', 'larger', 'more']),
      B1('So the resultant force (and acceleration) decreases', ['resultant', 'net force', 'acceleration'], ['decreas', 'smaller', 'less', 'reduc']),
      B1('When air resistance equals weight there is no resultant force and velocity is constant', ['equal', 'balance'], ['constant', 'no acceleration', 'zero acceleration', 'stops accelerating', 'terminal', 'zero resultant', 'no resultant']),
    ],
    model: 'Initially the only force is weight, so the skydiver accelerates. As speed increases, air resistance increases, so the resultant force and the acceleration decrease. When air resistance equals weight the resultant force is zero and the skydiver falls at a constant terminal velocity.',
    why: 'This is a chain of cause and effect. Examiners look for every link: force, change, effect on the resultant, final state.',
  }),
  p.choice({
    topic: 'forces', level: 'foundation', skill: 'recall', series: 2024,
    stem: 'A resultant force of 12 N acts on a 3.0 kg trolley. What is its acceleration?',
    options: [t`$0.25\text{ m/s}^2$`, t`$4.0\text{ m/s}^2$`, t`$9.0\text{ m/s}^2$`, t`$36\text{ m/s}^2$`],
    correct: 'B',
    why: 'F = ma, so a = F ÷ m = 12 ÷ 3.0.',
  }),
  p.short({
    topic: 'electricity', level: 'foundation', skill: 'method', series: 2023,
    stem: 'A resistor has a potential difference of 9.0 V across it and a current of 0.60 A in it. Calculate its resistance.',
    unit: 'Ω',
    points: [
      M1('Uses R = V ÷ I', ['9/0.6', '9.0/0.60', '9.0/0.6', 'v/i']),
      A1('15 Ω', ['last:15']),
    ],
    model: t`$R = \dfrac{9.0}{0.60} = 15\ \Omega$.`,
    why: 'Resistance is potential difference divided by current.',
  }),
  p.written({
    topic: 'circuits', level: 'challenge', skill: 'application', series: 2024,
    stem: 'Resistors of 4.0 Ω and 12 Ω are connected in parallel across a 6.0 V battery. Calculate the total current from the battery. Show your working.',
    diagram: 'circuit-parallel',
    unit: 'A',
    points: [
      M1('Finds the combined resistance 3.0 Ω, or the branch currents 1.5 A and 0.50 A', ['1/4+1/12', '48/16', 'r=3', '=3ohm', '=3.0ohm', '=1.5', '6/4']),
      M1('Applies I = V ÷ R to the combination, or adds the branch currents', ['6/3', '6.0/3.0', '1.5+0.5', '1.5+0.50', '6/12']),
      A1('2.0 A', ['last:2']),
    ],
    model: t`$I = \dfrac{6.0}{4.0} + \dfrac{6.0}{12} = 1.5 + 0.50 = 2.0\text{ A}$.`,
    why: 'Each parallel branch has the full 6.0 V across it, and the battery supplies the sum of the branch currents.',
  }),
  p.short({
    topic: 'electricity', level: 'standard', skill: 'application', series: 2025,
    stem: 'A 2.2 kW kettle is connected to a 230 V supply. Calculate the current in the kettle.',
    unit: 'A',
    points: [
      M1('Converts to 2200 W and uses I = P ÷ V', ['2200/230', 'p/v']),
      A1('9.6 A', ['last:9.6', 'last:9.57', 'last:9.565']),
    ],
    model: t`$I = \dfrac{2200}{230} = 9.6\text{ A}$.`,
    why: 'Power = voltage × current. Converting kilowatts to watts first avoids an error of a factor of 1000.',
  }),
  p.short({
    topic: 'waves', level: 'foundation', skill: 'method', series: 2023,
    stem: 'A water wave has a frequency of 2.5 Hz and a wavelength of 0.40 m. Calculate its speed.',
    diagram: 'wave',
    unit: 'm/s',
    points: [
      M1('Uses v = fλ', ['2.5*0.4', '2.5x0.4', '0.4*2.5', 'fλ', 'f*λ', 'v=f']),
      A1('1.0 m/s', ['last:1']),
    ],
    model: t`$v = f\lambda = 2.5 \times 0.40 = 1.0\text{ m/s}$.`,
    why: 'Every second, 2.5 waves of length 0.40 m pass a point.',
  }),
  p.written({
    topic: 'thermal', level: 'standard', skill: 'explanation', series: 2024,
    stem: 'A metal spoon and a wooden spoon are in the same room. Explain why the metal spoon feels colder to touch.',
    points: [
      B1('Metal is a good thermal conductor and wood is a poor one', ['conduct']),
      B1('Thermal energy is transferred away from your hand more quickly', ['energy', 'heat'], ['hand', 'skin', 'finger', 'body']),
      B1('Metals have free (delocalised) electrons that carry energy', ['electron']),
    ],
    model: 'Both are at the same temperature, but metal is a much better conductor because its free electrons carry energy through it, so thermal energy leaves your hand faster.',
    why: 'The two spoons are at the same temperature. What differs is the rate of energy transfer from your hand.',
  }),
  p.short({
    topic: 'radioactivity', level: 'standard', skill: 'application', series: 2025,
    stem: 'A radioactive sample has a half-life of 6.0 hours. Its activity is now 800 Bq. Calculate its activity after 24 hours.',
    unit: 'Bq',
    points: [M1('Recognises that 24 hours is 4 half-lives', ['4half', '4 half', 'four half', '24/6', '400']), A1('50 Bq', ['last:50'])],
    model: '24 hours is four half-lives: 800 → 400 → 200 → 100 → 50 Bq.',
    why: 'The activity halves once for every half-life that passes.',
  }),
  p.choice({
    topic: 'energy', level: 'standard', skill: 'application', series: 2023,
    stem: 'A motor lifts a 20 N load through 3.0 m in 4.0 s. What is its useful power output?',
    options: ['15 W', '27 W', '60 W', '240 W'],
    correct: 'A',
    why: 'Work done = 20 × 3.0 = 60 J. Power = 60 ÷ 4.0 = 15 W.',
  }),
  p.short({
    topic: 'pressure', level: 'foundation', skill: 'method', series: 2024,
    stem: 'A box of weight 360 N rests on a face of area 0.45 m². Calculate the pressure it exerts on the floor.',
    unit: 'Pa',
    points: [M1('Uses p = F ÷ A', ['360/0.45', 'f/a']), A1('800 Pa', ['last:800'])],
    model: t`$p = \dfrac{360}{0.45} = 800\text{ Pa}$.`,
    why: 'Pressure is force per unit area, and weight is already a force in newtons.',
  }),
]

export const CHEMISTRY_QUESTIONS = [
  c.short({
    topic: 'moles', level: 'foundation', skill: 'method', series: 2024,
    stem: 'Calculate the number of moles in 11 g of carbon dioxide, CO₂. [Ar: C = 12, O = 16]',
    unit: 'mol',
    points: [M1('Finds Mr of CO₂ = 44', ['44']), A1('0.25 mol', ['last:0.25', '1/4'])],
    model: t`$n = \dfrac{11}{44} = 0.25\text{ mol}$.`,
    why: 'Moles = mass ÷ molar mass.',
  }),
  c.written({
    topic: 'moles', level: 'challenge', skill: 'application', series: 2025,
    stem: 'Magnesium reacts with acid: Mg + 2HCl → MgCl₂ + H₂. Calculate the volume of hydrogen, measured at r.t.p., produced from 4.8 g of magnesium. [Ar: Mg = 24. One mole of gas occupies 24 dm³ at r.t.p.]',
    unit: 'dm³',
    points: [
      M1('Moles of Mg = 4.8 ÷ 24 = 0.20', ['4.8/24', '0.2', '0.20']),
      M1('Uses the 1 : 1 ratio to give 0.20 mol of H₂', ['1:1', 'one to one', 'mol h2', 'mol of h2', '0.2 mol', '0.2*24', '0.20*24', '0.2x24']),
      A1('4.8 dm³', ['last:4.8', 'last:4800']),
    ],
    model: t`$n(\text{Mg}) = 0.20 = n(\text{H}_2)$, so $V = 0.20 \times 24 = 4.8\text{ dm}^3$.`,
    why: 'Go through moles: mass → moles of Mg → moles of H₂ from the equation → volume.',
  }),
  c.short({
    topic: 'moles', level: 'standard', skill: 'method', series: 2023,
    stem: 'Calculate the number of moles of sodium hydroxide in 25.0 cm³ of a 0.100 mol/dm³ solution.',
    unit: 'mol',
    points: [
      M1('Converts to dm³ and multiplies by concentration', ['25/1000', '0.025', '25*0.1', '25.0/1000']),
      A1('0.00250 mol', ['last:0.0025', '2.5*10^-3', '2.5x10^-3']),
    ],
    model: t`$n = \dfrac{25.0}{1000} \times 0.100 = 0.00250\text{ mol}$.`,
    why: 'Concentration is per dm³, so the volume must be in dm³ too.',
  }),
  c.written({
    topic: 'bonding', level: 'standard', skill: 'explanation', series: 2024,
    stem: 'Explain why sodium chloride conducts electricity when molten but not when solid.',
    points: [
      B1('Sodium chloride is made of ions', ['ion']),
      B1('In the solid the ions are held in fixed positions in a lattice', ['fixed', 'cannot move', "can't move", 'not free', 'lattice', 'held']),
      B1('When molten the ions are free to move and carry charge', ['free to move', 'mobile', 'can move', 'move freely', 'ions move', 'able to move']),
    ],
    model: 'It contains ions. In the solid they are held in a lattice and cannot move; when molten they are free to move and carry charge.',
    why: 'Conduction in ionic compounds is by ions, not electrons. Saying “electrons move” loses the mark.',
  }),
  c.choice({
    topic: 'acids', level: 'foundation', skill: 'recall', series: 2023,
    stem: 'Which pH value describes a strongly alkaline solution?',
    options: ['1', '5', '7', '13'],
    correct: 'D',
    why: 'pH 7 is neutral; the further above 7, the more alkaline.',
  }),
  c.written({
    topic: 'acids', level: 'challenge', skill: 'method', series: 2025,
    stem: 'Describe how to prepare pure, dry crystals of copper(II) sulfate from copper(II) oxide and dilute sulfuric acid.',
    points: [
      B1('Add copper(II) oxide to warm acid until no more reacts (excess)', ['excess', 'no more dissolves', 'until no more', 'stops dissolving', 'no more reacts']),
      B1('Filter to remove the unreacted solid', ['filter', 'filtration']),
      B1('Heat the filtrate to the crystallisation point and leave to cool', ['crystal', 'saturat', 'evaporat']),
      B1('Dry the crystals between filter papers or in a warm place', ['dry', 'filter paper', 'warm place']),
    ],
    model: 'Warm the acid and add copper(II) oxide until it is in excess. Filter. Heat the filtrate until crystals start to form, cool, then filter off the crystals and dry them between filter papers.',
    why: 'Practical descriptions are marked step by step, and the reason for excess is that no acid should be left over.',
  }),
  c.written({
    topic: 'electrolysis', level: 'standard', skill: 'recall', series: 2024,
    stem: 'Molten lead(II) bromide is electrolysed using inert electrodes. State the product formed at each electrode.',
    diagram: 'electrolysis',
    points: [
      B1('Lead at the cathode (negative electrode)', ['lead'], ['cathode', 'negative']),
      B1('Bromine at the anode (positive electrode)', ['bromine'], ['anode', 'positive']),
    ],
    model: 'Lead forms at the cathode and bromine at the anode.',
    why: 'Positive metal ions travel to the negative electrode; negative ions travel to the positive electrode.',
  }),
  c.written({
    topic: 'rates', level: 'standard', skill: 'explanation', series: 2023,
    stem: 'Explain, using collision theory, why increasing the temperature increases the rate of a reaction.',
    points: [
      B1('Particles have more kinetic energy and move faster', ['faster', 'kinetic energy', 'more energy']),
      B1('So collisions happen more frequently', ['collision', 'collide'], ['more often', 'more frequent', 'frequen', 'per second', 'per unit time']),
      B1('A greater proportion of collisions have at least the activation energy', ['activation energy']),
    ],
    model: 'Particles move faster, so they collide more often, and more of the collisions have at least the activation energy.',
    why: '“More collisions” is not enough. Say more collisions per unit time, and mention activation energy.',
  }),
  c.choice({
    topic: 'organic', level: 'foundation', skill: 'recall', series: 2025,
    stem: 'Which observation shows that a hydrocarbon is an alkene?',
    options: ['It turns limewater milky', 'It decolourises aqueous bromine', 'It relights a glowing splint', 'It turns damp red litmus blue'],
    correct: 'B',
    why: 'The carbon–carbon double bond reacts with bromine, so the orange colour disappears.',
  }),
  c.written({
    topic: 'atomic', level: 'foundation', skill: 'recall', series: 2024,
    stem: 'An atom of aluminium has proton number 13 and nucleon number 27. State the number of electrons and the number of neutrons in this atom.',
    points: [
      B1('13 electrons', ['13 electron', 'electrons=13', 'electrons: 13', 'electrons 13', '13e']),
      B1('14 neutrons', ['14 neutron', 'neutrons=14', 'neutrons: 14', 'neutrons 14', '14n']),
    ],
    model: '13 electrons and 14 neutrons.',
    why: 'A neutral atom has as many electrons as protons. Neutrons = nucleon number − proton number.',
  }),
  c.choice({
    topic: 'metals', level: 'standard', skill: 'recall', series: 2023,
    stem: 'Which metal is extracted from its ore by electrolysis rather than by heating with carbon?',
    options: ['Copper', 'Iron', 'Zinc', 'Aluminium'],
    correct: 'D',
    why: 'Aluminium is more reactive than carbon, so carbon cannot remove the oxygen from aluminium oxide.',
  }),
  c.written({
    topic: 'energetics', level: 'challenge', skill: 'application', series: 2025,
    stem: 'For the reaction 2H₂ + O₂ → 2H₂O, calculate the overall energy change. Bond energies in kJ/mol: H–H 436, O=O 498, O–H 464.',
    unit: 'kJ/mol',
    points: [
      M1('Energy to break bonds = 2(436) + 498 = 1370', ['1370']),
      M1('Energy released forming bonds = 4(464) = 1856', ['1856']),
      A1('−486 kJ (exothermic)', ['-486']),
    ],
    model: t`$1370 - 1856 = -486\text{ kJ}$.`,
    why: 'Breaking bonds takes energy in; making bonds gives energy out. A negative answer means the reaction is exothermic.',
  }),
]
