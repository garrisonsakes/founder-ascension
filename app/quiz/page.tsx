'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

const MoleculeBackground = dynamic(() => import('@/components/quiz/MoleculeBackground'), {
  ssr: false,
  loading: () => null,
})
import { QUIZ_QUESTIONS, EMAIL_QUESTION } from '@/lib/quiz-data'
import {
  initScores, addScores, determineWinner,
  saveSession, loadSession,
  type ScoreMap,
} from '@/lib/scoring'
import { ROUTES } from '@/lib/constants'
import { pixelQuizStart, pixelQuizQuestion, pixelQuizComplete, pixelLead } from '@/lib/pixel'
import { logStep, captureAttribution } from '@/lib/analytics'

// ── Clean crossfade between questions
const screenVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
}

export default function QuizPage() {
  const router = useRouter()
  const [currentQ, setCurrentQ] = useState(0)      // 0-8 = questions, 9 = email
  const [scores, setScores] = useState<ScoreMap>(initScores)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [q9Tag, setQ9Tag] = useState<string| null>(null)
  const [selectedOption, setSelectedOption] = useState<string| null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)

  // Email capture state
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState('')

  // Restore session if user navigates back
  useEffect(() => {
    const session = loadSession()
    if (session?.answers) {
      setAnswers(session.answers)
      setScores(session.scores || initScores())
      setQ9Tag(session.q9Tag || null)
      setFirstName(session.firstName || '')
      setEmail(session.email || '')
    }
    captureAttribution()
    logStep('quiz_start')
    pixelQuizStart()
    // Prefetch processing so it loads instantly on quiz complete
    router.prefetch(ROUTES.PROCESSING)
  }, [router])

  const totalQuestions = QUIZ_QUESTIONS.length + 1  // 10 including email
  const progress = ((currentQ + 1) / totalQuestions) * 100

  const handleOptionSelect = useCallback((optionId: string, optionScores: Partial<ScoreMap>, tag?: string) => {
    if (isTransitioning) return
    setSelectedOption(optionId)
    setIsTransitioning(true)

    // Brief highlight then advance — feels instant but shows selection
    setTimeout(() => {
      const question = QUIZ_QUESTIONS[currentQ]
      const newScores = addScores(scores, optionScores)
      const newAnswers = { ...answers, [question.id]: optionId }

      if (tag) setQ9Tag(tag)
      setScores(newScores)
      setAnswers(newAnswers)

      saveSession({ scores: newScores, answers: newAnswers, q9Tag: tag || q9Tag })
      logStep(`quiz_q${currentQ + 1}`, { optionId, questionId: question.id })
      pixelQuizQuestion(currentQ + 1)

      setSelectedOption(null)
      setCurrentQ(prev => prev + 1)
      setIsTransitioning(false)
    }, 200)
  }, [currentQ, scores, answers, q9Tag, isTransitioning])

  const handleBack = () => {
    if (currentQ === 0) return
    setCurrentQ(prev => prev - 1)
    setSelectedOption(null)
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName.trim() || !email.trim()) return
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    const winner = determineWinner(scores)

    // Save complete session
    saveSession({
      scores,
      winner,
      answers,
      q9Tag,
      firstName: firstName.trim(),
      email: email.trim(),
      startedAt: Date.now(),
    })

    // POST to API. non-blocking
    fetch('/api/quiz/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, email, scores, winner, q9Tag, answers }),
    }).catch(() => {})

    pixelLead({ source: 'quiz_email_capture' }) // Lead event at email capture. clean signal
    pixelQuizComplete(winner)
    logStep('quiz_complete', { archetype: winner, firstName: firstName.trim() })

    router.push(ROUTES.PROCESSING)
  }

  const question = currentQ < QUIZ_QUESTIONS.length ? QUIZ_QUESTIONS[currentQ] : null
  const isEmailStep = currentQ === QUIZ_QUESTIONS.length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

      {/* ── 3D Molecule background — floating molecular structures, always behind content ── */}
      <MoleculeBackground />

      {/* All quiz content sits above molecules */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>

      {/* ── TOP PROGRESS BAR ── */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100 }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Quiz progress: ${Math.round(progress)}%`}
      >
        <div className="progress-track" style={{ borderRadius: 0 }}>
          <motion.div
            className="progress-fill"
            style={{ borderRadius: 0 }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* ── HEADER ── */}
      <div style={{
        padding: '24px 16px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 3,
        flexWrap: 'wrap',
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 24, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
        <div className="quiz-step-counter" style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', color: 'var(--text-faint)', textTransform: 'uppercase' }}>
          {currentQ + 1}/{totalQuestions}
        </div>
        {currentQ > 0 && (
          <button onClick={handleBack} className="btn-ghost" style={{ fontSize: 10 }}>
            ← Back
          </button>
        )}
      </div>

      {/* Curtain removed — clean crossfade instead */}

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 680 }}>
          <AnimatePresence mode="wait">
            {!isEmailStep && question && (
              <motion.div
                key={currentQ}
                variants={screenVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: 'easeInOut' }}
              >
                {/* Category label */}
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  color: 'var(--gold)',
                  textTransform: 'uppercase',
                  marginBottom: 20,
                }}>
                  {question.category}
                </div>

                {/* Question */}
                <h1 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(26px, 5vw, 42px)',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  lineHeight: 1.2,
                  marginBottom: 10,
                }}>
                  {question.question}
                </h1>
                <p style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.05em',
                  marginBottom: 32,
                }}>
                  {question.subtitle}
                </p>

                {/* Answer options */}
                <div role="radiogroup" aria-label={question.question} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {question.options.map((opt, i) => (
                    <motion.button
                      key={opt.id}
                      role="radio"
                      aria-checked={selectedOption === opt.id}
                      className={`answer-card ${selectedOption === opt.id ? 'selected' : ''}`}
                      onClick={() => handleOptionSelect(opt.id, opt.scores, opt.q9Tag)}
                      disabled={isTransitioning}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.2 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                        <span style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 10,
                          color: selectedOption === opt.id ? 'var(--gold)' : 'var(--text-faint)',
                          letterSpacing: '0.1em',
                          flexShrink: 0,
                          marginTop: 1,
                          transition: 'color 0.15s',
                        }}>
                          {opt.id.toUpperCase()}
                        </span>
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: 14,
                          color: selectedOption === opt.id ? 'var(--text-primary)' : 'var(--text-body)',
                          lineHeight: 1.55,
                          transition: 'color 0.15s',
                        }}>
                          {opt.text}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── EMAIL CAPTURE (Q10) ── */}
            {isEmailStep && (
              <motion.div
                key="email"
                variants={screenVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: 'easeInOut' }}
              >
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.28em',
                  color: 'var(--gold)',
                  textTransform: 'uppercase',
                  marginBottom: 20,
                  opacity: 0.7,
                }}>
                  // {EMAIL_QUESTION.category}
                </div>

                <h1 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(26px, 5vw, 42px)',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  lineHeight: 1.2,
                  marginBottom: 10,
                }}>
                  {EMAIL_QUESTION.question}
                </h1>
                <p style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.05em',
                  marginBottom: 32,
                }}>
                  {EMAIL_QUESTION.subtitle}
                </p>

                <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <input
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setEmailError('') }}
                    required
                    style={inputStyle}
                  />
                  {emailError && (
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#FF7070', marginTop: -4 }}>
                      {emailError}
                    </p>
                  )}

                  <motion.button
                    type="submit"
                    className="btn-gold btn-gold-lg"
                    style={{ marginTop: 8, width: '100%', justifyContent: 'center' }}
                    disabled={submitting || !firstName || !email}
                    whileTap={{ scale: 0.98 }}
                  >
                    {submitting ? (
                      <>
                        <span style={{ opacity: 0.7 }}>Analyzing</span>
                        <AnalyzingDots />
                      </>
                    ) : (
                      'Reveal My Profile →'
                    )}
                  </motion.button>

                  <p style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    color: 'var(--text-faint)',
                    textAlign: 'center',
                    letterSpacing: '0.08em',
                    marginTop: 4,
                  }}>
                    Private · Instant Access · No phone required
                  </p>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Background radial */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(59,130,246,0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />
      </div>{/* close z-index wrapper */}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(20,40,65,0.5)',
  border: '1px solid var(--border-glass)',
  borderRadius: 8,
  padding: '14px 18px',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)',
  fontSize: 16,  // 16px min prevents iOS zoom-on-focus
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

function AnalyzingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 3, marginLeft: 4 }}>
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.9, delay: i * 0.2, repeat: Infinity }}
          style={{ display: 'inline-block', width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.9)' }}
        />
      ))}
    </span>
  )
}
