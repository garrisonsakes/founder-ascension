/**
 * Indoctrination sequence definitions — pre-call and post-call nurture emails.
 * These are warm sequences sent via Resend (not Instantly) to booked leads.
 */

export interface IndoctrinationStep {
  delay_hours: number
  subject: string
  template_key: string
  purpose: string
}

// ── Pre-Call Indoctrination (after booking, before the diagnostic call) ──────

export const PRE_CALL_SEQUENCE: IndoctrinationStep[] = [
  {
    delay_hours: 0, // Immediately on booking
    subject: 'Your Biological Audit Call is Confirmed',
    template_key: 'pre_call_confirmation',
    purpose: 'Confirm booking, set expectations, build anticipation',
  },
  {
    delay_hours: 12, // 12 hours after booking
    subject: 'What 8-Figure Founders Discovered About Their Biology',
    template_key: 'pre_call_case_study',
    purpose: 'Social proof — case study of founder transformation',
  },
  {
    delay_hours: 36, // 1.5 days after booking
    subject: 'The Hidden Cost of Running on Empty',
    template_key: 'pre_call_pain_amplify',
    purpose: 'Amplify pain — what happens if they do nothing',
  },
  {
    delay_hours: 60, // 2.5 days before call (assumes 3-day booking window)
    subject: '3 Things to Prepare Before Your Audit Call',
    template_key: 'pre_call_prep',
    purpose: 'Practical prep — increases show rate and investment in process',
  },
  {
    delay_hours: -2, // 2 hours BEFORE the call (calculated from call time)
    subject: 'Your Call is in 2 Hours — Quick Reminder',
    template_key: 'pre_call_reminder',
    purpose: 'Show rate maximizer — reminder with energy/excitement',
  },
]

// ── Post-Call Indoctrination (after the diagnostic call) ────────────────────

export const POST_CALL_SEQUENCE: IndoctrinationStep[] = [
  {
    delay_hours: 1, // 1 hour after call ends
    subject: 'Your Biological Audit Summary',
    template_key: 'post_call_summary',
    purpose: 'Recap key findings, reinforce urgency, link to next step',
  },
  {
    delay_hours: 24, // Day 1 after call
    subject: 'The Science Behind What We Found',
    template_key: 'post_call_science',
    purpose: 'Education — deepen understanding of their specific results',
  },
  {
    delay_hours: 48, // Day 2 after call
    subject: 'What Happens in the First 30 Days',
    template_key: 'post_call_transformation',
    purpose: 'Paint the picture — what optimization looks like in practice',
  },
  {
    delay_hours: 72, // Day 3 after call
    subject: '{{firstName}}, Quick Question About Your Decision',
    template_key: 'post_call_objection_handle',
    purpose: 'Overcome objections — address common hesitations directly',
  },
  {
    delay_hours: 120, // Day 5 after call
    subject: 'Last Chance: Your Custom Protocol Expires Friday',
    template_key: 'post_call_urgency',
    purpose: 'Urgency — time-limited offer creates decision pressure',
  },
  {
    delay_hours: 168, // Day 7 after call
    subject: 'No Hard Feelings — But Read This Before You Decide',
    template_key: 'post_call_breakup',
    purpose: 'Breakup email — final attempt with loss aversion',
  },
]

// ── Pre-Call Email Templates ────────────────────────────────────────────────

export const PRE_CALL_TEMPLATES: Record<string, { subject: string; body: string }> = {
  pre_call_confirmation: {
    subject: 'Your Biological Audit Call is Confirmed',
    body: `{{firstName}},

Your diagnostic call is locked in. Here's what to expect:

We're going to map exactly what's happening inside your body that's causing the performance gaps you're feeling — the energy dips, the brain fog, the sleep issues that no amount of discipline can fix.

This isn't a generic health screening. We're looking at the specific biomarkers that 7-9 figure founders consistently optimize wrong.

**Your call details:**
- Date: {{call_date}}
- Duration: 45 minutes
- Format: Video call

Come ready to be honest about what you're experiencing. The more direct you are, the more precise your protocol will be.

Talk soon,
The Founder Ascension Team`,
  },

  pre_call_case_study: {
    subject: 'What 8-Figure Founders Discovered About Their Biology',
    body: `{{firstName}},

Quick story before your call.

Last quarter, a SaaS founder doing $12M/year came to us convinced his afternoon crashes were "just stress." His cortisol panel told a different story — his HPA axis was running on fumes.

Within 6 weeks of his custom protocol, his deep sleep doubled. His 2-4pm productivity window — the one he'd written off entirely — came back.

His words: "I didn't realize how much capacity I'd lost until I got it back."

That's what we're looking for on your call. The specific biological bottlenecks that are silently capping your output.

See you soon,
The Founder Ascension Team`,
  },

  pre_call_pain_amplify: {
    subject: 'The Hidden Cost of Running on Empty',
    body: `{{firstName}},

Here's what most founders don't calculate:

Every day you operate at 70% cognitive capacity, you're making decisions worth millions with a brain that's biochemically compromised.

The fog isn't discipline. The crashes aren't weakness. The sleep issues aren't "just part of building."

They're symptoms of specific, measurable, fixable biological dysfunction.

The founders who figure this out don't just feel better — they make better decisions, close bigger deals, and build faster. Because biology is the ultimate leverage point.

That's exactly what we're digging into on your call.

The Founder Ascension Team`,
  },

  pre_call_prep: {
    subject: '3 Things to Prepare Before Your Audit Call',
    body: `{{firstName}},

Your call is coming up. To make it maximally useful:

**1. Note your top 3 performance complaints**
Energy crashes? Brain fog windows? Sleep quality? Be specific about when and how often.

**2. List any supplements/medications you're currently taking**
We need to know what's already in the stack so we don't duplicate or contradict.

**3. Think about your non-negotiable schedule**
When do you need peak performance? Board meetings, investor calls, deep work blocks. We design protocols around YOUR schedule.

That's it. Show up with those three things and we'll make the most of every minute.

See you soon,
The Founder Ascension Team`,
  },

  pre_call_reminder: {
    subject: 'Your Call is in 2 Hours — Quick Reminder',
    body: `{{firstName}},

Your Biological Audit call is in 2 hours.

Join here: {{calendar_link}}

Come with your top 3 performance complaints and we'll map exactly what's driving them.

Talk soon.`,
  },
}

// ── Post-Call Email Templates ───────────────────────────────────────────────

export const POST_CALL_TEMPLATES: Record<string, { subject: string; body: string }> = {
  post_call_summary: {
    subject: 'Your Biological Audit Summary',
    body: `{{firstName}},

Great connecting today. Here's a summary of what we found:

**Key Findings:**
{{audit_findings}}

**Recommended Protocol:**
{{protocol_summary}}

**Next Step:**
{{next_step_cta}}

The window to start your protocol at the diagnostic rate closes in 5 days. After that, it reverts to standard pricing.

If you have questions before then, reply to this email directly.

The Founder Ascension Team`,
  },

  post_call_science: {
    subject: 'The Science Behind What We Found',
    body: `{{firstName}},

Yesterday we identified some specific markers worth understanding deeper.

The relationship between {{primary_biomarker}} and cognitive performance is well-documented — but what most founders miss is that optimizing it isn't about supplements alone. It's about the specific timing and combination that matches YOUR biology.

That's why generic "health optimization" programs fail. They're built for averages. Your protocol is built for your data.

The protocol we discussed addresses this with a precision approach that most founders see results from within 3-4 weeks.

Ready to start? {{next_step_cta}}

The Founder Ascension Team`,
  },

  post_call_transformation: {
    subject: 'What Happens in the First 30 Days',
    body: `{{firstName}},

Here's what the first 30 days typically look like for founders on a custom protocol:

**Week 1-2:** Sleep architecture starts shifting. You'll notice you're waking up more rested, not just sleeping longer.

**Week 2-3:** The afternoon energy dip starts shrinking. Your sustained focus window extends.

**Week 3-4:** Cognitive clarity sharpens. Decision fatigue decreases. You start noticing capacity you forgot you had.

**Month 2+:** Compounding effects. Better sleep → better hormones → better energy → better decisions → better outcomes.

This isn't hypothetical. It's the documented pattern across hundreds of founders.

Your protocol is ready. {{next_step_cta}}

The Founder Ascension Team`,
  },

  post_call_objection_handle: {
    subject: '{{firstName}}, Quick Question About Your Decision',
    body: `{{firstName}},

I wanted to check in. After our call, most founders land in one of three places:

**"I'm ready, let's go"** → Great. {{next_step_cta}}

**"I need to think about it"** → Totally fair. But consider: every week you wait is another week operating below your biological potential. The data doesn't change — only the timeline does.

**"Is this really going to work for me?"** → Your biomarkers don't lie. What we found on your call isn't going to fix itself. The question isn't whether optimization works — it's how long you want to wait.

Which camp are you in? Reply and let me know.

The Founder Ascension Team`,
  },

  post_call_urgency: {
    subject: 'Last Chance: Your Custom Protocol Expires Friday',
    body: `{{firstName}},

Your custom protocol from our diagnostic call expires this Friday.

After that:
- The diagnostic pricing resets to standard rates
- Your biomarker data becomes less actionable (biology shifts month to month)
- You'll need a new assessment before we can build a protocol

I'm not trying to pressure you. But I also don't want you to look back in 6 months, still dealing with the same crashes and fog, wishing you'd started when the protocol was fresh.

Your call: {{next_step_cta}}

The Founder Ascension Team`,
  },

  post_call_breakup: {
    subject: 'No Hard Feelings — But Read This Before You Decide',
    body: `{{firstName}},

This is my last email about your biological audit.

I get it — timing, budget, priorities. No judgment.

But I want to leave you with this: the performance ceiling you're hitting right now? It's not a willpower problem. It's a biology problem. And biology doesn't negotiate.

The founders who optimize early don't just perform better — they buy back years of capacity that most people quietly lose.

If you ever want to revisit this, reply to this email. Your data is on file.

Wishing you the best either way,
The Founder Ascension Team`,
  },
}
