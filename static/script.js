
let currentPath = [];
let currentOptions = [];
let currentView = "menu";


// Function 1: Load main menu
async function loadMainMenu() {

    currentPath = [];

    const response = await fetch("/api/menu");

    const data = await response.json();

    displayMenu(data);
}


// Function 2: Display menu
function displayMenu(data) {

    currentView = "menu";

    currentPath = data.path;

    currentOptions = data.options;

    document.getElementById("menuTitle").innerText =
        data.title;

    document.getElementById("instruction").innerText =
        "Choose an option by clicking, typing or speaking its number.";

    document.getElementById("options").innerHTML = "";

    document.getElementById("answerBox").style.display =
        "none";

    document.getElementById("status").innerText = "";

    data.options.forEach(function(option) {

        const button = document.createElement("button");

        button.className = "option-button";

        button.innerText =
            option.id + ". " + option.label;

        button.onclick = function() {

            selectOption(option.id);

        };

        document.getElementById("options")
            .appendChild(button);

    });

    document.getElementById("backButton").style.display =
        currentPath.length > 0 ? "inline-block" : "none";

}


// Function 3: Send selected option to Python
async function selectOption(choice) {

    try {

        const response = await fetch("/api/select", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                path: currentPath,

                choice: choice

            })

        });

        const data = await response.json();

        if (data.type === "menu") {

            displayMenu(data);

        }

        else if (data.type === "answer") {

            displayAnswer(data);

        }

        else {

            document.getElementById("status").innerText =
                data.message;

        }

    }

    catch(error) {

        document.getElementById("status").innerText =
            "Server connection failed. Please try again.";

    }

}


// Function 4: Display final answer
function displayAnswer(data) {

    currentView = "answer";

    currentPath = data.path;

    document.getElementById("menuTitle").innerText =
        "KIET Campus Information";

    document.getElementById("instruction").innerText =
        "Here is the information you requested.";

    document.getElementById("options").innerHTML = "";

    document.getElementById("answerBox").style.display =
        "block";

    document.getElementById("answerTitle").innerText =
        data.title;

    document.getElementById("answerText").innerText =
        data.message;

    document.getElementById("backButton").style.display =
        "inline-block";

    document.getElementById("choiceInput").value = "";

    speakAnswer(data.message);

}


// Function 5: Submit typed number
function submitChoice() {

    const choice =
        document.getElementById("choiceInput").value;

    if (choice === "") {

        alert("Please enter an option number.");

        return;

    }

    selectOption(choice);

    document.getElementById("choiceInput").value = "";

}


// Function 6: Go back
async function goBack() {

    if (currentView === "answer") {

        const response = await fetch("/api/current", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                path: currentPath
            })

        });

        const data = await response.json();

        displayMenu(data);

    }

    else {

        const response = await fetch("/api/back", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                path: currentPath
            })

        });

        const data = await response.json();

        displayMenu(data);

    }

}


// Function 7: Return to main menu
function goHome() {

    window.speechSynthesis.cancel();

    loadMainMenu();

}


// Function 8: Read menu options aloud
function speakMenu() {

    let message = document.getElementById("menuTitle").innerText;

    currentOptions.forEach(function(option) {

        message += ". Press " + option.id +
                   " for " + option.label;

    });

    message += ". Press zero to go back.";

    speakAnswer(message);

}


// Function 9: Speak answer
function speakAnswer(message) {

    if (!("speechSynthesis" in window)) {

        return;

    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang =
        document.getElementById("language").value;

    window.speechSynthesis.speak(speech);

}


// Function 10: Voice input
function startVoice() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        alert("Please use Google Chrome for voice recognition.");

        return;

    }

    const recognition = new SpeechRecognition();

    recognition.lang =
        document.getElementById("language").value;

    recognition.start();

    document.getElementById("status").innerText =
        "Listening...";

    recognition.onresult = function(event) {

        const spoken =
            event.results[0][0].transcript.toLowerCase().trim();

        const numbers = {

            "one": "1",
            "two": "2",
            "three": "3",
            "four": "4",
            "five": "5",
            "six": "6",
            "seven": "7",
            "eight": "8",
            "nine": "9",
            "zero": "0",

            "एक": "1",
            "दो": "2",
            "तीन": "3",
            "चार": "4",
            "पांच": "5",
            "पाँच": "5",
            "छह": "6",
            "सात": "7",
            "आठ": "8",
            "नौ": "9",
            "शून्य": "0"

        };

        if (numbers[spoken]) {

            selectOption(numbers[spoken]);

            return;

        }

        const match = currentOptions.find(function(option) {

            return spoken.includes(option.label.toLowerCase());

        });

        if (match) {

            selectOption(match.id);

        }

        else {

            document.getElementById("status").innerText =
                "Option not recognized. Please try its number.";

        }

    };

    recognition.onerror = function() {

        document.getElementById("status").innerText =
            "Voice recognition failed. Please try again.";

    };

}


// Function 11: Start application
window.onload = function() {

    loadMainMenu();

};
