# TerraLearn data protection pack (draft, not legal advice)
Fill every [BRACKET]. Have a Nigerian lawyer check this before relying on it.

## 1. Terms for schools and organisations
Between TerraLearn [LEGAL ENTITY NAME] and [SCHOOL/ORGANISATION], dated [DATE].
1. The Organisation adds a learner only after the learner's parent or legal guardian has consented, and keeps proof of that consent (signed form or equivalent) showing name, date and learner.
2. The Organisation shows TerraLearn that proof within 7 days of a request.
3. Data held: learner name, class or centre, learner code, password (stored hashed), interests and learning activity. No other data about a child is to be uploaded.
4. TerraLearn uses it only to provide the learning service and reporting. It does not sell it or use it for advertising.
5. Each side tells the other within 24 hours of discovering a breach affecting this data.
6. When a parent withdraws consent, the Organisation tells TerraLearn within 3 working days; TerraLearn deletes or anonymises the data.
7. On ending the agreement, data is deleted within [90] days unless a parent keeps the learner account or the law requires retention.
Signed: ____________ (Organisation)   ____________ (TerraLearn)

### Parent/guardian consent form (for schools to collect)
I, [name], parent/guardian of [child], agree to [school] creating a TerraLearn account for my child and to TerraLearn holding their name, class and learning activity, as described at terralearn.org/privacy. I can withdraw this at any time through the school or [PRIVACY EMAIL].
Signature, phone, date: ____________

## 2. Requests to see, correct or delete data
Owner: [NAME]. Backup: [NAME]. Inbox: [PRIVACY EMAIL].
1. Log the request (date, who, what) and acknowledge within 3 working days.
2. Verify identity. For a child, verify the requester is the parent or guardian (through the school, or the linked parent account).
3. Search: learning database, CMS (subscribers, inquiries, waitlist), Resend, PostHog.
4. Export, correct or delete. Target: within 30 days (internal target).
5. Reply, and record what was done. If refusing any part, say why and that they may complain to the Nigeria Data Protection Commission.

## 3. Breach plan
Lead: [NAME]. Backup: [NAME].
1. Contain: revoke sessions, rotate keys (database, Resend, R2, auth secrets), disable affected accounts.
2. Record the time you became aware. The 72-hour clock starts then.
3. Assess: what data, how many people, whether children, what harm is likely.
4. If there is a risk to people's rights, notify the Commission within 72 hours. Send what you know and follow up.
5. If the risk is high, tell affected parents and schools immediately, in plain language.
6. Keep a written record of every breach, reported or not.

## 4. Providers and transfers
Confirm each is actually in use. Accept or sign each provider's data processing agreement (DPA), save a copy, record region and transfer basis.
| Provider | Used for | DPA saved | Region | Transfer basis |
|---|---|---|---|---|
| Vercel | hosting | | | |
| Neon | database | | | |
| Cloudflare R2 | files | | | |
| Resend | email | | | |
| PostHog | analytics | | | |
| Mux | video (if used) | | | |
| Google | sign-in | | | |
