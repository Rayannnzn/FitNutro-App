# FitNutro - Sprint 2 Defect Register

## BUG-002 - Suggestions page does not send users to the step they missed

| Attribute | Details |
|---|---|
| Reported By | Abdullah Khan |
| Reported Date | January 2, 2027 |
| Sprint | Sprint 2 |
| Related Test Case | TID-S2-17, steps 1 and 2 |
| Related Story | SCRUM-39 |
| Component | Web, Exercise suggestions |
| Suggested Severity | Medium |
| Suggested Priority | Medium |
| Environment | Chrome, local Docker, branch `dev/abdullah`, commit `d1d3c53` |
| Status | Open |
| Jira Bug Reference | [SCRUM-324](https://abdulrehmanbhatti3184.atlassian.net/browse/SCRUM-324) |

### Steps to Reproduce

Case 1, no goal:

1. Sign in with an account that has no saved goal and no questionnaire answers.
2. Open http://localhost:3000/gymiq/suggestions.

Case 2, goal but no answers:

1. Sign in with a new account, save the goal Build Muscle, and leave the questions unanswered.
2. Open http://localhost:3000/gymiq/suggestions.

### Expected Result

- Case 1: goal selection opens (Decision Table 8, rule R2).
- Case 2: the questionnaire opens (Decision Table 8, rule R3).

### Actual Result

In both cases the page shows "No matching exercises. No supported exercise fits your goal, experience and equipment. Try changing your answers." with a "Change my answers" button.

### Impact

A new user is told that nothing matches answers they never gave, and is not told which step is missing.

### Evidence

`TID-S2-17-step1.png`, `TID-S2-17-step2.png`

## BUG-003 - Bodyweight exercises are missing when only Dumbbells is chosen

| Attribute | Details |
|---|---|
| Reported By | Abdullah Khan |
| Reported Date | January 2, 2027 |
| Sprint | Sprint 2 |
| Related Test Case | TID-S2-11, step 3 |
| Related Story | SCRUM-39 |
| Component | Exercise suggestion filter |
| Suggested Severity | Medium |
| Suggested Priority | Medium |
| Environment | Chrome, local Docker, branch `dev/abdullah`, commit `d1d3c53` |
| Status | Open |
| Jira Bug Reference | [SCRUM-325](https://abdulrehmanbhatti3184.atlassian.net/browse/SCRUM-325) |

### Steps to Reproduce

1. Sign in and save the goal Build Muscle.
2. On Fitness questions choose Beginner, only Dumbbells, 3 days and 45 min, then click See my exercises.

### Expected Result

Beginner bodyweight exercises for Build Muscle, such as Incline push-up, are listed too. Decision Table 7 says a bodyweight exercise needs no equipment, so its equipment condition is always "Yes".

### Actual Result

Only Dumbbell curl and Dumbbell row are listed.

### Impact

Users miss suitable exercises unless they also tick Bodyweight.

### Evidence

`TID-S2-11-list.png`

## BUG-004 - Two supported goals are missing from the goal page

| Attribute | Details |
|---|---|
| Reported By | Abdullah Khan |
| Reported Date | January 2, 2027 |
| Sprint | Sprint 2 |
| Related Test Cases | TID-S2-01, TID-S2-14 |
| Related Story | SCRUM-37 |
| Component | Web, Fitness goal |
| Suggested Severity | Low |
| Suggested Priority | Medium |
| Environment | Chrome, local Docker, branch `dev/abdullah`, commit `d1d3c53` |
| Status | Open |
| Jira Bug Reference | [SCRUM-326](https://abdulrehmanbhatti3184.atlassian.net/browse/SCRUM-326) |

### Steps to Reproduce

1. Sign in and open http://localhost:3000/gymiq/goal.
2. Read the list of goals.

### Expected Result

All six supported goals are offered: lose weight, build muscle, build strength, improve endurance, improve flexibility and general fitness (Decision Table 5, logic note).

### Actual Result

Four goals are offered. Improve endurance and Improve flexibility are missing. The API accepts Improve flexibility and the suggestions follow it, so only the page lacks it.

### Impact

Users cannot choose these goals on the web.

### Evidence

`TID-S2-03-step1.png` (the four goals), `TID-S2-04` (the API error lists all six), `TID-S2-14-flexibility.png`
