'use client'

import { FaExternalLinkAlt } from 'react-icons/fa'
import { motion } from 'framer-motion'
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  cardHoverSmall
} from '@/utils/animations'
import { useTranslation } from 'react-i18next';

// Most recent first, then most technical. Titles stay in English, as printed on the certificates.
// "result" is a key of "certificates" in the locales.
const certificates = [
  { title: 'Claude Code in Action', issuer: 'Anthropic Academy', date: '2026-11', result: 'completion', url: 'https://verify.skilljar.com/c/cqi3gm49n4b3' },
  { title: 'Claude Code 101', issuer: 'Anthropic Academy', date: '2026-11', result: 'completion', url: 'https://verify.skilljar.com/c/qyrtxfsxi49i' },
  { title: 'AI Fluency: Framework & Foundations', issuer: 'Anthropic Academy', date: '2026-11', result: 'completion', url: 'https://verify.skilljar.com/c/i4jhmft5yb75' },
  { title: 'Claude 101', issuer: 'Anthropic Academy', date: '2026-11', result: 'completion', url: 'https://verify.skilljar.com/c/7n4s939py5q2' },
  { title: 'PHP (Hard)', issuer: 'TestDome', date: '2017-01', result: 'testTop10', url: 'https://www.testdome.com/certificates/yf833zkry1' },
  { title: 'PHP', issuer: 'TestDome', date: '2017-01', result: 'testTop10', url: 'https://www.testdome.com/certificates/r4xbf3g3us' },
];

function formatMonth(date: string, lang: string) {
  return new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}-01T00:00:00Z`));
}

export default function Certificates() {
  const { t, i18n, ready } = useTranslation();

  if (!ready) return null;

  return (
    <motion.section
      className="mt-16"
      {...fadeIn}
      transition={{ delay: 0.8 }}
    >
      <motion.h2
        className="section-title"
        {...fadeInUp}
      >
        {t('certificates.title')}
      </motion.h2>
      <motion.div
        className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {certificates.map(({ title, issuer, date, result, url }) => (
          <motion.div
            key={url}
            className="surface-card dark:bg-dark/50 p-6 rounded-lg shadow-md flex flex-col"
            variants={fadeInUp}
            {...cardHoverSmall}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <h3 className="text-xl font-semibold mb-2">{title}</h3>
            <p className="text-primary mb-2">
              {issuer} • <time dateTime={date}>{formatMonth(date, i18n.language)}</time>
            </p>
            <p className="text-secondary mb-4">{t(`certificates.${result}`)}</p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('certificates.verify')} : ${title}`}
              className="mt-auto inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors"
            >
              <FaExternalLinkAlt className="h-4 w-4" aria-hidden="true" />
              <span>{t('certificates.verify')}</span>
            </a>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  )
}
