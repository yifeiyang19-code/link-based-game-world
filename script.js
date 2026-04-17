function moveTo(locationName) {
  gameState.currentLocation = locationName;
  renderLocation(locationName);
}

function moveToWithMessage(locationName, message) {
  gameState.currentLocation = locationName;
  renderLocation(locationName, message);
}

function renderLocation(locationName, extraMessage = "") {
  const result = handleSceneEnter(locationName);

  const bodyDiv = document.getElementById("body");
  const choicesDiv = document.getElementById("choices");

  let finalText = result.bodyText;

  if (extraMessage && extraMessage.trim() !== "") {
    finalText += "\n\n" + extraMessage;
  }

  finalText += renderInventoryText();

  bodyDiv.innerText = finalText;
  choicesDiv.innerHTML = "";

  for (const choice of result.choices) {
    const btn = document.createElement("button");
    btn.innerText = choice.Text;

    btn.onclick = function () {
      handleButtonClick(choice);
    };

    choicesDiv.appendChild(btn);
  }
}

function handleButtonClick(choice) {
  if (choice.Action) {
    const actionResult = resolveAction(choice.Action);
    moveToWithMessage(actionResult.nextLocation, actionResult.bodyText);
    return;
  }

  const check = resolveChoice(choice);

  if (!check.success) {
    renderLocation(gameState.currentLocation, check.message);
    return;
  }

  moveTo(check.target);
}

function renderInventoryText() {
  if (!gameState.inventory || gameState.inventory.length === 0) {
    return "\n\nInventory: empty";
  }

  return "\n\nInventory: " + gameState.inventory.join(", ");
}

moveTo(storyData.InitialLocation);