import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FormFooter, Loading, Message, Page, SelectionCard, secondaryButton } from '../../components/gymiq/ui'
import { equipmentOptions, labelOf, levelOptions, loadSuggestions, type ExerciseSuggestion } from '../../lib/gymiq'
import { useLoad } from '../../lib/use-load'

function summary(exercise: ExerciseSuggestion) {
  const equipment = exercise.equipment.map((item) => labelOf(equipmentOptions, item)).join(', ') || 'Bodyweight'
  return `${exercise.primaryMuscle} · ${equipment} · ${labelOf(levelOptions, exercise.difficulty)}`
}

// SCRUM-111. There is no web design for this page; it follows the cards of WEB03.
export default function Suggestions() {
  const { loading, data, failed, retry } = useLoad(loadSuggestions)
  const [selected, setSelected] = useState<string[]>([])
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')

  const count = selected.length === 1 ? '1 exercise' : `${selected.length} exercises`

  function toggle(id: string) {
    setSelected((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]))
    setConfirmed(false)
    setError('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (selected.length === 0) {
      setError('Select at least one exercise.')
      return
    }
    setConfirmed(true)
  }

  if (data?.missing) return <Navigate to={data.missing === 'goal' ? '/gymiq/goal' : '/gymiq/questions'} replace />

  return (
    <Page title="Exercise suggestions" description="Review each exercise, then select the ones you want.">
      {loading && <Loading label="Finding exercises for you…" />}
      {failed && (
        <Message
          alert
          title="Could not load suggestions"
          message="Check your connection and try again."
          action={<button type="button" onClick={retry} className={secondaryButton}>Try again</button>}
        />
      )}
      {data?.exercises.length === 0 && (
        <Message
          title="No matching exercises"
          message="No supported exercise fits your goal, experience and equipment. Try changing your answers."
          action={<Link to="/gymiq/questions" className={secondaryButton}>Change my answers</Link>}
        />
      )}
      {!!data?.exercises.length && (
        <form onSubmit={handleSubmit}>
          <ul className="grid items-start gap-4 lg:grid-cols-2">
            {data.exercises.map((exercise) => (
              <li key={exercise.id}>
                <SelectionCard
                  type="checkbox"
                  name="exercise"
                  title={exercise.name}
                  description={summary(exercise)}
                  checked={selected.includes(exercise.id)}
                  onChange={() => toggle(exercise.id)}
                />
                <details className="px-5">
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm text-lime">
                    Details<span className="sr-only"> for {exercise.name}</span>
                  </summary>
                  <p className="text-sm text-paper">{exercise.reason}</p>
                  <ol className="mt-2 list-decimal space-y-1 pb-3 pl-5 text-sm text-mist">
                    {exercise.instructions.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </details>
              </li>
            ))}
          </ul>
          {confirmed && (
            <p role="status" className="mt-6 text-mist">
              {count} selected. Workout plans are not available yet, so your selection is kept only while this page is open.
            </p>
          )}
          <FormFooter label={selected.length ? `Confirm ${count}` : 'Confirm selection'} error={error} />
        </form>
      )}
    </Page>
  )
}
