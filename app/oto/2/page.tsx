import type { Metadata } from 'next'
import OTOPageTemplate from '@/components/oto/OTOPageTemplate'
import { PRICES, ROUTES } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'The Biological OS · $197 · Founder Ascension',
  robots: { index: false, follow: false },
}

const INCLUDED_ITEMS = [
  { icon: 'purple' as const, title: 'The Biological OS. Master Architecture', description: 'The complete hierarchy: why metabolic health is the non-negotiable foundation and what happens at the cellular level when you try to optimize hormones on top of unaddressed insulin resistance. Why the stack order determines the outcome.' },
  { icon: 'purple' as const, title: 'Hormone Optimization. Complete System', description: 'TRT decision framework: who\'s ready, who isn\'t yet, what to exhaust first. For founders not on TRT: the natural optimization stack. For founders on TRT: estrogen management, hematocrit monitoring, HCG. Thyroid and growth hormone secretagogues.' },
  { icon: 'purple' as const, title: 'Advanced Peptide Protocol Library', description: 'BPC-157: systemic vs. targeted application, subcutaneous vs. oral. TB-500: tissue remodeling. Retatrutide: triple agonist mechanism (GLP-1, GIP, glucagon), dosing escalation. MOTS-c and SS-31: mitochondrial performance compounds.' },
  { icon: 'purple' as const, title: 'Metabolic Health Intervention Protocol', description: 'Three-phase approach: remove what\'s actively damaging, fix what\'s structurally broken (Zone 2 cardio 4-5x/week for mitochondrial density and insulin sensitivity), then compound on a fixed foundation. The nutrition architecture.' },
  { icon: 'purple' as const, title: 'Sleep Architecture Protocol', description: 'Magnesium glycinate 400mg, L-theanine 200mg, phosphatidylserine 400mg, melatonin at 0.3mg (the physiological dose). Temperature: 65-68°F. Light exposure Kelvin cutoff. Four-week reset protocol.' },
  { icon: 'purple' as const, title: 'Cognitive Performance Stack', description: 'Alpha-GPC timing relative to cognitive work. Lion\'s mane: what the research actually supports. Methylene blue: the cognitive dose, what not to combine. Nicotine: the neuroprotective dose. Modafinil decision framework.' },
  { icon: 'purple' as const, title: 'Environmental Toxin Protocol', description: 'PFAS, BPA/BPS, phthalates, heavy metals, mycotoxins. Hair tissue mineral analysis. Sauna protocol (infrared vs. traditional). The specific removals that move the needle fastest.' },
  { icon: 'purple' as const, title: 'The 90-Day Sequenced Implementation Map', description: 'Days 1-30: foundation only. Days 31-60: first compound layer. Days 61-90: second layer, lab checkpoint at day 45, protocol adjustment. What "it\'s working" looks like before labs come back.' },
]

export default function OTO2Page() {
  return (
    <OTOPageTemplate
      offerNumber={2}
      tag="OTO 2 · One-Click · After OTO 1 · Launch $197"
      name={'The Biological OS:\nThe Complete Founder Optimization System'}
      sub="Hormones. Peptides. Metabolics. Sleep architecture. Cognitive performance. Environmental variables. The full operating system. not a guide, a system. with the sequenced 90-day implementation map to actually execute it."
      price={PRICES.OTO2.amount}
      priceLabel={PRICES.OTO2.label}
      pageHeadline="Here's What Most People Get Wrong About Optimization."
      psychNote="The buyer who makes it to OTO 2 is fully committed. They've bought the audit, the bump, and OTO 1. They're not curious. they're building something. This offer gives them the complete system that all prior pieces fit into. The keyword is system. Everything before this was components. This is the integrated operating system that shows how everything connects, in what order, why the sequence determines the outcome. It also does the heaviest pre-sell work for the diagnostic call. they'll read this and realize they want expert calibration of their specific protocol. The $197 makes the $2,500 call feel like the logical next step, not a leap."
      copyParagraphs={[
        "They treat their biology like a checklist. Take this peptide. Fix this hormone. Add this supplement. Wonder why nothing's actually moving. Do more. Still plateaued. Do something different. Same result.",
        "Your biology isn't a checklist. It's a system. And systems have a hierarchy. a specific order in which things need to happen for the whole thing to work. Get the order wrong and you're not just leaving results on the table. You're actively wasting money on compounds that can't do what they're supposed to do because the foundation they require isn't there yet.",
        "I've worked with founders spending $2,000 a month on peptides and supplements, with testosterone that looked great on paper, still foggy, still tired, still operating at 60%. because nobody fixed the metabolic dysfunction upstream. You can't optimize hormones on top of insulin resistance. The downstream doesn't work when the upstream is broken. That's not an opinion. That's how the system operates.",
        "The Biological OS is the complete system. Every protocol, every compound, every mechanism explained the way I actually explain it. Plus the 90-day implementation map that tells you exactly what to do in what order. because knowing everything doesn't help you if you don't know where to start.",
        "<em>$197. One time. This page only. And if you go through this and want someone to calibrate it specifically to your labs and biology. that's exactly what the diagnostic call is for.</em>",
      ]}
      includedItems={INCLUDED_ITEMS}
      acceptLabel={`Yes, Add The Biological OS To My Order ($197)`}
      declineLabel="No thanks, I'll figure out the protocol sequence myself"
      acceptRoute={ROUTES.OTO3}
      declineRoute={ROUTES.OTO3}
      productName="FA_Biological_OS"
    />
  )
}
