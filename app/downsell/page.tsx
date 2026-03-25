import type { Metadata } from 'next'
import OTOPageTemplate from '@/components/oto/OTOPageTemplate'
import { PRICES, ROUTES } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'The Hormone Foundation · $67 · Founder Ascension',
  robots: { index: false, follow: false },
}

const INCLUDED_ITEMS = [
  { icon: 'muted' as const, title: 'The Testosterone Optimization System', description: 'Why high-performing founders trend toward low free testosterone specifically (SHBG elevation from chronic cortisol, aromatization from visceral fat, LH suppression from sleep deprivation). Natural optimization stack: zinc 30mg, D3 5,000-10,000 IU, boron 10mg, ashwagandha KSM-66 600mg. TRT decision framework.' },
  { icon: 'muted' as const, title: 'The HPA Axis Protocol. Cortisol Architecture', description: 'The goal isn\'t to lower cortisol. it\'s to restore the pattern. Morning cortisol should spike. Evening cortisol should be near zero. Phosphatidylserine 400mg in the evening, ashwagandha timing, rhodiola rosea in the morning specifically. The adaptogen stack that restores rhythm without blunting the morning response.' },
  { icon: 'muted' as const, title: 'Estrogen Management for Men. The Conversation Nobody\'s Having', description: 'Estradiol in men is not the enemy. you need it for bone density, cognitive function, libido, cardiovascular health. The problem is the ratio. Body composition first, DIM and calcium D-glucarate for estrogen metabolism, the specific E2 lab target, when an aromatase inhibitor is appropriate and when it makes things worse.' },
  { icon: 'muted' as const, title: 'The 6-Week Hormone Reset Protocol', description: 'Week 1: remove the three things actively suppressing your hormones. Week 2: foundation supplementation in, full protocol. Week 3: cortisol rhythm intervention. Week 4: first bloodwork checkpoint. Weeks 5-6: assess response, adjust, decide if you\'re ready for the next layer.' },
]

export default function DownsellPage() {
  return (
    <OTOPageTemplate
      offerNumber="downsell"
      tag="Last Offer · OTO 2 Decline Only · $67"
      name={'The Hormone Foundation:\nTestosterone, Cortisol & The Male Performance Stack'}
      sub="The hormone layer only. The highest single-system ROI available to a founder. If you fix nothing else. fix this."
      price={PRICES.DOWNSELL.amount}
      priceLabel={PRICES.DOWNSELL.label}
      pageHeadline="Alright, You Passed on the Full System. That's Fine. But Before You Go."
      psychNote="They declined $197. almost certainly a price objection, not an interest problem. They're still warm, still engaged, still a buyer sitting on the fence. Give them the single highest-ROI piece at a price that removes the friction completely. Hormones are the thing every founder in this audience already knows they should be paying attention to. $67 for the complete hormone protocol is a no-brainer that captures revenue that would otherwise leave."
      copyParagraphs={[
        "If I could fix one system in your biology and nothing else. one layer, complete focus. it would be your hormonal architecture. Testosterone, cortisol, and estrogen balance. Because these three, when they're off in the specific way they're off in most founders, are the upstream driver of almost every other symptom you're experiencing.",
        "The brain fog. The afternoon crash. The motivation that used to be automatic and now requires effort. The body composition that doesn't respond to training the way it should. The sleep that's technically happening but not actually recovering you. These aren't separate problems. They're the downstream consequences of a hormonal environment that's out of range. and you can fix it in 6 weeks with the right protocol.",
        "<em>That's what this is. The complete hormone protocol. The highest-ROI single system in your biology, for $67. If you leave without this and your hormones are what's driving your symptoms. and they probably are. you're going to spend the next six months doing things that won't move the needle because you skipped the most important layer.</em>",
      ]}
      includedItems={INCLUDED_ITEMS}
      acceptLabel={`Yes, Add The Hormone Foundation ($67)`}
      declineLabel="No thanks, I'll skip the hormone layer"
      acceptRoute={ROUTES.THANK_YOU}
      declineRoute={ROUTES.THANK_YOU}
      productName="FA_Hormone_Foundation"
    />
  )
}
