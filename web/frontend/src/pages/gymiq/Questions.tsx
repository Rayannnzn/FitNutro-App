import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChipQuestion, FormFooter, Loading, Message, Page, secondaryButton } from '../../components/gymiq/ui'
import {
  dayOptions,
  equipmentOptions,
  getFitnessAnswers,
  getGymIQProfile,
  levelOptions,
  minuteOptions,
  saveFitnessAnswers,
  type FitnessAnswers,
} from '../../lib/gymiq'
import { ApiError } from '../../lib/api'
import { useLoad } from '../../lib/use-load'

// Saved answers first; otherwise start from the level chosen during onboarding.
async function loadAnswers(): Promise<Partial<FitnessAnswers>> {
  const saved = await getFitnessAnswers()
  if (saved) return saved
  const { experienceLevel } = await getGymIQProfile()
  return experienceLevel ? { experienceLevel } : {}
}

// SCRUM-105, designs WEB03 and WEB05.
export default function Questions() {
  const navigate = useNavigate()
  const { loading, data, failed, retry } = useLoad(loadAnswers)
  const [changes, setChanges] = useState<Partial<FitnessAnswers>>({})
  const [showMissing, setShowMissing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { experienceLevel, equipment = [], daysPerWeek, sessionMinutes } = { ...data, ...changes }

  function answer(change: Partial<FitnessAnswers>) {
    setChanges((previous) => ({ ...previous, ...change }))
    setError('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!experienceLevel || equipment.length === 0 || !daysPerWeek || !sessionMinutes) {
      setShowMissing(true)
      setError('Answer every question to continue.')
      return
    }

    setError('')
    setSaving(true)
    try {
      await saveFitnessAnswers({ experienceLevel, equipment, daysPerWeek, sessionMinutes })
      navigate('/gymiq/suggestions')
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 400
          ? 'Some answers were not accepted. Check them and save again.'
          : 'Your answers could not be saved. Please try again.',
      )
      setSaving(false)
    }
  }

  const missing = (answered: boolean, message: string) => (showMissing && !answered ? message : undefined)

  return (
    <Page title="Fitness questions" description="A few details help GymIQ fit your routine." step={2}>
      {loading && <Loading label="Loading your answers…" />}
      {failed && (
        <Message
          alert
          title="Could not load your answers"
          message="Check your connection and try again."
          action={<button type="button" onClick={retry} className={secondaryButton}>Try again</button>}
        />
      )}
      {data && (
        <form onSubmit={handleSubmit}>
          <fieldset disabled={saving} className="grid gap-8 lg:grid-cols-2">
            <legend className="sr-only">Fitness questions</legend>
            <ChipQuestion
              name="experience"
              label="Experience level"
              options={levelOptions}
              selected={experienceLevel ? [experienceLevel] : []}
              error={missing(!!experienceLevel, 'Choose your experience.')}
              onToggle={(value) => answer({ experienceLevel: value })}
            />
            <ChipQuestion
              name="equipment"
              label="Available equipment"
              multiple
              options={equipmentOptions}
              selected={equipment}
              error={missing(equipment.length > 0, 'Choose at least one option.')}
              onToggle={(value) =>
                answer({ equipment: equipment.includes(value) ? equipment.filter((item) => item !== value) : [...equipment, value] })
              }
            />
            <ChipQuestion
              name="days"
              label="Training days per week"
              options={dayOptions}
              selected={daysPerWeek ? [daysPerWeek] : []}
              error={missing(!!daysPerWeek, 'Choose how many days you can train.')}
              onToggle={(value) => answer({ daysPerWeek: value })}
            />
            <ChipQuestion
              name="minutes"
              label="Session duration"
              options={minuteOptions}
              selected={sessionMinutes ? [sessionMinutes] : []}
              error={missing(!!sessionMinutes, 'Choose how long you can train.')}
              onToggle={(value) => answer({ sessionMinutes: value })}
            />
          </fieldset>
          <FormFooter label="See my exercises" busy={saving} error={error} />
        </form>
      )}
    </Page>
  )
}
