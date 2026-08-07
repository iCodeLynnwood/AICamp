import { hugging_face_key } from "./keys.js";
const submitButton = document.querySelector(".submit-btn");
const downloadButton = document.querySelector(".download-btn");
const downloadLink = document.querySelector(".download-link");
const imageFrame = document.querySelector(".image-frame");
const entry = document.querySelector(".image-gen-entry");
const displayH1 = document.createElement("h1");
export let inputDisplay;
let currentImageURL = null;


async function query(data) {
	const response = await fetch(
		"https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-3-medium-diffusers",
		{
			method: "POST",
			headers: {
				"Authorization": `Bearer ${hugging_face_key}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				inputs: data.inputs,
				parameters: {
					width: 768,
					height: 768,
					num_inference_steps: 4
				}
			})
		}
	);
	if (!response.ok) {
		const errorText = await response.text();
		console.error(
			"Hugging Face error:",
			response.status,
			errorText
		);
		throw new Error(
			`Image generation failed: ${response.status}`
		);
	}
	return await response.blob();
}


downloadButton.addEventListener("click", () => {
	if (currentImageURL != null) {
		downloadLink.href = currentImageURL;
		downloadLink.download =
			"generated-image.png";
		downloadLink.click();
	}
});


submitButton.addEventListener("click", () => {
	imageFrame.innerHTML = "";
	submitClicked();
});


entry.addEventListener("keydown", (event) => {
	if (event.key === "Enter") {
		event.preventDefault();
		imageFrame.innerHTML = "";
		submitClicked();
	}
});



async function submitClicked() {
	const input = entry.value.trim();
	if (input === "") {
		entry.placeholder =
			"Type something in...";
		return;
	}
	inputDisplay = input;
	const img =
		document.createElement("img");
	img.classList.add(
		"image-frame-loading"
	);
	img.src =
		"../../static/asset/image-loading.gif";
	imageFrame.appendChild(img);
	entry.value = "";
	entry.placeholder =
		"Generating image...";
	submitButton.disabled = true;
	try {
		const response = await query({
			inputs: input
		});
		if (currentImageURL != null) {
			URL.revokeObjectURL(
				currentImageURL
			);
		}
		currentImageURL =
			URL.createObjectURL(response);

		img.classList.remove(
			"image-frame-loading"
		);
		img.classList.add(
			"image-frame-image"
		);
		img.src = currentImageURL;
		display_input(input);
		entry.placeholder =
			"Type something in...";
	}
	catch (error) {
		console.error(
			"Image generation error:",
			error
		);
		img.remove();
		display_input(
			"Image generation failed."
		);
		entry.placeholder =
			"There has been an error.";
	}
	finally {
		submitButton.disabled = false;
		entry.focus();
	}
}


export function display_input(input) {
	displayH1.textContent = input;
	imageFrame.appendChild(
		displayH1
	);
}