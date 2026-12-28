# Task 3: Journey Planner in JavaScript

Live page: https://jyothiprasanna30.github.io/YOUR-REPO/

A page that shows the direct boats between two jetties of the fictional Nadipaar Ferry Co-operative.

## How does my program find a boat?

The program first reads the jetties and trips from `data/network.json` and fills the From and To lists. When I press "Show boats", it goes through every trip in the file. For each trip, it looks for the From jetty in the list of stops. Then it looks for the To jetty only in the stops after that, so a boat going the wrong way is not counted. If both are found, it saves the departure time at From and the arrival time at To. It sorts the saved boats by departure time and shows each one with its route and days. If From and To are the same, or no trip fits, the page says so in words.

## Limits

It shows direct boats only, from the normal timetable. It does not handle changes between boats, dates, cancellations or closed jetties.

## Run it on a computer

Run `python -m http.server 8000` in this folder and open `http://localhost:8000/`.
