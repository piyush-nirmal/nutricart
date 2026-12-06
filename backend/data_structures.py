"""
data_structures.py — Core Data Structures implemented from scratch in Python.

1. GroceryTrie (Prefix Tree): O(L + K) prefix autocomplete for grocery names.
2. PriceBST (Binary Search Tree): Keyed by (price, name) with in-order traversal
   and pruning to return budget-friendly items sorted from lowest to highest price.
3. CircularMealQueue (Fixed-Capacity Circular Queue): Capacity 7 for Mon-Sun
   non-repeating meal rotation using front/rear pointers and modulo arithmetic.
4. CartStack (LIFO Stack): Push on add-to-cart, Pop on undo-last-item.
"""

from typing import Dict, List, Optional, Any


# ==============================================================================
# 1. TRIE (PREFIX TREE) — Grocery Autocomplete Search
# ==============================================================================
class TrieNode:
    def __init__(self) -> None:
        self.children: Dict[str, "TrieNode"] = {}
        self.is_end: bool = False
        self.item: Optional[Dict[str, Any]] = None


class GroceryTrie:
    """Prefix Tree storing grocery items keyed by lowercase item name."""

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, item: Dict[str, Any]) -> None:
        """Insert a grocery item dictionary into the Trie character by character."""
        node = self.root
        word = item["name"].lower()
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True
        node.item = item

    def _collect_items(self, node: TrieNode, results: List[Dict[str, Any]]) -> None:
        """Depth-first traversal to gather all complete items under a Trie node."""
        if node.is_end and node.item is not None:
            results.append(node.item)
        # Sort child keys alphabetically for clean, predictable autocomplete order
        for ch in sorted(node.children.keys()):
            self._collect_items(node.children[ch], results)

    def search_prefix(self, prefix: str) -> List[Dict[str, Any]]:
        """
        Return all grocery items whose names start with `prefix` (case-insensitive).
        If prefix is empty, returns all items in alphabetical order.
        """
        node = self.root
        clean_prefix = prefix.strip().lower()
        for ch in clean_prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]

        results: List[Dict[str, Any]] = []
        self._collect_items(node, results)
        return results


# ==============================================================================
# 2. BINARY SEARCH TREE (BST) — Budget-Filtered Price Optimization
# ==============================================================================
class BSTNode:
    def __init__(self, item: Dict[str, Any]) -> None:
        self.item: Dict[str, Any] = item
        self.left: Optional["BSTNode"] = None
        self.right: Optional["BSTNode"] = None


class PriceBST:
    """Binary Search Tree ordered by (price, lowercase name) for budget queries."""

    def __init__(self) -> None:
        self.root: Optional[BSTNode] = None

    @staticmethod
    def _key(item: Dict[str, Any]) -> tuple:
        return (float(item["price"]), item["name"].lower())

    def insert(self, item: Dict[str, Any]) -> None:
        """Insert a grocery item into the BST maintaining the BST property."""
        if self.root is None:
            self.root = BSTNode(item)
            return

        current = self.root
        new_key = self._key(item)
        while True:
            if new_key < self._key(current.item):
                if current.left is None:
                    current.left = BSTNode(item)
                    return
                current = current.left
            else:
                if current.right is None:
                    current.right = BSTNode(item)
                    return
                current = current.right

    def items_under_budget(self, max_budget: float) -> List[Dict[str, Any]]:
        """
        Perform an in-order traversal (Left -> Root -> Right) to return all
        items with price <= max_budget in ascending price order.
        Prunes the right subtree whenever current price > max_budget.
        """
        results: List[Dict[str, Any]] = []
        self._inorder_budget(self.root, float(max_budget), results)
        return results

    def _inorder_budget(
        self,
        node: Optional[BSTNode],
        max_budget: float,
        results: List[Dict[str, Any]],
    ) -> None:
        if node is None:
            return

        # 1. Visit left subtree (all items strictly cheaper or alphabetically earlier)
        self._inorder_budget(node.left, max_budget, results)

        # 2. Visit current node; only explore right subtree if price is within budget
        if float(node.item["price"]) <= max_budget:
            results.append(node.item)
            self._inorder_budget(node.right, max_budget, results)


# ==============================================================================
# 3. CIRCULAR QUEUE — 7-Day Weekly Meal Rotation
# ==============================================================================
class CircularMealQueue:
    """Fixed-capacity (7) Circular Queue managing a non-repeating 7-day meal plan."""

    DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    def __init__(self, capacity: int = 7) -> None:
        self.capacity: int = capacity
        self.queue: List[Optional[Dict[str, Any]]] = [None] * capacity
        self.front: int = 0
        self.rear: int = -1
        self.size: int = 0
        self.completed_days: int = 0

    def is_full(self) -> bool:
        return self.size == self.capacity

    def is_empty(self) -> bool:
        return self.size == 0

    def enqueue(self, meal: Dict[str, Any]) -> bool:
        """Add a meal to the rear of the circular queue using modulo wrap-around."""
        if self.is_full():
            return False
        self.rear = (self.rear + 1) % self.capacity
        self.queue[self.rear] = meal
        self.size += 1
        return True

    def dequeue(self) -> Optional[Dict[str, Any]]:
        """Remove and return the front meal using modulo wrap-around."""
        if self.is_empty():
            return None
        meal = self.queue[self.front]
        self.queue[self.front] = None
        self.front = (self.front + 1) % self.capacity
        self.size -= 1
        return meal

    def rotate_day(self) -> Optional[Dict[str, Any]]:
        """
        Mark today's front meal as completed: dequeue it from the front and
        re-enqueue it at the rear so no meal repeats back-to-back.
        """
        completed_meal = self.dequeue()
        if completed_meal is not None:
            self.enqueue(completed_meal)
            self.completed_days += 1
        return completed_meal

    def get_schedule(self) -> Dict[str, Any]:
        """Return the active 7-day meal order starting from `front`."""
        schedule = []
        for offset in range(self.size):
            slot_idx = (self.front + offset) % self.capacity
            meal = self.queue[slot_idx]
            if meal is not None:
                day_name = self.DAY_NAMES[(self.completed_days + offset) % 7]
                schedule.append(
                    {
                        "slot_index": slot_idx,
                        "position": offset,
                        "day_label": f"Today ({day_name})" if offset == 0 else day_name,
                        "is_today": offset == 0,
                        **meal,
                    }
                )
        return {
            "capacity": self.capacity,
            "front_index": self.front,
            "rear_index": self.rear,
            "completed_days": self.completed_days,
            "meals": schedule,
        }


# ==============================================================================
# 4. STACK (LIFO) — Shopping Cart with Undo Support
# ==============================================================================
class CartStack:
    """Last-In, First-Out (LIFO) Stack for active grocery cart & instant Undo."""

    def __init__(self) -> None:
        self._items: List[Dict[str, Any]] = []

    def is_empty(self) -> bool:
        return len(self._items) == 0

    def push(self, item: Dict[str, Any]) -> None:
        """Push a grocery item onto the top of the cart stack."""
        self._items.append(dict(item))

    def pop(self) -> Optional[Dict[str, Any]]:
        """Pop and return the most recently added item from the top of the stack."""
        if self.is_empty():
            return None
        return self._items.pop()

    def peek(self) -> Optional[Dict[str, Any]]:
        """Inspect the item currently at the TOP of the stack without removing it."""
        if self.is_empty():
            return None
        return self._items[-1]

    def summary(self) -> Dict[str, Any]:
        """
        Return total cost, total protein, total calories, and stack items
        ordered from TOP (index 0 in response) to BOTTOM for UI visualization.
        """
        total_cost = round(sum(float(item["price"]) for item in self._items), 2)
        total_protein = round(sum(float(item["protein_g"]) for item in self._items), 1)
        total_calories = sum(int(item["calories"]) for item in self._items)

        # Reverse copy so the TOP of the stack appears first in the UI list
        top_to_bottom = []
        total_len = len(self._items)
        for idx, item in enumerate(reversed(self._items)):
            top_to_bottom.append(
                {
                    "stack_index": total_len - 1 - idx,
                    "is_top": idx == 0,
                    **item,
                }
            )

        return {
            "item_count": total_len,
            "total_cost": total_cost,
            "total_protein": total_protein,
            "total_calories": total_calories,
            "items": top_to_bottom,
        }
