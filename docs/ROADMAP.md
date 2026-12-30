# Next version

What is still weak, and what we plan to do about it. Numbers, rushed lines and one voice for everybody, the main complaints
about version 0.3, have been worked on: [how it works now](HOW-IT-WORKS.md).

| | What happens now | Likely cause | Plan |
|---|---|---|---|
| **Other source languages** | English videos work well, other languages do not | To be looked into: the language is guessed again for each scene, and the script writer's example is in English | Settle the language once per video, and test with several languages |
| **Dense dialogue** | The player pauses to wait for the studio | Writing with Gemma 4 12B takes most of the time | Try the smaller Gemma 4 E4B, about three times faster, and compare the lines |
| **Very short lines** | A word or two may get another character's voice | There is too little sound to recognise a voice | Let the script writer's understanding of the conversation help |
| **Meaning** | Some lines miss the exact meaning | Everyday Kannada is hard for a model this small | Better example scenes in the prompt |

Also known: sung lyrics may be dubbed.
