# ASHA Voice: Build Plan

A health worker speaks a visit note, AI turns it into a structured record, and a supervisor sees which follow-ups are due.  
**AI-Battle Theme:** Health & Wellness

## Flow

```text
 [ASHA worker] --> [browser] <--login, read, save--> [Firebase Auth + Firestore]
                       |
                       | audio + Firebase ID token
                       v
                  [our server] --> [Groq Whisper] --> [Groq LLM]
                       |                                  |
                       +<----------- draft record --------+
                       v
            worker checks and saves --> supervisor dashboard

 [GitHub repo] --auto deploy--> [server host]
```

## Speech to Text

The browser records audio and our server sends it to Groq, so the API key stays private. Use `whisper-large-v3`, and pass the chosen language (`hi`, `gu` or `en`). `whisper-large-v3-turbo` is faster and cheaper if accuracy holds up. Test Gujarati first with real recordings, including background noise. Typing is the fallback.

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React + Vite (simple, minimalistic UI), Firebase web SDK |
| Server | Node.js with Express: serves the pages and calls Groq |
| Database | Cloud Firestore |
| Login | Firebase Authentication (email and password) |
| AI | Groq: Whisper for speech, an LLM for structuring |
| Code | GitHub |
| Hosting | Render free tier, deployed from GitHub |

Firebase's free Spark plan covers login and Firestore but not Cloud Functions, which need the paid Blaze plan. That is why the Groq calls run on our own small server. GitHub Pages can't do this job, as it would expose the API key.

## Pages

| Page | What it does |
| --- | --- |
| Home | The problem and how it works |
| About | ASHA workers and data handling |
| Login / signup | Firebase email and password, with password rules |
| New visit | Dictate, review, save |
| Dashboard | Visits, urgent cases, follow-ups due |
| Contact | Feedback form, saved to the database |

## Data

| Collection | Fields | Who can access |
| --- | --- | --- |
| `users/{uid}` | `name`, `email`, `role` | Own profile; `role` cannot be self-edited |
| `visits/{id}` | `workerId`, `patient`, `visitType`, `summary`, `followUpDate`, `urgent`, `createdAt` | Worker: own visits. Supervisor: all |
| `feedback/{id}` | `name`, `message`, `createdAt` | Anyone can send; supervisor reads |

Enforce this in Firestore security rules. New users are workers; make a supervisor by changing the role in the Firebase console.

## Secrets

The server verifies the Firebase ID token before calling Groq. Keep the Groq key and any Firebase service account file in environment variables, list `.env` in `.gitignore`, and never commit them. The Firebase web config is safe to publish as long as the security rules are strict.

## Requirements

| # | Requirement | How we meet it |
| --- | --- | --- |
| 1 | Multi-language | English, Hindi, Gujarati switcher in the navbar |
| 2 | Accessibility | Font size, dark mode, alt text, semantic headings, small images |
| 3 | Authentication | Signup, login, password rules, name shown after login |
| 4 | Database | Firestore stores and displays visits, users and feedback |
| 5 | Multipage | The six pages above |
| 6 | Responsive | Mobile first |
| 7 | Real problem | Spoken notes replace handwritten records |
| 8 | Performance | No frameworks or large media |
| 9 | API | Groq turns speech into a record |
| 10 | GitHub | Commit after each phase |

## Build Order

| Phase | Work | Done when |
| --- | --- | --- |
| 1 | GitHub repo, Firebase project, login, security rules | A user can sign up and log in |
| 2 | Typed visit form and dashboard | A record saves and shows |
| 3 | AI structuring | A Hindi note fills the form |
| 4 | Voice input | A recorded Gujarati note becomes text |
| 5 | Languages and accessibility | All pages switch cleanly |
| 6 | Testing, deploy, README | Demo runs on a phone |

## Risks

| Risk | Fallback |
| --- | --- |
| Speech is misheard | Worker edits the draft before saving |
| Groq fails or hits its limit | Fill the form by hand |
| Noisy demo room | Have a sample note ready to paste |
| Privacy | Dummy patient data only |

## Demo Script

Log in as a worker, dictate a Gujarati note about an invented pregnant patient, correct one field, save. Log in as supervisor and show the follow-up.
