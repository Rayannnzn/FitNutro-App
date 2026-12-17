# FitNutro - Sprint 1 Defect Register

## BUG-001 - Inconsistent Mobile Password Validation

| Attribute | Details |
|---|---|
| Reported By | Abdullah Khan |
| Reported Date | December 16, 2026 |
| Sprint | Sprint 1 |
| Related QA Task | SCRUM-92 |
| Related Development Task | SCRUM-113 |
| Component | Mobile Registration |
| Suggested Severity | Low |
| Suggested Priority | Medium |
| Suggested Developer | Muhammad Riyan |
| Environment | Expo Web |
| Status | Open |
| Jira Bug Reference | Pending |

### Description

The mobile registration form communicates an
8-character minimum password length, while Clerk
enforces a 15-character minimum.

This creates inconsistent validation messages and
may confuse users during account registration.

### Steps to Reproduce

1. Open the Expo Web registration screen.
2. Enter valid name and email information.
3. Enter matching passwords shorter than 8 characters.
4. Click Create Account.
5. Observe the 8-character validation message.
6. Enter matching passwords between 8 and 14 characters.
7. Submit the registration form again.
8. Observe the 15-character validation message.

### Expected Result

The mobile registration form should communicate
and enforce the configured Clerk password policy
consistently before submitting registration.

### Actual Result

The initial mobile validation requires 8 characters.
A subsequent registration attempt is rejected with
a minimum 15-character password requirement.

### Impact

Inconsistent validation and reduced user experience.

No password policy bypass was observed during
the performed tests.

### Recommended Resolution

Align mobile password validation and its displayed
error messages with the configured Clerk policy.

### Retesting Requirements

- Verify passwords shorter than 8 characters.
- Verify passwords between 8 and 14 characters.
- Verify an acceptable password of 15 or more characters.
- Verify mismatched password confirmation.
- Confirm consistent messages across both platforms.

### Resolution Status

Awaiting developer investigation and QA retesting.

---

## Additional Observation - Dependency Security

The mobile dependency installation reported:

- Four moderate severity vulnerabilities.
- Two deprecated packages.
- Two package install-script approval warnings.

The installation completed successfully.

Dependency vulnerabilities require further review.
No forced dependency upgrades were performed.
These observations are not yet confirmed application
security defects.

---

## OBS-002 - Temporary Token Validity After Logout

- Reported By: Abdullah Khan
- Related QA Task: SCRUM-95
- Related Development Task: SCRUM-94
- Category: Session Security
- Status: Security Review Required

### Actual Result

The active Clerk session became false after logout.

The previously issued token returned HTTP 200
approximately 2 seconds after logout and HTTP 401
after another 90 seconds.

### Impact

A previously issued token can temporarily retain
access to the tested protected endpoint after logout.

### Recommendation

Review token lifetime and session revocation
requirements. If immediate invalidation is required,
implement appropriate server-side enforcement.

---

## OBS-003 - Potential Account Enumeration

- Reported By: Abdullah Khan
- Related QA Task: SCRUM-95
- Category: Authentication Security
- Status: Security Review Required

### Actual Result

An unregistered email displays:
Couldn't find your account.

An incorrect password displays:
Password is incorrect.

### Impact

Different authentication error messages may reveal
whether an email address is registered.

### Recommendation

Review Clerk authentication settings, rate limits
and generic error-message options before production.

Exploitability has not been independently established.

---

## OBS-005 - Technical Onboarding Network Error

- Reported By: Abdullah Khan
- Related QA Task: SCRUM-101
- Related Development Task: SCRUM-100
- Component: Mobile Onboarding
- Suggested Severity: Low
- Status: Open - Usability Review

### Steps to Reproduce

1. Proceed to the onboarding review screen.
2. Select valid fitness preferences.
3. Stop the local backend.
4. Click Complete Setup.

### Actual Result

The application displays Failed to fetch.

Selected preferences remain intact and the
submission can be retried.

### Expected Result

Display a clear, user-friendly connection error.

### Recommended Resolution

Replace the technical network error with:

Unable to connect to the server. Please try again.

### Retesting Requirements

Verify error handling, preference preservation
and successful submission after backend recovery.

---

## OBS-006 - Placeholder Dashboard Information

- Reported By: Abdullah Khan
- Related QA Tasks: SCRUM-101 and SCRUM-98
- Related Development Task: SCRUM-96
- Component: Mobile Dashboard
- Classification: Integration Observation
- Status: Scope Review Required

### Actual Result

After successful onboarding, the dashboard
displays the name Alex and sample fitness
statistics.

The selected experience level was Intermediate,
while the dashboard displayed a beginner workout.

### Expected Result

When personalization is implemented, dashboard
information should reflect the authenticated
user and their saved preferences.

### Recommendation

Confirm whether the values are intentional
Sprint 1 placeholders.

Replace them with real user-specific information
during the appropriate integration sprint.

This is not classified as a blocking Sprint 1
defect without confirmation of the required scope.
