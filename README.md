# JobTrackr

A job application tracker with a resume keyword checker, built with HTML, CSS and vanilla JavaScript.

**Live demo:** https://labhanshi-sharma.github.io/jobtrackr/

## Features

- Board with Applied, Interview, Offer and Rejected columns
- Add, edit, delete, search and filter applications
- Drag and drop, or change status from a dropdown
- Follow-up reminders for due applications
- Resume keyword check against a job description
- CSV export
- Dark mode and responsive layout
- Data stays in your browser (`localStorage`)

## Project structure

```
jobtrackr/
├── index.html       # home
├── board.html
├── matcher.html
├── dashboard.html
├── about.html
├── css/style.css
├── js/app.js       # board, form, export, theme
├── js/storage.js   # save and load data
├── js/matcher.js   # keyword checker
└── README.md
```

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a browser, or use the Live Server extension in VS Code.

## Limitations

- Data is not synced between devices.
- The keyword checker only looks for skills listed in `js/matcher.js`. It is not a full ATS score.

## Author

Labhanshi Sharma · [Portfolio](https://labhanshi-sharma.github.io)
