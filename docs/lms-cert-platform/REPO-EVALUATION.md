# Open-Source Repository Evaluation (Phase 1 desk review)

| Repo | Purpose | Licence (verify before use) | Initial fit | Risks / checks before install |
|---|---|---|---|---|
| https://github.com/moodle/moodle | Core LMS | GPL-3.0 (confirm release) | Primary LMS foundation | Select stable supported release; verify PHP/DB matrix; enable web services; cron; harden config; separate hosting |
| https://github.com/eLearning-BS23/moodle-quizaccess_proctoring | Moodle quiz proctoring | Check repo licence | Primary proctoring candidate | Verify Moodle/PHP compatibility, maintenance, evidence storage, privacy controls, no paid dependency, event schema |
| https://github.com/saylordotorg/moodle-quizaccess_proctoring | Proctoring alternative | Check repo licence | Fallback | Compare fork divergence/security/maintenance against BS23 |
| https://github.com/amaanwarsi/Proctora | Experimental proctoring reference | Check repo licence | Reference only | Not production-primary; use for ideas, not core dependency |
| https://github.com/SafeExamBrowser | High-security exam browser | Check components/licences | Optional high-security mode | Requires client install/workflow; use only as configurable exam mode |
| https://github.com/mdjnelson/moodle-mod_customcert | PDF certificate templates | GPL-3.0 (confirm) | Primary cert template/PDF candidate | Moodle compatibility; template/QR/custom fields; issuance trigger; verification URL support |
| https://github.com/Schroedinger-Hat/certo | Digital credentials | Check repo licence | Evaluate for OB3/VC | Maintenance/activity, OB3/VC fit, key management, API stability |
| https://github.com/blockchain-certificates | Blockchain credential reference | Check repo licences | Optional reference only | Operational complexity, key custody; do not make mandatory |
| https://github.com/1EdTech/digital-credentials-public-validator | OB3/VC validation | Check licence | Validation/interoperability tool | Use for test/validation pipeline; not issuance engine |

## Mandatory gate before any install
1. Confirm latest release/tag and commit activity.
2. Confirm licence and attribution obligations.
3. Confirm Moodle/PHP/DB compatibility matrix.
4. Review security advisories/issues.
5. Confirm no hidden paid API dependency.
6. Test in staging with real flows.
7. Document rollback.
