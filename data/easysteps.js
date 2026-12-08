// Simple steps for every skill: short words, one action per line, easy enough for a child to follow
// (with a grown-up). The full steps, mistakes and "when to see a pro" stay in skills.js.
export const EASY = {
  heel: { need: "tiny treats", steps: ["Hold a treat by your leg.", "When your dog stands by your leg, give it.", "Take 1 step. Treat by your leg.", "Then 2 steps, then 3. Stop while it's fun."], win: "Did they walk a few steps by your leg? That's a win." },
  "distance-down": { need: "tiny treats", steps: ["Ask for \"down\" right next to your dog. Treat.", "Take 1 small step back. Ask again.", "When they lie down, throw a treat to them.", "Try 2 steps. Too hard? Go closer."], win: "Did they lie down with you a step away? That's a win." },
  "emergency-stop": { need: "tiny treats", steps: ["Say \"stop!\" and throw a treat behind your dog.", "They stop and turn to find it. Yay!", "Do it 5 times.", "Then try when they walk slowly to you."], win: "Did they stop when they heard the word? That's a win." },
  place: { need: "tiny treats and their bed", steps: ["Stand by the bed. Say \"bed\".", "Throw a treat onto the bed.", "When they lie down, give another.", "Take 1 step away and try again."], win: "Did they go to the bed? That's a win." },
  "find-it": { need: "3 cups and a few treats", steps: ["Turn 3 cups upside down.", "Let your dog watch you hide a treat under one.", "Say \"find it!\"", "Let them sniff and get it. Cheer!"], win: "Did they find the treat? That's a win." },
  "roll-over": { need: "a soft rug and tiny treats", steps: ["Ask for a down on the rug.", "Move a treat from their nose to their shoulder.", "They lean onto one hip. Treat!", "Next time a bit further. Stop after 3 tries."], win: "Did they lean or roll a little? That's a win." },
  "back-up": { need: "tiny treats and a hallway", steps: ["Stand facing your dog in a narrow hallway.", "Take 1 small step towards them.", "When a paw goes back, give a treat.", "Say \"back\" before you step. Stop after 5 tries."], win: "Did they take a step back? That's a win." },
  "leg-weave": { need: "tiny treats", steps: ["Stand with your feet apart.", "Hold a treat low and lead your dog through your legs.", "Give them the treat on the other side.", "Take a slow step. Lead them round your other leg."], win: "Did they go through your legs? That's a win." },
  "go-round": { need: "a cone or bucket and treats", steps: ["Put a cone on the floor.", "Hold a treat by your dog's nose.", "Lead them all the way round the cone.", "Give the treat. Say \"round\" next time."], win: "Did they go round the cone? That's a win." },
  "whistle-recall": { need: "a whistle and tiny treats", steps: ["Blow the whistle once. Give a treat right away.", "Do it 10 times at home.", "Step back. Blow once. Treat when they come.", "Only in a safe, fenced place."], win: "Did they run to you at the whistle? That's a win." },
  "polite-passing": { need: "tiny treats and lots of space", steps: ["Stand far from another dog.", "When your dog looks at it, say \"yes!\" and give a treat.", "Turn and walk away. Treat as you go.", "Next time, go a tiny bit closer."], win: "Did they stay calm with a dog far away? That's a win." },
  "cafe-settle": { need: "a mat and a chew", steps: ["Put a mat on the floor at home.", "Treat your dog for lying on it.", "Sit on a chair. Treat now and then.", "Take the mat to a quiet place."], win: "Did they lie on the mat and relax? That's a win." },
  recall: {
    need: "tiny treats and a happy voice",
    steps: [
      "Stand close. Say your dog's name and \"come!\" once, in a happy voice.",
      "When they reach you, give 3 tiny treats, one at a time.",
      "Walk a few steps away. Do it again.",
      "Do it 5 times, then stop while it's still fun.",
    ],
    win: "Did they come to you? That's a win.",
  },
  "loose-lead": {
    need: "a lead and treats",
    steps: [
      "Hold the lead loose, like a smile, not a straight line.",
      "Walk. When the lead is loose, give a treat next to your leg.",
      "Lead goes tight? Stop and stand still like a tree.",
      "Lead goes loose again? Say \"yes!\" and walk on.",
      "Practise in a hallway or garden first.",
    ],
    win: "A few loose steps is a win.",
  },
  settle: {
    need: "a mat or towel and treats",
    steps: [
      "Put the mat on the floor and stand next to it.",
      "Dog steps on the mat? Say \"yes!\" and drop a treat on it.",
      "Wait for them to sit or lie down on it. Treat.",
      "Count to 3 before each treat. Later, count to 5.",
      "Say \"free!\" and let them get up.",
    ],
    win: "Lying down on the mat, even for a moment, is a win.",
  },
  greetings: {
    need: "treats and a calm helper",
    steps: [
      "Dog standing or sitting calmly? Say \"yes!\" and treat.",
      "A helper walks in slowly.",
      "Jumping? The helper turns away and waits.",
      "Four paws on the floor? The helper says a soft hello.",
      "If your dog looks worried, skip the hello and give space.",
    ],
    win: "One calm hello is a win.",
  },
  "leave-it": {
    need: "2 kinds of treats (one plain, one yummier)",
    steps: [
      "Hold a plain treat in your closed hand.",
      "Dog sniffs or licks? Keep your hand closed and wait.",
      "Dog looks away? Say \"yes!\" and give the yummier treat from your other hand.",
      "Do it 5 times. Then say \"leave it\" just before.",
      "Never let them grab the leave-it treat.",
    ],
    win: "Looking away from the treat is a win.",
  },
  "wait-doors": {
    need: "treats (and a lead near outside doors)",
    steps: [
      "Stand at a door with your dog.",
      "Reach for the handle. Dog stays still? \"Yes!\" and treat.",
      "Open the door a little. Dog moves? Close it gently.",
      "Dog waits? Open it more, then say \"OK!\" and go through together.",
    ],
    win: "Waiting for one second is a win.",
  },
  handling: {
    need: "treats",
    steps: [
      "Touch a shoulder for 1 second. Give a treat.",
      "Then a paw. Treat. Then an ear. Treat.",
      "Go slowly. If they pull away, go back a step.",
      "Lip licking, yawning or moving away means \"too much\". Stop and try later.",
    ],
    win: "One calm touch is a win.",
  },
  "trick-spin": {
    need: "treats",
    steps: [
      "Hold a treat by your dog's nose.",
      "Move your hand slowly in a big circle.",
      "Dog follows all the way round? Say \"yes!\" and give the treat.",
      "Do it 5 times. Then say \"spin\" first.",
    ],
    win: "Half a circle is a win.",
  },
  muzzle: {
    need: "a basket muzzle and a lickable treat (like soft cheese)",
    steps: [
      "Show the muzzle, give a treat, hide it. Do it again.",
      "Put a treat inside. Let your dog push their nose in to get it.",
      "Nose in for 1 second? Treat. Then 2 seconds.",
      "Only do up the strap when they love putting their nose in.",
      "Never force it on. Keep it short.",
    ],
    win: "Nose in the muzzle by choice is a win.",
  },
  "toilet-training": {
    need: "treats by the back door",
    steps: [
      "Take your puppy outside after sleeping, eating and playing.",
      "Go to the same spot. Stand still and wait quietly.",
      "Puppy goes? Say \"good!\" and give a treat straight away.",
      "Accident inside? Just clean it up. Never shout.",
      "Go out often: every 1 to 2 hours at first.",
    ],
    win: "One wee outside is a win.",
  },
  "alone-time": {
    need: "a chew or a stuffed toy",
    steps: [
      "Give the chew. Step out of the room for 5 seconds.",
      "Come back calmly. No fuss.",
      "Do it again: 10 seconds, then 30.",
      "No big goodbyes. Leave and come back quietly.",
      "Crying, barking or scratching? Go shorter, and ask your vet or a trainer if it keeps happening.",
    ],
    win: "Staying calm for a few seconds is a win.",
  },
  "cat-carrier": {
    need: "the carrier, a soft blanket and treats",
    steps: [
      "Leave the carrier open in a room, with a soft blanket inside.",
      "Put treats near it, then inside it.",
      "Cat goes in? Quiet praise. Don't close the door yet.",
      "Later, close the door for a few seconds. Treat. Open it.",
    ],
    win: "A paw inside is a win.",
  },
  "cat-handling": {
    need: "treats",
    steps: [
      "Stroke where your cat likes it. Treat.",
      "Touch a paw for 1 second. Treat.",
      "Gently press a toe so a claw shows. Treat.",
      "Tail swishing or ears back? Stop and try another day.",
      "Ask your vet to show you claw trims before you try.",
    ],
    win: "One calm paw touch is a win.",
  },
  "cat-target": {
    need: "your finger (or a chopstick) and tiny treats",
    steps: [
      "Hold one finger near your cat's nose. Keep it still.",
      "They sniff it? Say \"yes!\" and give a treat.",
      "Hide your hand. Then show it again.",
      "Hold it a little to the side. Stop after 5.",
    ],
    win: "A nose boop on your finger is a win.",
  },
  "cat-come": {
    need: "a treat pot to shake and tiny treats",
    steps: [
      "Sit by your cat. Shake the pot once. Give a treat.",
      "Take 2 steps away. Shake once.",
      "Cat comes? Treat, and a quiet \"good\".",
      "Next time, try from across the room.",
    ],
    win: "Did they come to the shake? That's a win.",
  },
  "cat-sit": {
    need: "tiny treats",
    steps: [
      "Hold a treat just above your cat's nose.",
      "Move it slowly back over their head.",
      "Bottom goes down? Say \"yes!\" Treat!",
      "Do 3 to 5, then stop and play.",
    ],
    win: "One sit is a win.",
  },
  "cat-high-five": {
    need: "tiny treats",
    steps: [
      "Your cat sits. Hold a treat in your closed hand, low.",
      "Wait. Paw lifts or taps? \"Yes!\" Open your hand.",
      "Next time, hold your hand a bit higher.",
      "Then hold up your open hand, like a high five.",
    ],
    win: "A paw tap on your hand is a win.",
  },
  "rabbit-come": {
    need: "a few pellets from today's food",
    steps: [
      "Sit on the floor near your rabbit.",
      "Say their name. Give a pellet.",
      "Move a few hops away. Say their name again.",
      "They hop over? Pellet! Stop after 2 minutes.",
    ],
    win: "Did they hop to you? That's a win.",
  },
  "rabbit-target": {
    need: "a chopstick or wooden spoon and a few pellets",
    steps: [
      "Sit on the floor. Hold the stick near your rabbit's nose. Keep it still.",
      "Nose touches it? Say \"yes!\" Give a pellet.",
      "Hide the stick. Then show it again.",
      "Hold it 1 hop away. Stop after 2 minutes.",
    ],
    win: "A nose touch on the stick is a win.",
  },
  "rabbit-carrier": {
    need: "the carrier, some hay and a few pellets",
    steps: [
      "Leave the carrier open, with hay inside.",
      "Put pellets by the door, then just inside.",
      "Rabbit hops in? Quiet praise. Let them hop out.",
      "Later, close the door for a few seconds. Then open it.",
    ],
    win: "One hop inside is a win.",
  },
  sit: {
    need: "tiny treats",
    steps: [
      "Hold a treat at your dog's nose.",
      "Move it slowly up over their head. Their bottom goes down!",
      "Bottom on the floor? Say \"yes!\" and give the treat.",
      "Do it 5 times. Then try the same hand move with no treat in it.",
    ],
    win: "Your dog sits when your hand moves. Magic.",
  },
  down: {
    need: "tiny treats and a rug",
    steps: [
      "Your dog sits on a rug.",
      "Hold a treat at their nose and slowly move it down to the floor.",
      "Elbows on the floor? Say \"yes!\" and put the treat on the floor.",
      "Only head down? Still say \"yes!\". Little steps count.",
    ],
    win: "Your dog lies down to follow your hand.",
  },
  "check-in": {
    need: "tiny treats",
    steps: [
      "Say your dog's name once, in a happy voice.",
      "They look at you? Say \"yes!\" and give a treat.",
      "Move to another spot in the room and do it again.",
      "On a walk, they look back at you by themselves? Treat!",
    ],
    win: "Your dog turns to you when you say their name.",
  },
  "drop-it": {
    need: "a toy and tasty treats",
    steps: [
      "Play with a toy. Hold a tasty treat at your dog's nose.",
      "They let go of the toy? Say \"yes!\" and give the treat.",
      "Give the toy back and play again.",
      "Never chase. Always swap for something better.",
    ],
    win: "Your dog lets go when you offer a swap.",
  },
  stay: {
    need: "tiny treats",
    steps: [
      "Your dog sits. Count 1 second, then \"yes!\" and a treat.",
      "Say \"free!\" and let them get up.",
      "Next time count 2 seconds, then 3, then 5.",
      "Take one step away and straight back. Treat, then \"free!\".",
    ],
    win: "Your dog waits 5 seconds with you a step away.",
  },
  "look-at-that": {
    need: "tasty treats and lots of space",
    steps: [
      "Stand far away from what worries your dog (another dog, a bike).",
      "Your dog looks at it? Say \"yes!\" and give a treat.",
      "Barking or not eating? Move further away. That's OK.",
      "Short and calm. Then go somewhere quiet for a sniff.",
    ],
    win: "Your dog looks at the scary thing, then back at you.",
  },
  "talk-buttons": {
    need: "a recordable button and tiny snacks",
    steps: [
      "Record \"snack please\" on the button. Put it on the floor by the snacks.",
      "You press it, then give a tiny snack. Do it lots, for a few days.",
      "Your pet sniffs or paws it and it plays? Say \"yes!\" and give a snack straight away.",
      "Snack times only: put the button away the rest of the day.",
    ],
    win: "One press by your pet is a big win. Film it!",
  },
};
