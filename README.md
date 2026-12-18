# Debt Manager

A web app for tracking who owes you, whom you owe, and how much is left to pay. Amounts are in somoni (TJS).

**[Open the live site](https://debt-manager-one.vercel.app)**

<picture>
<source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/debts-dark.png">
<img src="docs/screenshots/debts-light.png" alt="The debts page: totals at the top, search and filters, and a table with a progress bar for each debt">
</picture>

<sub>The people and amounts in the screenshot are made up.</sub>

## What it does

- **Offsets mutual debts.** If Farrukh owes you 500 and you borrow 200 from him, the app lowers his debt to 300 and adds nothing new.
- **Tracks partial payments.** Every debt shows what has been paid, what is left and the due date.
- **Adds up the totals.** You see what you are owed, what you owe and the difference.
- **Finds any debt.** Search by name, filter by contact or folder, and sort by date, amount or name.
- **Groups contacts in folders**, such as friends or work, with a balance for each folder.
- **Exports to CSV**, keeping the filters you have set.
- **Light and dark themes**, with an interface in Russian and English.

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, React Router, React Hook Form, Axios and MUI icons.

When the access token expires, an Axios interceptor refreshes it and repeats the request, so you stay signed in.

## Run it locally

You need Node.js 20.19 or newer, or 22.12 or newer.

```bash
git clone https://github.com/theAbuumar/DebtManager.git
cd DebtManager
npm install
npm run dev
```

The app talks to a separate backend. Its address is set in `.env`:

```
VITE_api=https://your-backend.example.com/api
```

## Project structure

```
src/
  components/   forms, dialogs, navigation, welcome screen
  layout/       sidebar and header around every page
  pages/        dashboard, debts, folders
  store/        Zustand store with the API calls
  utils/        Axios client, token refresh, translations
```
