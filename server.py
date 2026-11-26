from flask import Flask, request, jsonify
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
import random
import json
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["*"])
DB = 'database/gioco_dell_oca.db'

# Caselle con penalità (es. perdi un turno o torna indietro di X)
PENALTY_CELLS = {
    6: {'type': 'back', 'value': 2},
    19: {'type': 'back', 'value': 3},
    31: {'type': 'skip', 'value': 1},
    52: {'type': 'back', 'value': 4},
    58: {'type': 'skip', 'value': 1},
}


# Testata e funziona
@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data['username']
    password = generate_password_hash(data['password'])
    user_id = str(uuid.uuid4())

    try:
        with sqlite3.connect(DB) as conn:
            conn.execute("INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
                         (user_id, username, password))
        return jsonify({'message': 'User registered successfully'})
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Username already exists'}), 400

# Testata e funziona


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data['username']
    password = data['password']

    with sqlite3.connect(DB) as conn:
        c = conn.cursor()
        c.execute("SELECT id, password FROM users WHERE username=?", (username,))
        result = c.fetchone()
        if result and check_password_hash(result[1], password):
            return jsonify({'message': 'Login successful', 'user_id': result[0]})
        return jsonify({'error': 'Invalid credentials'}), 401
    
@app.route('/get_username/<user_id>', methods=['GET'])
def get_username(user_id):
    conn= sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("SELECT username FROM users WHERE id=?", (user_id,))
    result = c.fetchone()
    if result:
        return jsonify({'Username cercato': result[0]}), 200
    else:
        return jsonify({'error': f'Nessun utente trovato per ID: {user_id}'}), 404

def generate_random_special_cells(info=None):
    # raccolta parametri
    if info is None:
        info = request.get_json() or {}
    user_id   = info.get('user_id')
    game_id   = info.get('game_id')
    num_cells = info.get('num_cells', 5)
    max_cells = info.get('max_cells', 63)

    # validazioni
    if not user_id or not game_id:
        return jsonify({'error': 'UserID e Game ID obbligatori'}), 400

    # generazione randomica
    cells = {}
    positions = random.sample(range(2, max_cells), num_cells)
    for pos in positions:
        t = random.choice(['back','forward','skip'])
        v = random.randint(1,3) if t in ['back','forward'] else 1
        cells[pos] = {'type': t, 'value': v}

    #  salvataggio in DB (riusa la route via chiamata interna)
    resp = set_special_cells_internal(game_id, user_id, cells)
    if resp[1] != 200:
        return resp  # propaga l’errore se avvenuto

    # risposta di successo
    return jsonify({
        'message': 'Caselle speciali generate e salvate',
        'cells': cells
    }), 200

def set_special_cells_internal(game_id, user_id, cells):
    try:
        with sqlite3.connect(DB) as conn:
            c = conn.cursor()
            # verifiche identiche a quelle in /set_special_cells
            c.execute(
                "SELECT user_id FROM game_players WHERE game_id=? AND is_cpu=0 LIMIT 1",
                (game_id,)
            )
            creator = c.fetchone()
            if not creator or creator[0] != user_id:
                return jsonify({'error': 'Solo il creatore può impostare le celle'}), 403

            c.execute("SELECT status FROM games WHERE id=?", (game_id,))
            if c.fetchone()[0] != 'waiting':
                return jsonify({'error': 'Le celle si impostano solo prima di iniziare'}), 400

            # update
            conn.execute(
                "UPDATE games SET special_cells=? WHERE id=?",
                (json.dumps(cells), game_id)
            )
        return jsonify({'message': 'OK'}), 200
    except sqlite3.Error as e:
        return jsonify({'error': 'DB error', 'details': str(e)}), 500


@app.route('/set_special_cells', methods=['POST'])
def set_special_cells():
    info = request.get_json() or {}
    return set_special_cells_internal(
        info.get('game_id'),
        info.get('user_id'),
        info.get('cells')
    )
    
@app.route('/lista_games/<user_id>', methods=['GET'])
def all_games(user_id):
    """
    Restituisce tutte le partite disponibili (in stato 'waiting') 
    dove l'utente specificato non è già un giocatore
    """
    try:
        with sqlite3.connect(DB) as conn:
            conn.row_factory = sqlite3.Row  # Permette accesso alle colonne per nome
            c = conn.cursor()
            # Query che cerca partite waiting dove l'utente non è già presente
            c.execute('''
                SELECT 
                    g.id as game_id,
                    g.status,
                    g.max_players,
                    g.player_count as current_players,
                    (
                        SELECT u.username 
                        FROM game_players gp
                        JOIN users u ON gp.user_id = u.id
                        WHERE gp.game_id = g.id AND gp.is_cpu = 0
                        LIMIT 1
                    ) as creator
                FROM 
                    games g
                WHERE 
                    g.status = 'waiting'
                    AND g.player_count < g.max_players
                    AND NOT EXISTS (
                        SELECT 1 
                        FROM game_players gp 
                        WHERE gp.game_id = g.id AND gp.user_id = ?
                    )
            ''', (user_id,))
            games = []
            for row in c.fetchall():
                game = dict(row)
                # Aggiungi informazioni aggiuntive se necessario
                games.append(game)
            
            return jsonify({
                'available_games': games,
                'count': len(games)
            }), 200
            
    except sqlite3.Error as e:
        print("Database error:", str(e)) 
        return jsonify({
            'error': 'Database error',
            'details': str(e)
        }), 500


@app.route('/create_game', methods=['POST'])
def create_game():
    data = request.get_json()
    user_id = data['user_id']
    vs_cpu = data['vs_cpu']
    max_players = data.get('max_players', 4)  # valore di default sarà 4 giocatori
    max_cells = data.get('max_cells', 63)     # numero caselle standard 63 caselle
    num_cells = data['num_cells'] if 'num_cells' in list(data.keys()) != None else 5  # numero di caselle speciali da generare
    manual_cells = data.get('cells')
    cells = data['cells'] if 'cells' in list(data.keys()) != None else None
    game_id = str(uuid.uuid4())
    if manual_cells:
        special_cells = manual_cells
    else:
        positions = random.sample(range(2, max_cells), num_cells)
        special_cells = {}
        for pos in positions:
            cell_type = random.choice(['back','forward','skip'])
            value     = random.randint(1,3) if cell_type in ['back','forward'] else 1
            special_cells[pos] = {'type': cell_type, 'value': value}
    try:
        with sqlite3.connect(DB) as conn:
            c = conn.cursor()
            # Verifico che l'utente esiste
            c.execute("SELECT 1 FROM users WHERE id=?", (user_id,))
            if not c.fetchone():
                return jsonify({'error': 'User not found'}), 404
            # Creo la partita nel database
            c.execute('''
                    INSERT INTO games 
                    (id, status, current_turn, max_players, max_cells, player_count, special_cells) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    game_id,
                    'waiting',    # Stato iniziale
                    user_id,     # Primo turno al creatore
                    max_players,
                    max_cells,
                    1,           # Inizia con 1 giocatore
                    json.dumps(special_cells)  # Salva le celle speciali come JSON
                ))
            player_count = 1
            # conn.execute("INSERT INTO games (id, status, current_turn, winner) VALUES (?, ?, ?, ?)",
            #              (game_id, 'waiting', user_id, None))
            conn.execute("INSERT INTO game_players (game_id, user_id, position, is_cpu) VALUES (?, ?, ?, ?)",
                        (game_id, user_id, 0, 0))
            if vs_cpu:
                    cpu_id   = str(uuid.uuid4())
                    cpu_name = 'CPU_' + cpu_id[:5]

                    # Inserisco l’utente CPU
                    conn.execute(
                    "INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
                    (cpu_id, cpu_name, '')
                    )
                    conn.execute(
                    "INSERT INTO game_players (game_id, user_id, position, is_cpu) VALUES (?, ?, ?, ?)",
                    (game_id, cpu_id, 0, 1)
                    )

                    # Aggiorno il conteggio giocatori e, se completo, metto lo status in 'ongoing'
                    new_count = 2  # creatore + 1 CPU
                    if new_count == max_players:
                        conn.execute(
                        "UPDATE games SET status='ongoing', player_count=? WHERE id=?",
                        (new_count, game_id)
                        )
                    else:
                        conn.execute(
                        "UPDATE games SET player_count=? WHERE id=?",
                        (new_count, game_id)
                        )      
        return jsonify({
                    'message': 'Game created successfully',
                    'game_id': game_id,
                    'status': 'waiting',
                    'max_players': max_players,
                    'current_players': 1,
                    'max_cells': max_cells,
                    'special_cells': PENALTY_CELLS
                }), 201
    except sqlite3.Error as e:
        print("Database error:", str(e)) 
        return jsonify({'error': 'Database error', 'details': str(e)}), 500
    
@app.route('/join_game', methods=['POST'])
def join_game():
    data = request.get_json()
    user_id = data['user_id']    
    with sqlite3.connect(DB) as conn:
        c = conn.cursor()
        c.execute('''
                SELECT 
                    g.id as game_id,
                    g.status,
                    g.max_players,
                    g.player_count as current_players,
                    (
                        SELECT u.username 
                        FROM game_players gp
                        JOIN users u ON gp.user_id = u.id
                        WHERE gp.game_id = g.id AND gp.is_cpu = 0
                        LIMIT 1
                    ) as creator
                FROM 
                    games g
                WHERE 
                    g.status = 'waiting'
                    AND g.player_count < g.max_players
                    AND NOT EXISTS (
                        SELECT 1 
                        FROM game_players gp 
                        WHERE gp.game_id = g.id AND gp.user_id = ?
                    )
            ''', (user_id,))
        game = c.fetchone()   
        if game:
            game_id = game[0]
            status = game[1]
            max_players = game[2]
            current_players = game[3]
            print("join game", game_id, user_id, status, current_players, max_players)
            
            if current_players +1 == max_players:
                conn.execute("""
                             UPDATE games 
                             SET status='ongoing',
                             player_count= ?
                             WHERE id=?
                             """, (current_players+1, game_id,))
            else:
                conn.execute("""
                             UPDATE games 
                             SET player_count= ?
                             WHERE id=?
                             """, (current_players + 1, game_id))
            
            c.execute("INSERT INTO game_players (game_id, user_id, position, is_cpu) VALUES (?, ?, ?, ?)",
                         (game_id, user_id, 0, 0))
            return jsonify({'message': 'Joined game', 'game_id': game_id})
            
            
            
            
        return jsonify({'error': 'Non ci sono partite disponibili'}), 404

@app.route('/roll_dice', methods=['POST'])
def roll_dice():
    data = request.get_json()
    user_id = data['user_id']
    game_id = data['game_id']
    dice = random.randint(1, 6)

    with sqlite3.connect(DB) as conn:
        c = conn.cursor()

        # Gioco già finito?
        c.execute("SELECT * FROM games WHERE id=? AND status='finished'", (game_id,))
        if c.fetchone():
            return jsonify({'error': 'Game already finished'}), 400

        # È il turno giusto?
        c.execute("SELECT current_turn FROM games WHERE id=?", (game_id,))
        current_turn = c.fetchone()
        if not current_turn or current_turn[0] != user_id:
            return jsonify({'error': 'Not your turn'}), 403

        # Recupera posizione, max celle, e skip
        c.execute("SELECT max_cells FROM games WHERE id=?", (game_id,))
        max_cells = c.fetchone()[0]

        c.execute("SELECT position, skip_turn FROM game_players WHERE game_id=? AND user_id=?", (game_id, user_id))
        row = c.fetchone()
        pos, skip = row

        if skip:
            conn.execute("UPDATE game_players SET skip_turn=0 WHERE game_id=? AND user_id=?", (game_id, user_id))
            # Avanza turno
            c.execute("SELECT user_id FROM game_players WHERE game_id=?", (game_id,))
            players = [r[0] for r in c.fetchall()]
            next_turn = players[(players.index(user_id) + 1) % len(players)]
            conn.execute("UPDATE games SET current_turn=? WHERE id=?", (next_turn, game_id))
            return jsonify({'message': 'Turn skipped due to penalty'})

        # Movimento base
        new_pos = pos + dice

        # Carica celle speciali da DB
        c.execute("SELECT special_cells FROM games WHERE id=?", (game_id,))
        result = c.fetchone()
        special_cells = json.loads(result[0]) if result and result[0] else {}

        # Applica penalità
        penalty = special_cells.get(str(new_pos))  # ← le chiavi sono stringhe!
        if penalty:
            if penalty['type'] == 'back':
                new_pos = max(1, new_pos - penalty['value'])  # evita posizione 0
            elif penalty['type'] == 'skip':
                conn.execute("UPDATE game_players SET skip_turn=1 WHERE game_id=? AND user_id=?", (game_id, user_id))
            elif penalty['type'] == 'forward':
                new_pos = min(max_cells, new_pos + penalty['value'])  # evita di andare oltre la fine

        # Rimbalzo finale
        if new_pos > max_cells:
            new_pos = max_cells - (new_pos - max_cells)

        # Gestione vittoria o update normale
        if new_pos == max_cells:
            conn.execute("UPDATE games SET status='finished', winner=? WHERE id=?", (user_id, game_id))
        conn.execute("UPDATE game_players SET position=? WHERE game_id=? AND user_id=?", (new_pos, game_id, user_id))

        # Turno successivo
        c.execute("SELECT user_id FROM game_players WHERE game_id=?", (game_id,))
        players = [r[0] for r in c.fetchall()]
        next_turn = players[(players.index(user_id) + 1) % len(players)]
        conn.execute("UPDATE games SET current_turn=? WHERE id=?", (next_turn, game_id))

    return jsonify({'message': 'Dice rolled', 'dice': dice, 'new_position': new_pos, 'previous_position': pos})

@app.route('/game_state/<game_id>', methods=['GET'])
def game_state(game_id):
    with sqlite3.connect(DB) as conn:
        c = conn.cursor()
        c.execute("SELECT * FROM games WHERE id=?", (game_id,))
        game = c.fetchone()
        
        print(game)
        
        if not game:
            return jsonify({'error': 'Game not found'}), 404

        c.execute(
            "SELECT user_id, position, is_cpu, skip_turn FROM game_players WHERE game_id=?", (game_id,))
        players = [{'user_id': row[0], 'position': row[1], 'is_cpu': bool(
            row[2]), 'skip_turn': bool(row[3])} for row in c.fetchall()]
        
        

        return jsonify({
            'game': {
                'id': game[0],
                'status': game[1],
                'current_turn': game[2],
                'winner': game[3],
                'players': players,
                "special_cells": json.loads(game[-4]) if game[-4] else {},
                "max_cells": game[-1],
            }
        })


if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True, port=5000)
