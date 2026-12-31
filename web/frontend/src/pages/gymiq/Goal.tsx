import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FormFooter, Loading, Message, Page, SelectionCard, secondaryButton } from '../../components/gymiq/ui'
import { getGymIQProfile, goalOptions, saveGoal, type FitnessGoal } from '../../lib/gymiq'
import { useLoad } from '../../lib/use-load'

// SCRUM-102, design WEB03.
export default function Goal() {
  const navigate = useNavigate()
  const { loading, data, failed, retry } = useLoad(getGymIQProfile)
  const [choice, setChoice] = useState<FitnessGoal | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const goal = choice ?? data?.goal ?? null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!goal) {
      setError('Choose one goal to continue.')
      return
    }

    setError('')
    setSaving(true)
    try {
      await saveGoal(goal)
      navigate('/gymiq/questions')
    } catch {
      setError('Your goal could not be saved. Please try again.')
      setSaving(false)
    }
  }

  return (
    <Page title="Your fitness goal" description="Choose your main goal. You can change it later." step={1}>
      {loading && <Loading label="Loading your goal…" />}
      {failed && (
        <Message
          alert
          title="Could not load your goal"
          message="Check your connection and try again."
          action={<button type="button" onClick={retry} className={secondaryButton}>Try again</button>}
        />
      )}
      {data && (
        <form onSubmit={handleSubmit}>
          <fieldset disabled={saving}>
            <legend className="font-display text-2xl font-semibold">What are you training for?</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {goalOptions.map((option) => (
                <SelectionCard
                  key={option.value}
                  type="radio"
                  name="goal"
                  title={option.label}
                  description={option.description}
                  checked={goal === option.value}
                  onChange={() => {
                    setChoice(option.value)
                    setError('')
                  }}
                />
              ))}
            </div>
          </fieldset>
          <FormFooter label="Continue" busy={saving} error={error} />
        </form>
      )}
    </Page>
  )
}
