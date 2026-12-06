"""
backend/app.py — Single-entry Flask backend for NutriCart.
Initializes SQLite on startup, loads records into custom Python data structures
(Trie, BST, Circular Queue, Stack), and exposes JSON API routes + HTML frontend.
"""

import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from flask import Flask, jsonify, render_template, request
from database.database import init_db, fetch_all_groceries, fetch_all_meals
from backend.data_structures import GroceryTrie, PriceBST, CircularMealQueue, CartStack

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "frontend", "templates"),
    static_folder=os.path.join(BASE_DIR, "frontend", "static"),
)

# Initialize SQLite database and seed sample data if empty
init_db()

# Load persisted records into custom in-memory Python data structures
grocery_list = fetch_all_groceries()
meal_list = fetch_all_meals()

groceries_by_id = {item["id"]: item for item in grocery_list}

# 1. Build Trie for prefix autocomplete search
grocery_trie = GroceryTrie()
for grocery in grocery_list:
    grocery_trie.insert(grocery)

# 2. Build Binary Search Tree keyed by price for budget optimization
price_bst = PriceBST()
for grocery in grocery_list:
    price_bst.insert(grocery)

# 3. Build Circular Queue (capacity 7) for weekly meal rotation
meal_queue = CircularMealQueue(capacity=7)
for meal in meal_list[:7]:
    meal_queue.enqueue(meal)

# 4. Initialize LIFO Stack for the active shopping cart
cart_stack = CartStack()


@app.route("/")
def index():
    """Serve the single-page NutriCart dashboard."""
    return render_template("index.html")


@app.route("/api/search", methods=["GET"])
def search_groceries():
    """Query the Trie by prefix (e.g., /api/search?q=pa)."""
    prefix = request.args.get("q", "")
    matches = grocery_trie.search_prefix(prefix)
    return jsonify({"query": prefix, "count": len(matches), "items": matches})


@app.route("/api/budget", methods=["GET"])
def filter_by_budget():
    """Query the Price BST via in-order traversal up to max_price."""
    raw_budget = request.args.get("max_price", "150")
    try:
        max_price = max(20.0, min(500.0, float(raw_budget)))
    except ValueError:
        return jsonify({"error": "Invalid max_price parameter"}), 400

    items = price_bst.items_under_budget(max_price)
    return jsonify({"max_price": max_price, "count": len(items), "items": items})


@app.route("/api/meals", methods=["GET"])
def get_meals():
    """Return the current 7-day Circular Queue meal schedule."""
    return jsonify(meal_queue.get_schedule())


@app.route("/api/meals/rotate", methods=["POST"])
def rotate_meal_day():
    """Dequeue today's completed meal and re-enqueue it at the rear."""
    completed = meal_queue.rotate_day()
    schedule = meal_queue.get_schedule()
    return jsonify({"completed_meal": completed, **schedule})


@app.route("/api/cart", methods=["GET"])
def get_cart():
    """Return current Shopping Cart LIFO stack summary."""
    return jsonify(cart_stack.summary())


@app.route("/api/cart/push", methods=["POST"])
def push_to_cart():
    """Push a grocery item onto the top of the CartStack."""
    payload = request.get_json(silent=True) or {}
    item_id = payload.get("item_id")
    if item_id not in groceries_by_id:
        return jsonify({"error": "Grocery item not found"}), 404

    cart_stack.push(groceries_by_id[item_id])
    return jsonify(cart_stack.summary())


@app.route("/api/cart/pop", methods=["POST"])
def pop_from_cart():
    """Pop the top item off the CartStack (Undo Last Added)."""
    removed_item = cart_stack.pop()
    return jsonify({"removed_item": removed_item, **cart_stack.summary()})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
