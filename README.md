# Gioco dell'Oca — Cross-Platform Web & Mobile Game

**Gioco dell'Oca** is a full-stack Web and Mobile digital adaptation of the classic Italian board game (*Game of the Goose*), developed for the **Web and Mobile Programming** (*Programmazione Web e Mobile*, 9 CFU) course. The application features an **Ionic + Angular** cross-platform client, a **Python (Flask)** REST API backend, a **SQLite** database, and **Docker** containerization.

*Note: The technical documentation (`Documentazione.pdf`) included in this repository is written in **Italian**.*

## Main Functionalities

- **User Authentication & Registration:** Account creation with client-side password validation (minimum 6 characters, alphanumeric check) and login persistence via `localStorage` and `AuthService`.
- **Customizable Match Creation:** Support for **2 to 4 players** in either **Single-Player (vs CPU)** or **Multiplayer** mode, with configurable board sizes ranging from **15 to 80 cells**.
- **Manual & Automatic Special Cells:** Players can manually configure special board cells (advance/move back 1–3 cells or skip a turn) with duplicate/bounds validation, or let the Flask backend randomly generate and validate them.
- **Multiplayer Lobby & Matchmaking:** Open-match browser (*Partite Disponibili*) and real-time waiting lobby powered by 1-second HTTP polling (`/game_state/{gameId}`), automatically transitioning all players to the game board once the match status switches from `waiting` to `ongoing`.
- **Real-Time Board & Gameplay:** Dynamic grid rendering with multi-pawn grouping per cell, active turn highlighting, dice rolling (`POST`), automated CPU turns, special cell rule enforcement, and winner detection.

## Architecture & Technology Stack

- **Frontend (Web & Mobile):** Ionic Framework, Angular, TypeScript, HTML/SCSS
- **Backend & REST API:** Python, Flask (`server.py`), Postman (`gdo_collection.json`)
- **Database:** SQLite (`create_db.py`, `database/gioco_dell_oca.db`)
- **Deployment:** Docker (`Dockerfile`)

## Repository Structure

- `frontend/` — Ionic + Angular cross-platform client (`Login`, `Register`, `CreaPartita`, `ListaPartite`, `Lobby`, `Partita`).
- `server.py` — Flask REST API server handling authentication, matchmaking, special cell generation, and game state updates.
- `create_db.py` & `database/` — SQLite schema initialization and match/user persistence.
- `gdo_collection.json` — Postman collection for testing backend endpoints.
- `Dockerfile` — Container image definition for deployment.
- `Documentazione.pdf` — Technical documentation of frontend components and backend endpoints (in Italian).

## Author

- **Flavio Giarrusso** — B.Sc. in Computer Engineering, University of Palermo (*Università degli Studi di Palermo*)
