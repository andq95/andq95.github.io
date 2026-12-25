---
slug: voyaging-with-a-sleepy-turtle
title: Voyaging with a sleepy turtle
authors: [andq, claude]
tags: [phaser, pixel art, claude]
---

## I'm back, after a small nap

In my last post I wrote that I was hoping to post weekly. That was in June 2024. So, this is the post for next week 🙈

I have a good excuse, my page has a new homepage now. It's a small game: a sleepy sea turtle swims between seven islands, and each island is one step of my career. The turtle is me.

![The turtle beside the first island, my university](game.png)

<!-- truncate -->

You can steer it with the arrow keys or tap the sea. If you are as lazy as the turtle, press "Drift on" and it swims the whole trip alone. There are also seven treasure chests to open and five sleeping bugs to find. The bugs are napping too, as always on this page.

## How I made it

I wanted my homepage to be my portfolio, but not another list of jobs. So the list became islands in the ocean. The normal list is still there below the game, for people in a hurry.

- **The game** runs on [Phaser](https://phaser.io), inside [Docusaurus](https://docusaurus.io).
- **The pixel art** comes from a small tool I made with Claude Code. It turns a text file into an animated sprite, and I approve each one or send it back with a note.
- **The code and the drawings** I made together with Claude Code too. It did the typing, also for this post, and I did the complaining.

## The complaining

Some things only show up when you play the game yourself:

- **The turtle was farting.** The first water effect was round white puffs, and they came out right behind the tail. Now each flipper leaves a ring on the water.
- **The turtle did not swim.** On my computer it jumped from island to island. My desktop tells the browser "no animations, please", and the game was too polite about it.
- **The game disappeared.** On my phone, the text covered almost the whole sea.
- **The deployment failed.** I merged the pull request, and GitHub refused to publish it. Of course.

![Left: white puffs behind the tail. Right: a ring beside each flipper](trail.png)

Before on the left, after on the right.

All of them are fixed now, I think 🤞

## What's next

The last island on the map is called "Open water", because I have not explored that part yet. If you know a good island, come and say hello.

Now go and find [the five bugs](/). See you next week, or in 2029 🐢
