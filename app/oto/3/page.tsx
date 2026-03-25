import type { Metadata } from 'next'
import OTOPageTemplate from '@/components/oto/OTOPageTemplate'
import { PRICES, ROUTES } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'The Protocol Vault · $297 · Founder Ascension',
  robots: { index: false, follow: false },
}

const INCLUDED_ITEMS = [
  { icon: 'gold' as const, title: 'The 12-Month Optimization Roadmap', description: 'The exact sequence Garrison uses with $30K clients. Q1: metabolic foundation repair. Q2: hormonal architecture build. Q3: cognitive and recovery stack. Q4: compound layer and maintenance protocol. Month-by-month structure with decision points and adjustment triggers built in.' },
  { icon: 'gold' as const, title: 'The Annual Bloodwork Sequence', description: 'Four strategic lab panels across the year. what to test at each checkpoint, what you\'re looking for, what changes mean, and the exact protocol adjustments each result triggers. Not a one-time bloodwork guide. a longitudinal optimization system.' },
  { icon: 'gold' as const, title: 'The Complete Compound Library', description: 'Every compound Garrison has worked with across 200+ founders. Full mechanism, clinical dosing range, timing protocols, what to stack, what not to combine, and the specific decision framework for determining if and when you\'re ready for each layer.' },
  { icon: 'gold' as const, title: 'Emergency Repair Protocols', description: 'Acute cortisol crash. Testosterone tank post-travel or post-illness. HRV collapse during high-stress quarters. These are the interventions for when your baseline breaks down and you need rapid restoration. not optimization, recovery.' },
  { icon: 'gold' as const, title: 'Three Founder Case Studies. Full Breakdown', description: 'Three real client profiles, anonymized: the $8M founder with undiagnosed HPA axis dysfunction, the 9-figure operator whose testosterone crash cost him a critical acquisition, and the 3x founder who\'d tried everything until we fixed the metabolic layer first. Before → after metrics, full protocol, exact outcomes.' },
  { icon: 'gold' as const, title: 'The Archetype-Specific Target Sheet', description: 'Not generic optimal ranges. the specific lab targets for your archetype. The Depleted Driver\'s cortisol rhythm looks different from the Foggy Operator\'s. Your targets, your ranges, your specific biomarker priorities. Tailored to the pattern your audit identified.' },
]

export default function OTO3Page() {
  return (
    <OTOPageTemplate
      offerNumber={3}
      tag="Last Chance · One-Time · After OTO 2 · $297"
      name={'The Protocol Vault:\nGarrison\'s Complete Implementation Library'}
      sub="The exact 12-month roadmap. Case studies from $30K clients. The complete compound library. The annual bloodwork sequence. The archetype-specific target sheet. Everything required to actually execute. not just understand."
      price={PRICES.OTO3.amount}
      priceLabel={PRICES.OTO3.label}
      pageHeadline="Before You Access Your Results, One Final Addition."
      psychNote="Every buyer who makes it to OTO 3 has shown they're serious about implementation. The conversion trigger here isn't information. they have the Biological OS. It's the gap between knowing the system and having the actual roadmap to execute it. The case studies provide social proof. The 12-month roadmap is the implementation bridge. The compound library reduces risk (they won't start wrong). The archetype-specific targets make it feel custom. because it is. $297 is the price of certainty about exactly what to do and when to do it. For this buyer, at this stage of the funnel, it's a no-brainer."
      copyParagraphs={[
        "Here's the pattern I see with every founder who buys the Biological OS and stops there: they understand the architecture. They know the stack order. They have the framework. And then they stall. because knowing what to do and having a concrete 12-month map of exactly how to execute it are two completely different things.",
        "The Biological OS is the operating system. The Protocol Vault is the implementation guide. It's everything I build for clients who pay $30K/year. the complete roadmap, the compound library with every decision framework, the four-panel bloodwork sequence, the archetype-specific targets, and three real founder case studies showing what this actually looks like in practice.",
        "<em>This is the last time you'll see this offer. One time, this page only. $297 for the complete implementation layer. If you've come this far, you already know you're serious about addressing this. The only question is whether you do it with a map or without one.</em>",
      ]}
      includedItems={INCLUDED_ITEMS}
      acceptLabel={`Yes, Add The Protocol Vault To My Order ($297)`}
      declineLabel="No thanks, I'll build my own 12-month plan"
      acceptRoute={ROUTES.THANK_YOU}
      declineRoute={ROUTES.DOWNSELL}
      productName="FA_Protocol_Vault"
    />
  )
}
