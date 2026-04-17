# Cave Escape

## Overview

The player explores a dangerous cave, collects items, defeats guards, solves movement puzzles, and chooses between escaping empty-handed or finding the cave's true reward.

This project was created as an individual assignment.

---

## Files

index.html – Main webpage that runs the game
myStory.json – Game world data, locations, choices, and story structure
rule.js – Game rules, combat logic, item checks, puzzles, and scene behavior
script.js – Rendering, button interactions, movement, and inventory display
README.md – Project description and instructions

---

## Major Locations

Cave Entrance – The starting point of the adventure. The player enters the cave from here.

Higher Cave – The upper level of the cave. Acts as the first hub connecting early exploration paths.

Left Armory – Grants a Shield when first entered. Repeated searching in this room may eventually uncover a hidden Torch.

Lower Cave – The central hub of the cave. Connects to guards, puzzles, deeper levels, and the escape route.

Abandoned Armory – Contains a Sword, required for combat against guards.

Guard Room – Contains the normal guard. The player must use the Sword to defeat him and unlock the chance to escape.

Mystic Chamber – One-time magical reward room. Grants one random item among Torch, Gem, Ancient Coin, or nothing. Can be reactivated after defeating the secret guard.

Echoing Corridor – Random movement room (carousel mechanic). The player may be sent to another level unpredictably.

Lowest Cave – The deepest accessible level. Requires a Torch to safely explore.

Echoing Chamber – A teleport puzzle room with three echo choices. Each echo sends the player to a different cave level:

Guard Secret – Hidden boss room. The secret guard requires both Sword and Shield to defeat. Victory grants the Coin Key.

Coin Door – Locked treasure door. Requires the Coin Key and leads to the true reward ending.

Escape Door – Exit route near the lower level. Available after defeating the normal guard. Escaping here ends the game without treasure.

Battle Death – Defeat screen reached when the player loses to a guard.

Darkness Death – Defeat screen reached when the player enters deadly darkness without a torch.

Escape Victory – Ending where the player escapes alive but gains no reward.

Treasure Victory – True ending where the player claims the cave's hidden reward.

### Lock and Key Puzzle

The player must defeat the secret guard to obtain the `coin_key`, then use it at the Coin Door.

### Item System

Items are collected and stored in inventory. Will show on the text box. Some choices require specific items.

### Torch Mechanic

The deepest cave requires a torch. Entering darkness without one can cause death.

### Combat

* Normal Guard requires a sword
* Secret Guard requires both sword and shield

### Endings

* Defeat the Normal Guard - Escape alive with no reward
* Defeat the Secret Guard - Claim the cave's hidden treasure

---

## Author

Yifei Jason Yang
