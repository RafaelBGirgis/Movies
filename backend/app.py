from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from datetime import datetime
from decimal import Decimal

app = Flask(__name__)
CORS(app)

#DATABASE CONFIG
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '098409rG!',
    'database': 'sakila'
}


def get_db():
    conn = mysql.connector.connect(**DB_CONFIG)
    return conn


def dict_rows(cursor):
    """Convert cursor results to list of dicts."""
    columns = [col[0] for col in cursor.description]
    rows = []
    for row in cursor.fetchall():
        d = {}
        for col, val in zip(columns, row):
            # Convert datetime/timedelta to string for JSON
            if isinstance(val, Decimal):
                d[col] = float(val)
            elif isinstance(val, datetime):
                d[col] = val.isoformat()
            elif hasattr(val, 'total_seconds'):
                d[col] = str(val)
            elif isinstance(val, set):
                d[col] = ', '.join(str(v) for v in val)
            elif isinstance(val, bytearray):
                d[col] = val.decode('utf-8', errors='replace')
            elif isinstance(val, bytes):
                d[col] = val.decode('utf-8', errors='replace')
            else:
                d[col] = val
        rows.append(d)
    return rows


#LANDING PAGE

@app.route('/api/films/top', methods=['GET'])
def get_top_films():
    """Feature 1: Top 5 rented films of all time"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT f.film_id, f.title, f.description, f.release_year, f.rating,
               f.rental_rate, f.length, c.name AS genre,
               COUNT(r.rental_id) AS rental_count
        FROM film f
        JOIN inventory i ON f.film_id = i.film_id
        JOIN rental r ON i.inventory_id = r.inventory_id
        LEFT JOIN film_category fc ON f.film_id = fc.film_id
        LEFT JOIN category c ON fc.category_id = c.category_id
        GROUP BY f.film_id, f.title, f.description, f.release_year, f.rating,
                 f.rental_rate, f.length, c.name
        ORDER BY rental_count DESC
        LIMIT 5
    ''')
    results = dict_rows(cursor)
    cursor.close()
    conn.close()
    return jsonify(results)


@app.route('/api/films/<int:film_id>', methods=['GET'])
def get_film_detail(film_id):
    """Feature 2: View film details"""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute('''
        SELECT f.film_id, f.title, f.description, f.release_year, f.rating,
               f.rental_rate, f.length, f.rental_duration, f.replacement_cost,
               f.special_features, c.name AS genre,
               COUNT(r.rental_id) AS rental_count
        FROM film f
        LEFT JOIN inventory i ON f.film_id = i.film_id
        LEFT JOIN rental r ON i.inventory_id = r.inventory_id
        LEFT JOIN film_category fc ON f.film_id = fc.film_id
        LEFT JOIN category c ON fc.category_id = c.category_id
        WHERE f.film_id = %s
        GROUP BY f.film_id, f.title, f.description, f.release_year, f.rating,
                 f.rental_rate, f.length, f.rental_duration, f.replacement_cost,
                 f.special_features, c.name
    ''', (film_id,))
    rows = dict_rows(cursor)
    if not rows:
        cursor.close()
        conn.close()
        return jsonify({"error": "Film not found"}), 404
    film = rows[0]

    # Cast
    cursor.execute('''
        SELECT a.actor_id, a.first_name, a.last_name
        FROM actor a
        JOIN film_actor fa ON a.actor_id = fa.actor_id
        WHERE fa.film_id = %s
        ORDER BY a.last_name, a.first_name
    ''', (film_id,))
    film['actors'] = dict_rows(cursor)

    cursor.close()
    conn.close()
    return jsonify(film)


@app.route('/api/actors/top', methods=['GET'])
def get_top_actors():
    """Top 5 actors that appear in the most rented films"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT a.actor_id, a.first_name, a.last_name,
               COUNT(DISTINCT f.film_id) AS film_count,
               COUNT(r.rental_id) AS rental_count
        FROM actor a
        JOIN film_actor fa ON a.actor_id = fa.actor_id
        JOIN film f ON fa.film_id = f.film_id
        JOIN inventory i ON f.film_id = i.film_id
        JOIN rental r ON i.inventory_id = r.inventory_id
        GROUP BY a.actor_id, a.first_name, a.last_name
        ORDER BY rental_count DESC
        LIMIT 5
    ''')
    results = dict_rows(cursor)
    cursor.close()
    conn.close()
    return jsonify(results)


@app.route('/api/actors/<int:actor_id>', methods=['GET'])
def get_actor_detail(actor_id):
    """Actor details + their top 5 rented films"""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute('''
        SELECT a.actor_id, a.first_name, a.last_name
        FROM actor a
        WHERE a.actor_id = %s
    ''', (actor_id,))
    rows = dict_rows(cursor)
    if not rows:
        cursor.close()
        conn.close()
        return jsonify({"error": "Actor not found"}), 404
    actor = rows[0]

    # Top 5 rented films for this actor
    cursor.execute('''
        SELECT f.film_id, f.title, f.release_year, f.rating,
               c.name AS genre, f.rental_rate,
               COUNT(r.rental_id) AS rental_count
        FROM film f
        JOIN film_actor fa ON f.film_id = fa.film_id
        JOIN inventory i ON f.film_id = i.film_id
        JOIN rental r ON i.inventory_id = r.inventory_id
        LEFT JOIN film_category fc ON f.film_id = fc.film_id
        LEFT JOIN category c ON fc.category_id = c.category_id
        WHERE fa.actor_id = %s
        GROUP BY f.film_id, f.title, f.release_year, f.rating, c.name, f.rental_rate
        ORDER BY rental_count DESC
        LIMIT 5
    ''', (actor_id,))
    actor['top_films'] = dict_rows(cursor)

    cursor.close()
    conn.close()
    return jsonify(actor)


#FILMS PAGE

@app.route('/api/films/search', methods=['GET'])
def search_films():
    """Feature 3: Search films by title, actor name, or genre"""
    q = request.args.get('q', '').strip()

    conn = get_db()
    cursor = conn.cursor()

    if not q:
        cursor.execute('''
            SELECT f.film_id, f.title, f.description, f.release_year, f.rating,
                   f.rental_rate, f.length, c.name AS genre
            FROM film f
            LEFT JOIN film_category fc ON f.film_id = fc.film_id
            LEFT JOIN category c ON fc.category_id = c.category_id
            ORDER BY f.title
            LIMIT 50
        ''')
    else:
        like = f'%{q}%'
        cursor.execute('''
            SELECT DISTINCT f.film_id, f.title, f.description, f.release_year,
                   f.rating, f.rental_rate, f.length, c.name AS genre
            FROM film f
            LEFT JOIN film_category fc ON f.film_id = fc.film_id
            LEFT JOIN category c ON fc.category_id = c.category_id
            LEFT JOIN film_actor fa ON f.film_id = fa.film_id
            LEFT JOIN actor a ON fa.actor_id = a.actor_id
            WHERE f.title LIKE %s
               OR c.name LIKE %s
               OR CONCAT(a.first_name, ' ', a.last_name) LIKE %s
            ORDER BY f.title
            LIMIT 50
        ''', (like, like, like))

    results = dict_rows(cursor)
    cursor.close()
    conn.close()
    return jsonify(results)


#CUSTOMERS PAGE

@app.route('/api/customers', methods=['GET'])
def get_customers():
    """Feature 4 & 5: View all customers with pagination + search/filter"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 5, type=int)
    q = request.args.get('q', '').strip()
    offset = (page - 1) * per_page

    conn = get_db()
    cursor = conn.cursor()

    if q:
        if q.isdigit():
            where = "WHERE c.customer_id = %s OR c.first_name LIKE %s OR c.last_name LIKE %s"
            params = (int(q), f'%{q}%', f'%{q}%')
        else:
            where = "WHERE c.first_name LIKE %s OR c.last_name LIKE %s"
            params = (f'%{q}%', f'%{q}%')

        cursor.execute(f"SELECT COUNT(*) AS cnt FROM customer c {where}", params)
        count = cursor.fetchone()[0]

        cursor.execute(f'''
            SELECT c.customer_id, c.first_name, c.last_name, c.email,
                   a.phone, CONCAT(a.address, ', ', ci.city) AS address,
                   c.active, c.create_date
            FROM customer c
            LEFT JOIN address a ON c.address_id = a.address_id
            LEFT JOIN city ci ON a.city_id = ci.city_id
            {where}
            ORDER BY c.customer_id
            LIMIT %s OFFSET %s
        ''', (*params, per_page, offset))
    else:
        cursor.execute("SELECT COUNT(*) AS cnt FROM customer")
        count = cursor.fetchone()[0]

        cursor.execute('''
            SELECT c.customer_id, c.first_name, c.last_name, c.email,
                   a.phone, CONCAT(a.address, ', ', ci.city) AS address,
                   c.active, c.create_date
            FROM customer c
            LEFT JOIN address a ON c.address_id = a.address_id
            LEFT JOIN city ci ON a.city_id = ci.city_id
            ORDER BY c.customer_id
            LIMIT %s OFFSET %s
        ''', (per_page, offset))

    customers = dict_rows(cursor)
    cursor.close()
    conn.close()

    total_pages = max(1, -(-count // per_page))
    return jsonify({
        "customers": customers,
        "total": count,
        "page": page,
        "per_page": per_page,
        "total_pages": total_pages
    })


@app.route('/api/customers', methods=['POST'])
def add_customer():
    """Feature 6: Add a new customer"""
    data = request.get_json()
    if not data or not data.get('first_name') or not data.get('last_name'):
        return jsonify({"error": "first_name and last_name are required"}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Sakila requires an address_id — create a minimal address record
    cursor.execute('''
        INSERT INTO address (address, district, city_id, phone, location)
        VALUES (%s, '', 1, %s, ST_GeomFromText('POINT(0 0)'))
    ''', (data.get('address', ''), data.get('phone', '')))
    address_id = cursor.lastrowid

    cursor.execute('''
        INSERT INTO customer (store_id, first_name, last_name, email, address_id, active)
        VALUES (1, %s, %s, %s, %s, 1)
    ''', (data['first_name'], data['last_name'], data.get('email', ''), address_id))
    new_id = cursor.lastrowid
    conn.commit()

    # Return the new customer
    cursor.execute('''
        SELECT c.customer_id, c.first_name, c.last_name, c.email,
               a.phone, a.address, c.active, c.create_date
        FROM customer c
        LEFT JOIN address a ON c.address_id = a.address_id
        WHERE c.customer_id = %s
    ''', (new_id,))
    customer = dict_rows(cursor)
    cursor.close()
    conn.close()
    return jsonify(customer[0] if customer else {"customer_id": new_id}), 201


@app.route('/api/customers/<int:customer_id>', methods=['GET'])
def get_customer_detail(customer_id):
    """Feature 7: View customer details + rental history"""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute('''
        SELECT c.customer_id, c.first_name, c.last_name, c.email,
               a.phone, CONCAT(a.address, ', ', ci.city) AS address,
               c.active, c.create_date
        FROM customer c
        LEFT JOIN address a ON c.address_id = a.address_id
        LEFT JOIN city ci ON a.city_id = ci.city_id
        WHERE c.customer_id = %s
    ''', (customer_id,))
    rows = dict_rows(cursor)
    if not rows:
        cursor.close()
        conn.close()
        return jsonify({"error": "Customer not found"}), 404
    customer = rows[0]

    # Rental history
    cursor.execute('''
        SELECT r.rental_id, r.rental_date, r.return_date,
               f.title, f.film_id
        FROM rental r
        JOIN inventory i ON r.inventory_id = i.inventory_id
        JOIN film f ON i.film_id = f.film_id
        WHERE r.customer_id = %s
        ORDER BY r.rental_date DESC
    ''', (customer_id,))
    customer['rentals'] = dict_rows(cursor)

    cursor.close()
    conn.close()
    return jsonify(customer)

if __name__ == '__main__':
    try:
        test = mysql.connector.connect(**DB_CONFIG)
        test.close()
        print("Connected to Sakila database successfully!")
    except Error as e:
        print(f"ERROR: Could not connect to MySQL: {e}")
        print("Update DB_CONFIG in app.py with your credentials.")
        exit(1)

    app.run(debug=True, port=5000)