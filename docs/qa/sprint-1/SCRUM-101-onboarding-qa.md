# SCRUM-101 - First-Time Setup and Onboarding QA Report

## 1. Test Information

- Project: FitNutro
- Sprint: Sprint 1
- Tester: Abdullah Khan
- Test Date: December 16, 2026
- Branch: dev/abdullah
- Tested Implementation Commit: 1f59935
- Related Story: SCRUM-83
- Related Development Task: SCRUM-100
- Environment: Expo Web and local backend
- Database: Neon PostgreSQL

## 2. Automated Testing

All 35 backend regression tests passed,
including 9 onboarding-specific tests.

Backend TypeScript, mobile TypeScript and
mobile ESLint checks also passed.

## 3. Manual Onboarding Test Cases

| ID | Scenario | Actual Result | Status |
|---|---|---|---|
| ONB-01 | First-time welcome screen | Welcome screen and module descriptions displayed | PASS |
| ONB-02 | Missing fitness goal | Continue button appeared disabled | PROVISIONAL PASS |
| ONB-03 | Missing experience level | Review Setup button appeared disabled | PROVISIONAL PASS |
| ONB-04 | Back and forward navigation | Previously selected preferences retained | PASS |
| ONB-05 | Draft persistence after refresh | Step 4 and selected preferences restored | PASS |
| ONB-06 | Draft persistence after logout | Unfinished draft restored after signing in again | PASS |
| ONB-07 | Backend unavailable | Error displayed and preferences preserved | PASS WITH FINDING |
| ONB-08 | Successful onboarding | Dashboard displayed after backend recovery | PASS |
| ONB-09 | Database persistence | Profile and active fitness goal saved | PASS |
| ONB-10 | Subsequent login | Completed onboarding skipped | PASS |
| ONB-11 | Cross-account preference isolation | Both accounts returned their respective preferences | PASS |
| ONB-12 | Invalid API inputs | All three invalid requests returned HTTP 400 | PASS |

## 4. Draft Persistence Verification

Selected preferences:

- Fitness Goal: Build Muscle
- Experience Level: Intermediate
- Onboarding Stage: Step 4 of 4

The tester confirmed that preferences remained
available during back and forward navigation.

The review screen was restored after refreshing.

The tester also confirmed that signing out and
signing in again restored the unfinished draft.

## 5. Backend Failure and Recovery

The local backend was intentionally stopped
before submitting onboarding preferences.

Observed results:

- The application displayed Failed to fetch.
- Selected preferences remained visible.
- The review screen remained accessible.
- The Complete Setup button remained available.
- No successful completion was displayed.

After restarting the backend, the tester retried
submission and reached the home dashboard.

The error message requires a usability improvement.

## 6. Database Persistence

Read-only PostgreSQL queries confirmed:

| Field | Actual Result |
|---|---|
| Experience Level | INTERMEDIATE |
| Fitness Goal | BUILD_MUSCLE |
| Goal Status | ACTIVE |
| Onboarding Completed At | 2026-12-16T17:34:43.783Z |

The completion timestamp was successfully stored.

The tester confirmed that subsequent login
opened the application without repeating onboarding.

## 7. Cross-Account Preference Isolation

The authenticated GET /api/onboarding endpoint
was tested using two different authorized accounts.

The tester confirmed that each account returned
its respective saved onboarding preferences.

The full responses were not retained in this report.

## 8. Invalid API Input Verification

Endpoint: PUT /api/onboarding

| Scenario | Expected | Actual | Status |
|---|---|---|---|
| Empty request body | HTTP 400 | HTTP 400 | PASS |
| Invalid fitness goal | HTTP 400 | HTTP 400 | PASS |
| Invalid experience level | HTTP 400 | HTTP 400 | PASS |

A subsequent GET request confirmed:

- Onboarding completed: true.
- Experience level: INTERMEDIATE.
- Completion timestamp remained unchanged.
- Saved goals array contained one item.

The exact goal value was not expanded in the
final console screenshot.

## 9. Identified Findings

OBS-005: Technical network error message.

The application displays Failed to fetch when
the backend becomes unavailable.

A more understandable message is recommended.

OBS-006: Placeholder dashboard information.

The dashboard displayed Alex, sample activity
statistics and a beginner workout after the
tester selected Intermediate.

This may be intentional Sprint 1 placeholder
content and requires scope clarification.

See DEFECTS.md for details.

## 10. Testing Limitations

- Native Android and iOS testing was not performed.
- Draft restoration was tested on Expo Web only.
- Cross-account isolation was tester-confirmed.
- Missing-field button evidence was visually verified.
- Cross-device draft synchronization was not tested.
- Dashboard personalization was not fully implemented
  or verified as part of this test.

## 11. Conclusion

All 12 planned onboarding scenarios were exercised
or assessed with the available evidence.

No blocking failure was observed.

Two usability and integration observations require
developer review.

QA recommendation: In Review, subject to the
documented limitations and outstanding findings.
