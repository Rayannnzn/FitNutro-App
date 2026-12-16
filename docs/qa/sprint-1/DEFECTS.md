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
