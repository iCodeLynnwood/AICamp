import { stopAtLastPeriod, removeBlankLines } from "./content-filter.js";
import { openrouter_key } from "./keys.js";

const submitButton = document.querySelector(".submit-btn");
const entry = document.querySelector(".image-gen-entry");
const textFrame = document.querySelector(".text-frame");
const downloadButton = document.querySelector(".download-btn");
const downloadableLink = document.querySelector(".download-link");

let records = [];

async function query(data) {
    const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${openrouter_key}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "openrouter/free",
                messages: [
                    {
                        role: "user",
                        content: data.inputs
                    }
                ],
                max_tokens: 300
            })
        }
    );
    const result = await response.json();

    console.log("Openrouter result:", result);

    return [
        {
            generated_text:
                result.choices[0].message.content
        }
    ];
}


downloadButton.addEventListener('click', () => {
    const filename = "records.txt";
    let conversation = "";
    if (records.length > 0) {
        records.forEach(record => {
            conversation += record + '\n' + '\n';
        });

        const blob = new Blob([conversation], {
            type: 'text/plain;charset=utf-8'
        });
        downloadableLink.download = filename;
        downloadableLink.href = window.URL.createObjectURL(blob);
    }
})


submitButton.addEventListener('click', () => {
    submit();
});

async function submit() {
    const input = entry.value;
    if (input != "") {
            query({ "inputs": input})
                .then((response) => {

                    console.log("AI response: ", response);

                    const AIresult = response[0].generated_text
                    const userInput = document.createElement('p')
                    const aiOutput = document.createElement('p')
                    userInput.classList.add("user-bubble")
                    aiOutput.classList.add("ai-bubble")
                    let cutOff = stopAtLastPeriod(AIresult)

                    userInput.innerHTML = input
                    aiOutput.innerHTML = cutOff
                    textFrame.appendChild(userInput)
                    textFrame.appendChild(aiOutput)

                    textFrame.scrollTop = textFrame.scrollHeight
                    entry.value = ''
                    entry.placeholder = "Ask me a question..."

                    let noBlankLines = removeBlankLines(cutOff)
                    records.push("User: " + userInput.innerHtml)
                    records.push("Ai: " + noBlankLines)
                })

                .catch((error) => {
                    console.log(error);
                    entry.value =  " ";

                });
            }
        }

function setPlaceholder(cv) {
    if (cv == 0) {
        entry.value = "";
        entry.placeholder = "Please be appropriate!";
    } else {
        entry.value = "";
        entry.placeholder = "There has been an error.";
    }
}

