const gameState = {
  currentLocation: null,
  inventory: [],
  flags: {
    guard_defeated: false,
    mystic_used: false
  }
};

function hasItem(itemName) {
  return gameState.inventory.includes(itemName);
}

function addItem(itemName) {
  if (!hasItem(itemName)) {
    gameState.inventory.push(itemName);
  }
}

function removeItem(itemName) {
  const index = gameState.inventory.indexOf(itemName);
  if (index !== -1) {
    gameState.inventory.splice(index, 1);
  }
}

function hasFlag(flagName) {
  return !!gameState.flags[flagName];
}

function setFlag(flagName, value = true) {
  gameState.flags[flagName] = value;
}

function resetGameState() {
  gameState.currentLocation = null;
  gameState.inventory = [];
  gameState.flags = {
    guard_defeated: false,
    mystic_used: false
  };
}

function canUseChoice(choice) {
  if (choice.RequiresItem && !hasItem(choice.RequiresItem)) {
    return {
      allowed: false,
      message: choice.LockedText || "You cannot do that yet."
    };
  }

  if (choice.RequiresFlagOn && !hasFlag(choice.RequiresFlagOn)) {
    return {
      allowed: false,
      message: choice.LockedText || "You cannot do that yet."
    };
  }

  if (choice.RequiresFlagOff && hasFlag(choice.RequiresFlagOff)) {
    return {
      allowed: false,
      message: choice.LockedText || "You cannot do that anymore."
    };
  }

  return {
    allowed: true,
    message: ""
  };
}

function collectLocationItems(locationName) {
  const location = storyData.Locations[locationName];
  if (!location || !location.Items) {
    return [];
  }

  const newlyCollected = [];

  for (const item of location.Items) {
    if (!hasItem(item)) {
      addItem(item);
      newlyCollected.push(item);
    }
  }

  return newlyCollected;
}

function resolveChoice(choice) {
  const check = canUseChoice(choice);

  if (!check.allowed) {
    return {
      success: false,
      message: check.message,
      target: null
    };
  }

  if (
    choice.Target === "Cave Entrance" &&
    (gameState.currentLocation === "Battle Death" ||
      gameState.currentLocation === "Darkness Death")
  ) {
    resetGameState();
  }

  return {
    success: true,
    message: "",
    target: choice.Target
  };
}

function handleSceneEnter(locationName) {
  const location = storyData.Locations[locationName];

  if (!location) {
    return {
      bodyText: "Unknown location.",
      choices: []
    };
  }

  switch (location.SceneType) {
    case "LeftArmoryScene":
      return enterLeftArmory(locationName);

    case "GuardRoomScene":
      return enterGuardRoom(locationName);

    case "GuardSecretScene":
      return enterGuardSecret(locationName);

    case "MysticChamberScene":
      return enterMysticChamber(locationName);

    case "EchoingCorridorScene":
      return enterEchoingCorridor(locationName);

    case "EchoingChamberScene":
      return enterEchoingChamber(locationName);

    default:
      return enterNormalLocation(locationName);
  }
}

function enterNormalLocation(locationName) {
  const location = storyData.Locations[locationName];
  let bodyText = location.Body;

  const collected = collectLocationItems(locationName);
  if (collected.length > 0) {
    bodyText += "\n\nYou obtained: " + collected.join(", ");
  }

  return {
    bodyText: bodyText,
    choices: location.Choices || []
  };
}

function enterLeftArmory(locationName) {
  const location = storyData.Locations[locationName];
  let bodyText = location.Body;

  if (!hasItem("shield")) {
    addItem("shield");
    bodyText += "\n\nYou found a shield.";
  }

  if (hasItem("torch")) {
    bodyText += "\n\nYou have already found the torch here.";
  } else {
    bodyText += "\n\nYou may keep searching the debris for a torch, or leave.";
  }

  const choices = [];

  if (!hasItem("torch")) {
    choices.push({
      Text: "Search through the armory",
      Action: "search_torch"
    });
  }

  choices.push({
    Text: "Leave the armory",
    Target: "Higher Cave"
  });

  return {
    bodyText: bodyText,
    choices: choices
  };
}

function doLeftArmorySearch() {
  if (hasItem("torch")) {
    return {
      bodyText: "You already found the torch.",
      nextLocation: "Left Armory"
    };
  }

  const foundChance = 0.0777;

  const failureMessages = [
    "You dig through the debris but still do not find a torch. Something metallic glints deeper inside.",
    "You push aside broken wood and rusted scraps. No torch yet, but it feels like something useful is still buried here.",
    "You search again and uncover only dust and splinters. There may still be something hidden underneath.",
    "You kneel and dig farther into the mess. Nothing yet, though this armory does not feel empty.",
    "You sort through another pile of debris. Still no torch, but the room seems worth searching again."
  ];

  if (Math.random() < foundChance) {
    addItem("torch");
    return {
      bodyText: "After searching through the debris again and again, you finally find a torch hidden under the wreckage.",
      nextLocation: "Left Armory"
    };
  }

  const randomMessage =
    failureMessages[Math.floor(Math.random() * failureMessages.length)];

  return {
    bodyText: randomMessage,
    nextLocation: "Left Armory"
  };
}

function enterGuardRoom(locationName) {
  const location = storyData.Locations[locationName];
  let bodyText = location.Body;

  if (hasFlag("guard_defeated")) {
    bodyText += "\n\nThe guard has already been defeated.";

    return {
      bodyText: bodyText,
      choices: [
        {
          Text: "Return to the lower cave",
          Target: "Lower Cave"
        }
      ]
    };
  }

  bodyText += "\n\nA hostile guard blocks your way.";

  return {
    bodyText: bodyText,
    choices: [
      {
        Text: "Challenge the guard",
        Action: "fight_guard"
      },
      {
        Text: "Retreat to the lower cave",
        Target: "Lower Cave"
      }
    ]
  };
}

function fightGuard() {
  if (hasItem("sword")) {
    setFlag("guard_defeated", true);

    return {
      bodyText: "You defeated the guard with your sword. In the chaos, you now have a chance to flee through the escape door.",
      nextLocation: "Guard Room"
    };
  }

  return {
    bodyText: "You challenged the guard without a sword and were killed.",
    nextLocation: "Battle Death"
  };
}

function enterGuardSecret(locationName) {
  const location = storyData.Locations[locationName];
  let bodyText = location.Body;

  if (hasItem("coin_key")) {
    bodyText += "\n\nThe secret guard has already been defeated, and his reward is already yours.";

    return {
      bodyText: bodyText,
      choices: [
        {
          Text: "Return to the lowest cave",
          Target: "Lowest Cave"
        }
      ]
    };
  }

  bodyText += "\n\nA stronger hidden guard stands ready to protect the cave's true reward.";

  return {
    bodyText: bodyText,
    choices: [
      {
        Text: "Challenge the secret guard",
        Action: "fight_secret_guard"
      },
      {
        Text: "Retreat to the lowest cave",
        Target: "Lowest Cave"
      }
    ]
  };
}

function fightSecretGuard() {
  if (hasItem("sword") && hasItem("shield")) {
    addItem("coin_key");

    setFlag("mystic_used", false);

    return {
      bodyText: "With your sword and shield, you defeated the secret guard and obtained the coin key. The cave's energy shifts, and the mystic chamber awakens once more.",
      nextLocation: "Guard Secret"
    };
  }

  return {
    bodyText: "You were not properly equipped and the secret guard killed you.",
    nextLocation: "Battle Death"
  };
}

function enterMysticChamber(locationName) {
  const location = storyData.Locations[locationName];

  if (hasFlag("mystic_used")) {
    return {
      bodyText: "The mystic chamber has already fallen silent and cannot be entered again.",
      choices: [
        {
          Text: "Return to the lower cave",
          Target: "Lower Cave"
        }
      ]
    };
  }

  return {
    bodyText: location.Body,
    choices: [
      {
        Text: "Touch the strange glow",
        Action: "mystic_reward"
      },
      {
        Text: "Return to the lower cave",
        Target: "Lower Cave"
      }
    ]
  };
}

function doMysticReward() {
  if (hasFlag("mystic_used")) {
    return {
      bodyText: "The mystic chamber has already gone dark.",
      nextLocation: "Lower Cave"
    };
  }

  setFlag("mystic_used", true);

  const rewards = ["ancient_coin", "gem", "old_note", "nothing"];
  const reward = rewards[Math.floor(Math.random() * rewards.length)];

  if (reward === "nothing") {
    return {
      bodyText: "The chamber glows once, then falls silent forever. It leaves nothing behind.",
      nextLocation: "Lower Cave"
    };
  }

  addItem(reward);

  return {
    bodyText: "The chamber grants you: " + reward + ". Then its light dies forever.",
    nextLocation: "Lower Cave"
  };
}

function enterEchoingCorridor(locationName) {
  const location = storyData.Locations[locationName];

  return {
    bodyText: location.Body,
    choices: [
      {
        Text: "Move forward",
        Action: "corridor_random"
      }
    ]
  };
}

function doEchoingCorridor() {
  const randomValue = Math.random();

  if (randomValue < 0.5) {
    return {
      bodyText: "The warped corridor sends you back.",
      nextLocation: "Lower Cave"
    };
  }

  if (hasItem("torch")) {
    return {
      bodyText: "The corridor twists and throws you into the deepest cave.",
      nextLocation: "Lowest Cave"
    };
  }

  return {
    bodyText: "The corridor throws you into total darkness. Without a torch, you cannot survive.",
    nextLocation: "Darkness Death"
  };
}

function enterEchoingChamber(locationName) {
  const location = storyData.Locations[locationName];

  return {
    bodyText: location.Body,
    choices: [
      {
        Text: "Follow the first echo",
        Action: "echo_first"
      },
      {
        Text: "Follow the second echo",
        Action: "echo_second"
      },
      {
        Text: "Follow the third echo",
        Action: "echo_third"
      }
    ]
  };
}

function doFirstEcho() {
  return {
    bodyText: "The first echo lifts you sharply upward through the cave.",
    nextLocation: "Higher Cave"
  };
}
function doSecondEcho() {
  return {
    bodyText: "The second echo carries you back toward the middle passages.",
    nextLocation: "Lower Cave"
  };
}

function doThirdEcho() {
  return {
    bodyText: "The third echo circles back into the deepest darkness.",
    nextLocation: "Lowest Cave"
  };
}

function resolveAction(actionName) {
  switch (actionName) {
    case "search_torch":
      return doLeftArmorySearch();

    case "fight_guard":
      return fightGuard();

    case "fight_secret_guard":
      return fightSecretGuard();

    case "mystic_reward":
      return doMysticReward();

    case "corridor_random":
      return doEchoingCorridor();

    case "echo_first":
      return doFirstEcho();

    case "echo_second":
      return doSecondEcho();

    case "echo_third":
      return doThirdEcho();

    default:
      return {
        bodyText: "Unknown action.",
        nextLocation: gameState.currentLocation
      };
  }
}