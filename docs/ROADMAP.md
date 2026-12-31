# What comes next

What is still weak in each version, and what we plan to do about it. The two versions are [compared here](../README.md#compare).

## 🔌 Live Dub Lite

Done in version 0.2.0: men who speak high no longer get a woman's voice, sentences are no longer cut in two, and picture and sound
stay together on a busy computer.

| | What happens now | Likely cause | Plan |
|---|---|---|---|
| **Feelings** | The voices are calm or upset. They cannot whisper, cry or laugh | Each voice has only these two samples to follow | Add samples for more moods, and choose between them by how the actor sounds |
| **Meaning** | Jokes, slang and long sentences sometimes go wrong | A small translator that sees one sentence at a time | More lines in the phrasebook, and more rules for spoken Kannada |
| **Man or woman** | A woman with a very deep voice can get a man's voice | It is a guess from the sound alone | Test with more films and voices |
| **Waiting** | Up to three waits of 3 to 6 seconds in five to six minutes, longer on a slow computer | Everything runs on the processor | Look for steps that can be made shorter |

## 🎭 Colab version

Numbers, rushed lines and one voice for everybody, the main complaints about version 0.3, have been worked on:
[how it works now](HOW-IT-WORKS.md).

| | What happens now | Likely cause | Plan |
|---|---|---|---|
| **Dense dialogue** | The player pauses to wait for the studio | Writing with Gemma 4 12B takes most of the time | Try the smaller Gemma 4 E4B, about three times faster, and compare the lines |
| **Very short lines** | A word or two may get another character's voice | There is too little sound to recognise a voice | Let the script writer's understanding of the conversation help |
| **Meaning** | Some lines miss the exact meaning | Everyday Kannada is hard for a model this small | Better example scenes in the prompt |

Also known: sung lyrics may be dubbed.

## Both versions

**Other source languages:** both versions are made for English videos. Lite understands only English. In the Colab version other languages do not
work well yet, perhaps because the language is guessed again for each scene. The plan there is to settle it once per video, and to
test with several languages.
