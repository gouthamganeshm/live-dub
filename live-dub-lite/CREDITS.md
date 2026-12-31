# Credits

Live Dub Lite stands on these open models and libraries. Thank you to everyone who made them.

| Part | Made by | Licence | What was changed |
|---|---|---|---|
| [Pocket TTS Multilingual](https://huggingface.co/Thanushttk/pocket-tts-multilingual), the voice cloner (`models/speak/`) | Thanush Thankachan | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Turned into two ONNX files with 8-bit numbers, and the text part cut down to the letters Kannada needs. `engine/speak.js` is new code |
| ↳ built on [Pocket TTS](https://huggingface.co/kyutai/pocket-tts) and its Mimi codec | Kyutai | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | |
| The 14 voices it speaks in (in `models/speak/tables.bin`) | Invented for Live Dub with [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice). No real person was copied | OmniVoice is CC BY-NC: not for commercial use | Kept only as the numbers the cloner hears |
| [IndicTrans2](https://github.com/AI4Bharat/IndicTrans2) distilled 200M, the translator | AI4Bharat | [MIT](licences/IndicTrans2.txt) | [ONNX version](https://huggingface.co/hari31416/indictrans2-en-indic-dist-200M-ONNX-int8) by hari31416. `models/write/cross_attention.onnx` was made from it, so that the browser needs less memory |
| [TinyASR](https://github.com/dkaraush/tinyasr), the listener (`vendor/tinyasr/`) | dkaraush | [Apache 2.0](licences/Apache-2.0.txt) | |
| [Silero VAD](https://github.com/snakers4/silero-vad), finds speech | Silero Team | [MIT](licences/Silero-VAD.txt) | |
| [Spleeter](https://github.com/deezer/spleeter) 2 stems, takes the voices out | Deezer | [MIT](licences/Spleeter.txt) | [ONNX version](https://huggingface.co/csukuangfj/sherpa-onnx-spleeter-2stems) by csukuangfj |
| [WeSpeaker ResNet34-LM](https://huggingface.co/Wespeaker/wespeaker-voxceleb-resnet34-LM), tells people apart | WeSpeaker, trained on VoxCeleb | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | |
| How to tell a man's voice from a woman's (the numbers in `engine/manly.js`) | Learned from 111 clips of [FLEURS](https://huggingface.co/datasets/google/fleurs) by Google and 38 computer-made voices | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Only 256 numbers worked out from them are inside, no recordings |
| English words in Kannada letters (`models/write/english.json`) | Sulabh Katiyar, in [Indic Tiny TTS](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-kannada) | [MIT](licences/Indic-Tiny-TTS.txt) | Turned into JSON |
| ↳ made with [IndicXlit](https://github.com/AI4Bharat/IndicXlit) | AI4Bharat | [MIT](licences/IndicXlit.txt) | |
| ↳ and the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) | Carnegie Mellon University | [BSD style](licences/CMU-Pronouncing-Dictionary.txt) | |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.31.1 (`vendor/onnxruntime/`) | Microsoft | [MIT](vendor/onnxruntime/LICENSE) | |
