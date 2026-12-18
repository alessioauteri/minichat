# Minichat

Una semplice webapp di mini-chat realizzata con **React** (Vite + Tailwind CSS v4), **FastAPI** (Psycopg 3) e **PostgreSQL**.

## Come funziona

- **Utente attivo:** nell'header è presente un menu a tendina (`Utente`) per scegliere il mittente attivo (es. `tizio` o `caio`), così da poter aprire due schede del browser con utenti diversi e vedere i messaggi allinearsi a destra (propri) o a sinistra (altrui).
- **Backend (`backend/main.py`):**
  - `GET /health`: verifica la connessione al database.
  - `GET /messages`: restituisce tutti i messaggi ordinati per `created_at ASC, id ASC`.
  - `POST /messages`: valida il body JSON con Pydantic (`sender` e `content` non vuoti), salva il messaggio su PostgreSQL e lo restituisce con status `201`.
- **Frontend (`frontend/src/`):**
  - Carica i messaggi all'avvio tramite `useEffect` + `fetch`.
  - Invia nuovi messaggi con `POST /messages` (click sul pulsante o tasto Invio), aggiorna la lista e mantiene il focus sull'input.

## Setup locale

### 1. Database (PostgreSQL)
Crea un database (es. `minichat`) ed esegui lo schema in `sql/01_schema.sql`:

```bash
psql -U <utente_postgres> -d minichat -f sql/01_schema.sql
```

### 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```
Modifica `backend/.env` inserendo la tua `DATABASE_URL` reale, poi avvia il server:
```bash
uvicorn main:app --reload
```
Il backend sarà disponibile su `http://localhost:8000` (documentazione interattiva su `/docs`).

### 3. Frontend (React + Vite)
In un altro terminale:
```bash
cd frontend
npm install
npm run dev
```
Apri `http://localhost:5173` nel browser.
