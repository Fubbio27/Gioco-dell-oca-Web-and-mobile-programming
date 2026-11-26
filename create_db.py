import sqlite3

def init_db(DB):
    with sqlite3.connect(DB) as conn:
        c = conn.cursor()
        c.execute('''CREATE TABLE IF NOT EXISTS users (
                        id TEXT PRIMARY KEY,
                        username TEXT UNIQUE,
                        password TEXT
                    )''')
        # c.execute('''CREATE TABLE IF NOT EXISTS games (
        #                 id TEXT PRIMARY KEY,
        #                 status TEXT,
        #                 current_turn TEXT,
        #                 winner TEXT,
        #                 special_cells TEXT,
        #             )''')
        c.execute('''CREATE TABLE IF NOT EXISTS games (
                id TEXT PRIMARY KEY,
                status TEXT,
                current_turn TEXT,
                winner TEXT DEFAULT NULL,
                special_cells TEXT,
                max_players INTEGER DEFAULT 4,  
                player_count INTEGER DEFAULT 1, 
                max_cells INTEGER DEFAULT 63    
             )''')
        c.execute('''CREATE TABLE IF NOT EXISTS game_players (
                        game_id TEXT,
                        user_id TEXT,
                        position INTEGER,
                        is_cpu INTEGER,
                        skip_turn INTEGER DEFAULT 0,
                        PRIMARY KEY (game_id, user_id),
                        FOREIGN KEY(game_id) REFERENCES games(id),
                        FOREIGN KEY(user_id) REFERENCES users(id)
                    )''')
        conn.commit()
        

if __name__ == "__main__":
    DB = 'database/gioco_dell_oca.db'
    init_db(DB)
    print("Database creato e inizializzato.")
