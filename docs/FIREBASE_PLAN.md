# Firebase integration plan (NOT connected yet)

The site works fully without any backend. All persistence goes through two interfaces in
`src/services/types.ts`:

- `ProgressRepository` (`load`, `save`, `reset`): visitor progress, counter, achievements, found secrets.
  Today: `localProgress.ts` (browser localStorage).
- `AnalyticsService` (`track`): currently a no-op.

## When you are ready
1. `npm i firebase`, create `src/services/firebase/` (init + `FirestoreProgressRepository`, optional anonymous Auth).
2. Read config from `import.meta.env.VITE_FIREBASE_*` (see `.env.example`). Never commit real keys to a public repo.
3. Swap the exports in `src/services/index.ts`. No component or hook needs to change.
4. Keep anonymous play working: fall back to the local repository when offline or signed out.
5. Suggested Firestore shape: `visitors/{uid}` holding the same fields as the `Progress` type in `src/types.ts`.

No payment, checkout or billing code exists or is planned.
