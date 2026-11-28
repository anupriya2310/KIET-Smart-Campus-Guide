
import json
from pathlib import Path


class CampusGuideAgent:

    # Function 1: Initialize the agent
    def __init__(self):

        file_path = Path(__file__).parent / "campus_data.json"

        with open(file_path, "r", encoding="utf-8") as file:
            self.data = json.load(file)

    # Function 2: Find a menu using the user's path
    def get_current_menu(self, path):

        current = self.data

        for choice in path:

            selected = None

            for option in current.get("options", []):

                if option["id"] == str(choice):

                    selected = option
                    break

            if selected is None:
                return self.data

            if "children" not in selected:
                return self.data

            current = {
                "options": selected["children"]
            }

        return current

    # Function 3: Prepare menu for the website
    def get_menu(self, path):

        current = self.get_current_menu(path)

        return {
            "type": "menu",
            "title": current.get(
                "title",
                "Please select an option."
            ),
            "options": [
                {
                    "id": option["id"],
                    "label": option["label"]
                }
                for option in current.get("options", [])
            ],
            "path": path
        }

    # Function 4: Process user's selection
    def process_selection(self, path, choice):

        path = [str(item) for item in path]
        choice = str(choice).strip()

        # Main menu
        if choice == "99":

            return self.get_menu([])

        # Go back
        if choice == "0":

            if path:
                path.pop()

            return self.get_menu(path)

        current = self.get_current_menu(path)

        selected = None

        # Find selected option
        for option in current.get("options", []):

            if option["id"] == choice:

                selected = option
                break

        # Invalid number
        if selected is None:

            return {
                "type": "error",
                "message": "Invalid option. Please select again.",
                "path": path
            }

        # If another submenu exists
        if "children" in selected:

            new_path = path + [choice]

            return self.get_menu(new_path)

        # If final answer exists
        return {
            "type": "answer",
            "title": selected["label"],
            "message": selected.get(
                "answer",
                "Information is currently unavailable."
            ),
            "path": path
        }

    # Function 5: Get the previous menu
    def go_back(self, path):

        if path:
            path.pop()

        return self.get_menu(path)
