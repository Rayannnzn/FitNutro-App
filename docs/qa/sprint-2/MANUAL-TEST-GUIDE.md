# Sprint 2 manual test guide (TID-S2-01 to TID-S2-19)

- Tester: Abdullah Khan
- Branch and commit: `dev/abdullah`, `d1d3c53`
- Source of the cases: section 4.5.6 of the project report
- App under test: web app, http://localhost:3000 (Chrome)

The results are in the table at the end (section 4). The "expect" lines are not results: they say what the report asks for.

## 1. Know these before you start

The cases were designed on 25/12/2026, before the screens were built. Reading the code shows these differences. Run the cases anyway and record what happens.

**The app may not do what the report says. If you see this, mark FAIL and log a defect.**

| Case | Report says | Code does |
|---|---|---|
| TID-S2-17 | Without a goal, goal selection opens. Without answers, the questionnaire opens | Shows "No matching exercises" in both cases |
| TID-S2-11, step 3 | Bodyweight exercises always fit, whatever equipment is chosen | Shows them only if Bodyweight is ticked |
| Extra check after TID-S2-09 | 1 to 7 workout days are allowed | Accepts only 2 to 6 |
| TID-S2-01, step 1 and TID-S2-14 | Six supported goals | The screen offers four. Improve flexibility and Improve endurance are missing |

**The test data does not exist in the app. Use the replacement, and write "revised data" in your notes.**

| Case | Report's data | Use instead |
|---|---|---|
| TID-S2-06 | Level, equipment, days | The same, plus Session duration: 45 min (the app requires it) |
| TID-S2-08 | Dumbbells and Barbell | Dumbbells and Bands |
| TID-S2-11 | Goblet Squat and Push-up as Beginner | Dumbbell row and Incline push-up (the originals are Intermediate) |
| TID-S2-12 | Barbell Row, Barbell | Band chest press, Bands |
| TID-S2-13 | Push-up, One-arm Push-up | Incline push-up, Pistol squat |
| TID-S2-14 | Push-up as Beginner | Incline push-up |
| "No equipment" | No equipment | Tick only Bodyweight |

## 2. Set up (once)

1. Start Docker Desktop. In the VS Code terminal, at the repository root, run `docker compose up -d`, then `docker compose ps`. All four services must be running.
2. Open http://localhost:3000 in a Chrome Incognito window.
3. Create three accounts at http://localhost:3000/sign-up. Use made-up names, and a password of at least 15 characters.

   | Account | Email |
   |---|---|
   | A | `qa.s2.a+clerk_test@example.com` |
   | B | `qa.s2.b+clerk_test@example.com` |
   | C | `qa.s2.c+clerk_test@example.com` |

   For `+clerk_test` addresses, Clerk's test mode sends no email and the code is `424242`. If that code is refused, use email addresses you own.
   To sign out, click the round account button at the top right, then Sign out.
4. **Do not open the mobile app with these accounts yet.** Its onboarding saves a goal, which spoils TID-S2-01, 02 and 17.

The database is shared with the live site. Change only these three accounts.

### Tool 1: send an API request (cases marked API)

Press F12 in the web app and open **Console**. If Chrome blocks pasting, type `allow pasting` and press Enter. Paste this once. Paste it again after every page reload:

```js
window.qa = async (method, path, body) => {
  const t = await window.Clerk?.session?.getToken()
  const r = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(t && { Authorization: 'Bearer ' + t }) },
    body: body && JSON.stringify(body),
  })
  return r.status + ' ' + (await r.text())
}
```

### Tool 2: look at what was saved (steps that say "inspect")

Run in the VS Code terminal, with the email of the account under test. It only reads:

```powershell
Get-Content docs/qa/sprint-2/check-user.js -Raw | docker compose exec -T -e "QA_EMAIL=qa.s2.a+clerk_test@example.com" backend node -
```

Take one screenshot per case, named after it, for example `TID-S2-01.png`.

## 3. Run the cases in this order

The order matters: some cases need an account that has saved nothing yet.

### Account A: goal

**TID-S2-17, step 1: suggestions without a goal**
1. Sign in as A and open http://localhost:3000/gymiq/suggestions before doing anything else.
2. Expect: goal selection opens.

**TID-S2-02: continuing without a goal is blocked**
1. Open http://localhost:3000/gymiq/goal. Expect: no goal is selected.
2. Click Continue. Expect: "Choose one goal to continue."
3. Expect: you are still on the goal page.
4. Inspect A with Tool 2. Expect: `Goals: 0`.

**TID-S2-01: first goal is saved**
1. Reload the goal page. Expect: the supported goals appear and none is selected.
2. Click Build Muscle. Expect: it is highlighted with a tick.
3. Click Continue. Expect: Fitness questions opens.
4. Sign out, sign in as A, and open the goal page. Expect: Build Muscle is selected.
5. Inspect A. Expect: one goal, `BUILD_MUSCLE`, `ACTIVE`.

### Account A: questionnaire

**TID-S2-06: complete questionnaire is saved**
1. Open http://localhost:3000/gymiq/questions. Expect: all questions are shown and nothing is selected.
2. Choose Beginner, Dumbbells, 3 days, 45 min.
3. Click See my exercises. Expect: Exercise suggestions opens.
4. Inspect A. Expect: one submission with `BEGINNER`, `DUMBBELLS`, `3`, `45`.

**TID-S2-08: saved answers reload and can be updated**
1. Sign out, sign in as A, and open the questions page. Expect: the answers from TID-S2-06 are selected.
2. Keep Dumbbells, add Bands, and choose 4 days.
3. Click See my exercises. Expect: suggestions opens.
4. Open the questions page again. Expect: Dumbbells, Bands and 4 days are selected.

**TID-S2-09: invalid answer is rejected (API)**

Run each line in the Console. Expect: each result starts with `400`.

```js
await qa('PUT', '/fitness-assessment', { experienceLevel: 'BEGINNER', equipment: ['DUMBBELLS'], daysPerWeek: 0, sessionMinutes: 45 })
```
```js
await qa('PUT', '/fitness-assessment', { experienceLevel: 'BEGINNER', equipment: ['DUMBBELLS'], daysPerWeek: 8, sessionMinutes: 45 })
```
```js
await qa('PUT', '/fitness-assessment', { experienceLevel: 'EXPERT', equipment: ['DUMBBELLS'], daysPerWeek: 3, sessionMinutes: 45 })
```

4. Inspect A. Expect: the last submission still has Dumbbells, Bands and 4 days.

Extra check, not one of the 19 cases: send the first line with `daysPerWeek: 1`, then with `7`. The report allows both, so a `400` is a defect.

### Account A: suggestions

For each case, set the goal and answers on the web pages first. Choose 3 days and 45 min every time. Click a chosen equipment option again to untick it.

**TID-S2-11: matching exercises are suggested**
1. Set Build Muscle, Beginner, and only Dumbbells. Expect: a loading message (it may flash by), then a list.
2. Expect: Dumbbell row is in the list.
3. Expect: a bodyweight exercise, Incline push-up, is in the list.
4. Click Details under Dumbbell row. Expect: a reason and numbered instructions.
5. Reload the page. Expect: the same exercises in the same order.

**TID-S2-12: unavailable equipment is excluded**
1. Set Build Muscle, Intermediate, and only Dumbbells. Expect: a list.
2. Expect: Band chest press is not in the list.
3. On the questions page, add Bands and click See my exercises.
4. Expect: Band chest press is now in the list.

**TID-S2-13: exercises above the user's level are excluded**
1. Set Build Muscle, Beginner, and only Bodyweight. Expect: a list.
2. Expect: Incline push-up is in the list.
3. Expect: Pistol squat is not in the list.
4. To prove the level causes this, change to Advanced. Expect: Pistol squat appears.

**TID-S2-14: suggestions follow the goal**
1. Set Beginner and only Bodyweight. The screen has no flexibility goal, so save it in the Console and expect `200`:

   ```js
   await qa('PUT', '/goals', { goal: 'IMPROVE_FLEXIBILITY' })
   ```

   Open the suggestions page. Expect: a list.
2. Expect: Standing hamstring stretch is in the list.
3. Expect: Incline push-up is not in the list.
4. Change the goal to Build Muscle on the goal page, then open suggestions. Expect: Incline push-up appears and Standing hamstring stretch is gone.

**TID-S2-16: no-match message is shown**

Every goal, level and equipment choice matches at least one exercise, so a real empty result is not possible. This fakes an empty answer and tests only the message. Note "simulated".

1. On the goal page, run this in the Console:

   ```js
   window.realFetch = window.fetch
   window.fetch = (url, options) => String(url).includes('/exercises/suggestions') ? Promise.resolve(new Response('[]', { headers: { 'Content-Type': 'application/json' } })) : window.realFetch(url, options)
   ```

   Click Exercise suggestions in the sidebar. Do not reload.
2. Expect: "No matching exercises", not an error.
3. Reload to remove the fake answer. With Build Muscle saved, expect: a list.

**TID-S2-19: failure shows retry**
1. Open the goal page. In the terminal run `docker compose stop backend`. Click Exercise suggestions in the sidebar. Expect: "Could not load suggestions" and a Try again button.
2. Expect: no technical details such as code, file names or database text.
3. Run `docker compose start backend`. Wait until http://localhost:4000/api/health opens, then click Try again. Expect: the list loads.

**TID-S2-15: inactive exercise is not suggested**

**Do not start this alone.** It changes the exercise catalog, which the live site also uses. Agree a time with the team and ask someone with Neon access to run the SQL. Otherwise mark it BLOCKED.

1. Set Build Muscle, Intermediate, and only Dumbbells. Expect: Goblet squat is in the list.
2. Teammate runs: `UPDATE exercises SET "isActive" = false WHERE slug = 'goblet-squat';`
3. Reload suggestions. Expect: Goblet squat is not in the list.
4. Teammate restores it at once: `UPDATE exercises SET "isActive" = true WHERE slug = 'goblet-squat';`
5. Reload. Expect: Goblet squat is back.

### Account A: changing and rejecting goals

**TID-S2-03: an existing goal can be changed**
1. Open the goal page. Expect: Build Muscle is selected. If not, select it, click Continue and come back.
2. Click Lose Weight. Expect: it is highlighted.
3. Click Continue. Expect: the questions page opens.
4. Inspect A. Expect: only `LOSE_WEIGHT` is `ACTIVE`. Earlier goals are `ABANDONED`, which is how the app closes a goal.

**TID-S2-04: unsupported goal is rejected (API)**
1. Stay signed in as A and paste Tool 1 in the Console.
2. Expect `400` and "Invalid fitness goal":

   ```js
   await qa('PUT', '/goals', { goal: 'FLY' })
   ```
3. Expect `400`:

   ```js
   await qa('PUT', '/goals', { goal: '' })
   ```
4. Inspect A. Expect: `LOSE_WEIGHT` is still the only `ACTIVE` goal.

### Account B

**TID-S2-17, steps 2 and 3: suggestions without answers**
1. Sign in as B, choose Build Muscle and click Continue. Do not answer the questions.
2. Open http://localhost:3000/gymiq/suggestions. Expect: the questionnaire opens.
3. On the questions page choose Beginner, Bodyweight, 3 days, 45 min, and submit. Expect: suggestions opens with a list.

TID-S2-17 passes only if all three steps pass.

### Account C

**TID-S2-07: missing answer blocks submission**
1. Sign in as C and open the questions page. Expect: the questions are shown.
2. Choose Beginner, Dumbbells and 45 min. Leave the days blank.
3. Click See my exercises. Expect: "Choose how many days you can train." and you stay on the page.
4. Choose 3 days and submit. Expect: the suggestions page opens. C has no goal, so the list itself does not matter here.

### Signed out

**TID-S2-05: goal selection requires sign-in**
1. Sign out. Expect: the session ends.
2. Open http://localhost:3000/gymiq/goal. Expect: you are sent to sign-in.
3. Paste Tool 1 in the Console and run this. Expect: `401 {"error":"Not signed in"}`

   ```js
   await qa('PUT', '/goals', { goal: 'BUILD_MUSCLE' })
   ```

**TID-S2-10: questionnaire requires sign-in**
1. Open http://localhost:3000/gymiq/questions. Expect: you are sent to sign-in.
2. Paste Tool 1 again and run this. Expect: `401`

   ```js
   await qa('PUT', '/fitness-assessment', { experienceLevel: 'BEGINNER', equipment: ['DUMBBELLS'], daysPerWeek: 3, sessionMinutes: 45 })
   ```
3. Inspect C. Expect: still one submission.

**TID-S2-18: suggestions require sign-in**
1. Open http://localhost:3000/gymiq/suggestions. Expect: you are sent to sign-in.
2. Paste Tool 1 again and run this. Expect: `401`

   ```js
   await qa('GET', '/exercises/suggestions')
   ```

## 4. Record the results

- **PASS**: every step matched the expected result.
- **PASS WITH FINDING**: the behaviour under test works, but you noticed a separate problem. Describe it.
- **FAIL**: any step did not match. Write the step number and what you saw, and log a defect.
- **BLOCKED**: you could not run it. Write why.

| Case | Actual result | Status | Date | Data (original / revised / simulated) | Screenshot or defect |
|---|---|---|---|---|---|
| TID-S2-01 | Build Muscle was saved and Fitness questions opened. It was still selected after signing out and in (tester confirmed). Database check: 1 goal, BUILD_MUSCLE, ACTIVE. Finding: the page shows 4 of the 6 supported goals; Improve flexibility and Improve endurance are missing | PASS WITH FINDING | 02/01/2027 | Original | TID-S2-01-step2.png, TID-S2-01-step4.png; BUG-004 |
| TID-S2-02 | No goal was selected. Continue showed "Choose one goal to continue." and stayed on the goal page. Database check: Goals: 0 | PASS | 02/01/2027 | Original | TID-S2-02.png |
| TID-S2-03 | Build Muscle was preselected. Lose Weight was saved. Database check: LOSE_WEIGHT is the only ACTIVE goal, BUILD_MUSCLE is ABANDONED | PASS | 02/01/2027 | Original | TID-S2-03-step1.png |
| TID-S2-04 | FLY and an empty goal were each refused with 400 "Invalid fitness goal". Database check: unchanged, LOSE_WEIGHT is still the only ACTIVE goal | PASS | 02/01/2027 | Original | TID-S2-04 screenshots (2) |
| TID-S2-05 | Signed out, opening the goal page showed the sign-in page. Saving a goal through the API was refused with 401 "Not signed in" | PASS | 02/01/2027 | Original | TID-S2-05-page.png, TID-S2-05-api.png |
| TID-S2-06 | Questions were empty at first. After submitting, Exercise suggestions opened (both confirmed by tester). Database check: 1 submission with BEGINNER, DUMBBELLS, 3 days, 45 min | PASS | 02/01/2027 | Revised: session duration added, the app requires it | TID-S2-06-step2.png, TID-S2-06-step3.png |
| TID-S2-07 | With the days left blank, "Choose how many days you can train." was shown on that question and submission stopped. After choosing 3 days, suggestions opened. Database check: 1 submission with BEGINNER, DUMBBELLS, 3 days, 45 min, so the blank attempt was not saved | PASS | 02/01/2027 | Revised: session duration added, the app requires it | TID-S2-07-blocked.png, TID-S2-07-submitted.png |
| TID-S2-08 | Saved answers were selected after signing out and in. After changing to Dumbbells, Bands and 4 days and submitting, suggestions opened with band exercises, and the new answers were selected on reopening (reload steps confirmed by tester) | PASS | 02/01/2027 | Revised: Bands instead of Barbell, which the app does not offer | TID-S2-08-step1.png, TID-S2-08-step4.png |
| TID-S2-09 | 0 days, 8 days and level EXPERT were each refused with 400. Database check: no invalid answer stored, last submission still DUMBBELLS, BANDS, 4 days. Finding: the error says only 2 to 6 days are allowed, but the report (Decision Table 6) says 1 to 7 | PASS WITH FINDING | 02/01/2027 | Original | TID-S2-09 screenshots (3) |
| TID-S2-10 | Signed out, opening the questions page showed the sign-in page. Saving answers through the API was refused with 401 "Not signed in". Database check: the test account still has 10 submissions, the same as before the attempt | PASS | 02/01/2027 | Original | TID-S2-10-page.png, TID-S2-10-api.png |
| TID-S2-11 | List showed only Dumbbell curl and Dumbbell row. Step 3 failed: no bodyweight exercise (Incline push-up) was listed. Details showed a reason and 3 instructions. List was the same after reloading (tester confirmed) | FAIL | 02/01/2027 | Revised: Dumbbell row and Incline push-up, the original examples are Intermediate | TID-S2-11-list.png, TID-S2-11-details.png; BUG-003 |
| TID-S2-12 | With only Dumbbells, no band exercise was listed: the alphabetical list started at Dumbbell Romanian deadlift. After adding Bands, Band chest press was listed | PASS | 02/01/2027 | Revised: Band chest press and Bands instead of Barbell Row and Barbell | TID-S2-12-step2.png, TID-S2-12-step4.png |
| TID-S2-13 | As Beginner with only Bodyweight, Incline push-up was listed and Pistol squat was not (Reverse lunge followed Incline push-up in the alphabetical list). After changing to Advanced, Pistol squat was listed | PASS | 02/01/2027 | Revised: Incline push-up and Pistol squat instead of Push-up and One-arm Push-up | TID-S2-13-beginner.png, TID-S2-13-advanced.png |
| TID-S2-14 | With Improve flexibility, only Standing hamstring stretch was listed. After changing to Build Muscle, Incline push-up was listed and Standing hamstring stretch was gone (Reverse lunge was last). Finding: Improve flexibility is not on the goal page, so it was saved through the API | PASS WITH FINDING | 02/01/2027 | Revised: Incline push-up instead of Push-up; flexibility goal set through the API; run with a second test account | TID-S2-14-flexibility.png, TID-S2-14-muscle.png; BUG-004 |
| TID-S2-15 | Goblet squat was listed. After a teammate set it inactive in the database, it was gone and the other dumbbell exercises stayed. After it was set active again, it was back in the list | PASS | 02/01/2027 | Goblet squat; run with team agreement, database changed by a teammate and restored | TID-S2-15-before.png, TID-S2-15-off.png, TID-S2-15-after.png, and 2 Neon screenshots |
| TID-S2-16 | With a simulated empty answer, the page showed "No matching exercises" and a Change my answers button, not an error. After reloading, the real exercise list was shown | PASS | 02/01/2027 | Revised: simulated in the browser, because every combination of choices matches at least one exercise. Tests the message only | TID-S2-16-empty.png, TID-S2-16-normal.png |
| TID-S2-17 | Step 1: with no goal saved, suggestions showed "No matching exercises" and a "Change my answers" button. Goal selection did not open. Step 2: with a goal but no answers, the same message was shown and the questionnaire did not open. Step 3 passed: after answering, the exercise list opened | FAIL | 02/01/2027 | Original | TID-S2-17-step1.png, TID-S2-17-step2.png, TID-S2-17-step3.png; BUG-002 |
| TID-S2-18 | Signed out, opening the suggestions page showed the sign-in page. Requesting suggestions through the API was refused with 401 "Not signed in" and returned no exercises | PASS | 02/01/2027 | Original | TID-S2-18-page.png, TID-S2-18-api.png |
| TID-S2-19 | With the backend stopped, the suggestions page showed "Could not load suggestions. Check your connection and try again." and a Try again button, with no technical details. After the backend was started again, the exercise list loaded. Also seen with the backend stopped: clear save errors on the goal and questions pages | PASS | 02/01/2027 | Original; the page was opened by its address instead of the menu | TID-S2-19-error.png, TID-S2-19-recovered.png |
