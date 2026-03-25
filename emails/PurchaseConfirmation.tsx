import * as React from 'react'

interface Props {
  firstName: string
  email: string
  archetype: string
  archetypeName: string
  orderTotal: number
  bumpIncluded: boolean
  oto1: boolean
  oto2: boolean
  oto3: boolean
}

export default function PurchaseConfirmationEmail({
  firstName,
  archetypeName,
  orderTotal,
  bumpIncluded,
  oto1,
  oto2,
  oto3,
}: Props) {
  const purchasedItems = [
    'Biological Performance Audit ($17)',
    ...(bumpIncluded ? ['Founder Performance Stack Guide ($47)'] : []),
    ...(oto1 ? ['The Bloodwork Decoder ($97)'] : []),
    ...(oto2 ? ['The Biological OS ($197)'] : []),
    ...(oto3 ? ['The Protocol Vault ($297)'] : []),
  ]

  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Your Founder Ascension Audit — Access Confirmed</title>
      </head>
      <body style={{
        margin: 0,
        padding: 0,
        backgroundColor: '#000000',
        fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      }}>
        <table width="100%" cellPadding={0} cellSpacing={0} style={{ backgroundColor: '#000000', minHeight: '100vh' }}>
          <tr>
            <td align="center" style={{ padding: '40px 20px' }}>
              <table width="600" cellPadding={0} cellSpacing={0} style={{ maxWidth: 600, width: '100%' }}>

                {/* Header */}
                <tr>
                  <td style={{
                    backgroundColor: '#0d0d0d',
                    borderBottom: '1px solid #252522',
                    padding: '24px 32px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontFamily: '"Inter", Georgia, serif',
                      fontSize: 22,
                      fontWeight: 600,
                      color: '#3B82F6',
                      margin: 0,
                      letterSpacing: '0.02em',
                    }}>
                      Founder Ascension
                    </p>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 9,
                      color: '#9CA3AF',
                      letterSpacing: '0.25em',
                      textTransform: 'uppercase',
                      margin: '6px 0 0',
                    }}>
                      Biological Performance Optimization
                    </p>
                  </td>
                </tr>

                {/* Gold accent line */}
                <tr>
                  <td style={{ height: 2, backgroundColor: '#3B82F6', opacity: 0.6 }} />
                </tr>

                {/* Hero */}
                <tr>
                  <td style={{
                    backgroundColor: '#0d0d0d',
                    padding: '48px 40px 40px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 9,
                      color: '#3B82F6',
                      letterSpacing: '0.28em',
                      textTransform: 'uppercase',
                      margin: '0 0 20px',
                      opacity: 0.8,
                    }}>
                      // Access confirmed · {archetypeName}
                    </p>

                    <h1 style={{
                      fontFamily: '"Inter", Georgia, serif',
                      fontSize: 36,
                      fontWeight: 600,
                      color: '#FFFFFF',
                      lineHeight: 1.2,
                      margin: '0 0 16px',
                    }}>
                      Your biological performance audit<br />
                      is being prepared, {firstName}.
                    </h1>

                    <p style={{
                      fontFamily: '"DM Sans", -apple-system, sans-serif',
                      fontSize: 15,
                      color: '#D4D4D8',
                      lineHeight: 1.7,
                      margin: '0 0 32px',
                    }}>
                      We've identified your archetype: <strong style={{ color: '#3B82F6' }}>{archetypeName}</strong>.
                      Your full breakdown — including your score across all 8 biological performance markers —
                      will be sent to this inbox within the next few minutes.
                    </p>

                    {/* CTA */}
                    <table cellPadding={0} cellSpacing={0} style={{ margin: '0 auto' }}>
                      <tr>
                        <td style={{
                          backgroundColor: '#3B82F6',
                          borderRadius: 6,
                          padding: '0',
                        }}>
                          <a
                            href={`${process.env.NEXT_PUBLIC_SITE_URL || 'https://founderascension.com'}/thank-you`}
                            style={{
                              display: 'inline-block',
                              padding: '14px 32px',
                              fontFamily: '"DM Mono", "Courier New", monospace',
                              fontSize: 12,
                              fontWeight: 500,
                              color: '#000000',
                              letterSpacing: '0.1em',
                              textTransform: 'uppercase',
                              textDecoration: 'none',
                            }}
                          >
                            Book Your Interpretation Session →
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                {/* Divider */}
                <tr>
                  <td style={{ height: 1, backgroundColor: '#252522' }} />
                </tr>

                {/* Order Summary */}
                <tr>
                  <td style={{ backgroundColor: '#0f0f0f', padding: '32px 40px' }}>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 9,
                      color: '#3B82F6',
                      letterSpacing: '0.25em',
                      textTransform: 'uppercase',
                      margin: '0 0 20px',
                      opacity: 0.7,
                    }}>
                      // Order summary
                    </p>

                    <table width="100%" cellPadding={0} cellSpacing={0}>
                      {purchasedItems.map((item, i) => (
                        <tr key={i}>
                          <td style={{
                            padding: '10px 0',
                            borderBottom: '1px solid #1a1a18',
                            fontFamily: '"DM Sans", -apple-system, sans-serif',
                            fontSize: 13,
                            color: '#E5E7EB',
                          }}>
                            ◆ {item}
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td style={{
                          padding: '14px 0 0',
                          fontFamily: '"DM Mono", "Courier New", monospace',
                          fontSize: 12,
                          color: '#3B82F6',
                          fontWeight: 600,
                        }}>
                          Total: ${orderTotal}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                {/* Divider */}
                <tr>
                  <td style={{ height: 1, backgroundColor: '#252522' }} />
                </tr>

                {/* Next steps */}
                <tr>
                  <td style={{ backgroundColor: '#0d0d0d', padding: '32px 40px' }}>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 9,
                      color: '#3B82F6',
                      letterSpacing: '0.25em',
                      textTransform: 'uppercase',
                      margin: '0 0 20px',
                      opacity: 0.7,
                    }}>
                      // Your next steps
                    </p>

                    {[
                      { num: '01', text: 'Watch for your full audit results email — arriving in minutes' },
                      { num: '02', text: 'Review your archetype breakdown once before your call' },
                      { num: '03', text: 'Book your free 20-min interpretation session using the link above' },
                    ].map(({ num, text }) => (
                      <table key={num} width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: 14 }}>
                        <tr>
                          <td width="40" style={{
                            fontFamily: '"Inter", Georgia, serif',
                            fontSize: 28,
                            fontWeight: 700,
                            color: '#3B82F6',
                            verticalAlign: 'top',
                            paddingTop: 2,
                          }}>
                            {num}
                          </td>
                          <td style={{
                            fontFamily: '"DM Sans", -apple-system, sans-serif',
                            fontSize: 14,
                            color: '#E5E7EB',
                            lineHeight: 1.6,
                            paddingLeft: 12,
                            verticalAlign: 'top',
                          }}>
                            {text}
                          </td>
                        </tr>
                      </table>
                    ))}
                  </td>
                </tr>

                {/* Footer */}
                <tr>
                  <td style={{
                    backgroundColor: '#000000',
                    borderTop: '1px solid #1a1a18',
                    padding: '24px 40px',
                    textAlign: 'center',
                  }}>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 10,
                      color: '#9CA3AF',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      margin: 0,
                    }}>
                      FOUNDER ASCENSION · Questions? Reply to this email.
                    </p>
                    <p style={{
                      fontFamily: '"DM Mono", "Courier New", monospace',
                      fontSize: 9,
                      color: '#6B7280',
                      letterSpacing: '0.1em',
                      margin: '8px 0 0',
                    }}>
                      This email was sent to confirm your purchase. 30-day satisfaction guarantee.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  )
}
