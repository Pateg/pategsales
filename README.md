# PategSales - Offline Installable Prospect App
## Termux
```
cd ~/pategsales
npm install
cp .env.example .env   # edit DATABASE_URL if you have Postgres, or leave empty
npm start
```
Open http://127.0.0.1:3000 in Chrome > menu > Install app.
Works offline after first load. Data saved in localStorage, Sync button pushes to PostgreSQL.
## PostgreSQL
```
psql $DATABASE_URL -f schema.sql
```
