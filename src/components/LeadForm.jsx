import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './LeadForm.module.css'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const TASKS = ['Купить', 'Продать', 'Ипотека', 'Бесплатная консультация']

export default function LeadForm() {
  const [task, setTask] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState('idle')
  const [formData, setFormData] = useState({ name: '', phone: '', comment: '' })
  const [phoneDigits, setPhoneDigits] = useState('')

  const isLoading = status === 'loading'

  const isComplete =
    formData.name.trim() !== '' &&
    phoneDigits.length === 11 &&
    task !== '' &&
    consent

  const formatPhone = (digits) => {
    if (!digits) return ''
    const d = digits.slice(0, 11)
    let result = '+7'
    if (d.length > 0) {
      const rest = d.startsWith('7') ? d.slice(1) : d
      result += ' (' + rest.slice(0, 3)
      if (rest.length > 3) result += ') ' + rest.slice(3, 6)
      if (rest.length > 6) result += '-' + rest.slice(6, 8)
      if (rest.length > 8) result += '-' + rest.slice(8, 10)
    }
    return result
  }

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (status === 'error' || status === 'success') {
      setStatus('idle')
    }
  }

  const handlePhoneChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '')
    let normalized = digits

    if (normalized.startsWith('8')) {
      normalized = '7' + normalized.slice(1)
    } else if (normalized.startsWith('9') && normalized.length <= 10) {
      normalized = '7' + normalized
    }

    const limited = normalized.slice(0, 11)
    setPhoneDigits(limited)

    setFormData((prev) => ({ ...prev, phone: formatPhone(limited) }))
    if (status === 'error' || status === 'success') {
      setStatus('idle')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.name.trim() || phoneDigits.length !== 11 || !task || !consent) {
      return
    }

    setStatus('loading')

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          task,
          comment: formData.comment.trim(),
          consent: consent ? 'Да' : 'Нет',
        }),
      })

      if (response.ok) {
        setStatus('success')
        setFormData({ name: '', phone: '', comment: '' })
        setPhoneDigits('')
        setTask('')
        setConsent(false)
      } else {
        throw new Error('Сервер вернул ошибку')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className={styles.section} id="lead-form">
      <div className={styles.inner}>
        <motion.p
          className={styles.eyebrow}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.05}
        >
          Обратная связь
        </motion.p>

        <motion.h2
          className={styles.heading}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.14}
        >
          Оставить заявку
        </motion.h2>

        <motion.p
          className={styles.lead}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.24}
        >
          Оставьте контакты — я свяжусь с вами в течение дня.
        </motion.p>

        <motion.form
          className={styles.form}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0.34}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className={styles.fields}>
            <div className={styles.field}>
              <label className={styles.label}>Ваше имя</label>
              <input
                className={styles.input}
                name="name"
                type="text"
                placeholder="Иван"
                value={formData.name}
                onChange={(event) => handleChange('name', event.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Телефон</label>
              <input
                className={styles.input}
                name="phone"
                type="tel"
                placeholder="+7 (___) ___-__-__"
                value={formData.phone}
                onChange={handlePhoneChange}
                inputMode="numeric"
              />
            </div>
          </div>

          <div className={styles.tasks}>
            <p className={styles.taskLabel}>Чем вам нужно помочь</p>
            <div className={styles.pills}>
              {TASKS.map((value) => (
                <label key={value} className={styles.pillWrap}>
                  <input
                    className={styles.pill}
                    type="radio"
                    name="task"
                    value={value}
                    checked={task === value}
                    onChange={() => setTask(value)}
                  />
                  <span className={styles.pillButton}>{value}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={`${styles.field} ${styles.commentField}`}>
            <label className={styles.label}>Комментарий</label>
            <textarea
              className={styles.textarea}
              name="comment"
              rows={3}
              placeholder="Расскажите, что ищете или что хотите продать"
              value={formData.comment}
              onChange={(event) => handleChange('comment', event.target.value)}
            />
            <span className={styles.hint}>Необязательное поле</span>
          </div>

          <label className={styles.consent}>
            <input
              className={styles.checkbox}
              type="checkbox"
              checked={consent}
              onChange={() => setConsent(!consent)}
            />
            <span className={styles.consentText}>
              Согласен на обработку персональных данных
            </span>
          </label>

          <button
            className={styles.submit}
            type="submit"
            disabled={isLoading || !isComplete}
          >
            {isLoading ? 'Отправка...' : 'Отправить заявку'}
          </button>

          <AnimatePresence>
            {status === 'success' && (
              <motion.div
                className={`${styles.status} ${styles.statusSuccess}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.4 }}
                role="status"
                aria-live="polite"
              >
                <h3 className={styles.statusTitle}>Спасибо!</h3>
                <p className={styles.statusText}>
                  Заявка отправлена, скоро свяжусь с вами
                </p>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div
                className={`${styles.status} ${styles.statusError}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.4 }}
                role="alert"
                aria-live="assertive"
              >
                <h3 className={styles.statusTitle}>Не удалось отправить</h3>
                <p className={styles.statusText}>
                  Попробуйте ещё раз или напишите мне в удобный мессенджер.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>
      </div>
    </section>
  )
}