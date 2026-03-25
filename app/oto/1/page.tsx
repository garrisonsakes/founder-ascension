import type { Metadata } from 'next'
import OTOPageTemplate from '@/components/oto/OTOPageTemplate'
import StripeReturnHandler from '@/components/checkout/StripeReturnHandler'
import { PRICES, ROUTES } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'The Bloodwork Decoder · $97 · Founder Ascension',
  robots: { index: false, follow: false },
}

const INCLUDED_ITEMS = [
  { title: 'The 27-Marker Founder Panel: Complete Breakdown', description: 'Every biomarker that matters for a high-output operator. Standard range vs. founder-optimal, side by side. What each marker measures, what drives it off, what the upstream cause actually is, and what moves it back to optimal.' },
  { title: 'The Hidden Cascade Markers Your Doctor Skips', description: 'Fasting insulin (not glucose). HOMA-IR. Homocysteine. Lp(a). Free T3 and reverse T3. SHBG. Ferritin in context. Uric acid. How to order every one of them.' },
  { title: 'Male Hormone Architecture: Complete Breakdown', description: 'Total vs. free testosterone. why a "normal" total T with low free T still means you\'re functionally low. Estradiol in men. DHT. Cortisol pattern across the day. LH and FSH as upstream signals.' },
  { title: 'Metabolic Health Decoded', description: 'Why fasting glucose as a standalone is nearly useless for catching early metabolic dysfunction. The insulin resistance spectrum. ApoB vs. LDL. Triglyceride-to-HDL ratio as the fastest proxy for insulin sensitivity.' },
  { title: 'Inflammation & Recovery Markers', description: 'hs-CRP: what it actually is, what drives it up in founders. IL-6. Ferritin as an inflammation marker vs. iron storage marker. The difference between acute inflammatory response and chronic low-grade inflammation.' },
  { title: 'The Founder Lab Ordering Guide', description: 'Exactly what to order, where, how much it costs without insurance, and which markers you need in the next 30 days vs. which ones can wait. Walk into any lab and get exactly what you need without a referral.' },
  { title: '"My Doctor Said I\'m Fine" Decoder', description: 'What "normal range" statistically means. and why being in the acceptable range for a sick population is not optimal. The specific language that gets you taken seriously instead of dismissed.' },
  { title: 'Pattern Recognition Guide: What Marker Clusters Mean', description: 'The cluster that looks like adrenal dysfunction. The pattern that reveals insulin resistance before glucose moves. The hormone picture that means SHBG is the entire problem. How to look at a full panel and identify the driving mechanism.' },
]

export default function OTO1Page() {
  return (
    <>
      <StripeReturnHandler />
      <OTOPageTemplate
      offerNumber={1}
      tag="OTO 1 · One-Click · Post-Purchase"
      name={'The Bloodwork Decoder:\nRead Your Labs Like a Clinician'}
      sub="27 markers. Founder-optimal ranges. The hidden panels your doctor skips. Pattern recognition for what marker clusters actually mean. The complete framework for interpreting your own biology without a $500 consultation."
      price={PRICES.OTO1.amount}
      priceLabel={PRICES.OTO1.label}
      pageHeadline="Wait, One Thing Before You Go Check Your Results."
      psychNote="Every founder in this funnel has the same scar tissue: they got bloodwork done, their doctor told them everything 'looks normal,' and they walked out still feeling like garbage. This offer is the direct answer to that frustration. It validates what they already suspected (normal ≠ optimal), gives them the framework to actually understand what their labs mean, and removes their dependency on a physician who doesn't understand optimization. The anger at the system does the selling. You just give it direction."
      copyParagraphs={[
        "Have you ever gotten bloodwork done, had your doctor tell you everything looks normal, and walked out of that appointment still feeling like garbage?",
        "Yeah. Every founder I've ever worked with has had that exact experience. And here's the reason it keeps happening.",
        "\"Normal\" on a standard lab panel means you're in the acceptable range for a statistically average American adult. That bar is not high. Fasting insulin of 14? Normal. That's also early insulin resistance already affecting your cognitive output, body composition, and testosterone production. Won't get flagged. Testosterone of 380? Normal. For a 70-year-old. For you, running a company, making high-stakes decisions at 2pm. it's a problem. Also won't get flagged.",
        "The Bloodwork Decoder gives you the complete framework. 27 markers, founder-optimal ranges, the hidden markers most panels skip, the pattern recognition guide that tells you what marker combinations actually mean, and exactly how to order the right tests without needing someone to hold your hand through it.",
        "<em>Your audit shows you the pattern. This tells you what's driving it. One time. $97. This page only.</em>",
      ]}
      includedItems={INCLUDED_ITEMS}
      acceptLabel={`Yes, Add The Bloodwork Decoder To My Order ($97)`}
      declineLabel="No thanks, I'll interpret my labs without a framework"
      acceptRoute={ROUTES.OTO2}
      declineRoute={ROUTES.OTO2}
      productName="FA_Bloodwork_Decoder"
    />
    </>
  )
}
