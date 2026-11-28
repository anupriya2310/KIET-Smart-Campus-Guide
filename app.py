
from flask import Flask, render_template, request, jsonify
from agent import CampusGuideAgent

app = Flask(__name__)

agent = CampusGuideAgent()


@app.route("/")
def home():

    return render_template("index.html")


@app.route("/api/menu", methods=["GET"])
def main_menu():

    return jsonify(agent.get_menu([]))


@app.route("/api/select", methods=["POST"])
def select_option():

    data = request.get_json()

    path = data.get("path", [])
    choice = data.get("choice", "")

    result = agent.process_selection(path, choice)

    return jsonify(result)


@app.route("/api/back", methods=["POST"])
def back():

    data = request.get_json()

    path = data.get("path", [])

    return jsonify(agent.go_back(path))


@app.route("/api/current", methods=["POST"])
def current_menu():

    data = request.get_json()

    path = data.get("path", [])

    return jsonify(agent.get_menu(path))


if __name__ == "__main__":

    app.run(debug=True)
