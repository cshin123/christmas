# Merry Christmas

An interactive 3D Christmas celebration. Open it at https://cshin123.github.io/christmas/

Add a name to the end of the link to put it on the present, for example `https://cshin123.github.io/christmas/#Grandma`.

The live New Year's village is in [`newyear`](newyear), and its small server is in [`newyear-server`](newyear-server). The things to buy are listed at the top of [`things.js`](newyear/things.js), and the coins, shops, snowballs, race and star game are in [`games.js`](newyear/games.js). Tap "See midnight now" in the village, or add `?practice` to its address, to see the midnight show early. The words of the speech are in [`newyear/speech.js`](newyear/speech.js).

## Credits

- 3D: [three.js](https://threejs.org) (MIT)
- Narrator: [Pocket TTS](https://github.com/kyutai-labs/pocket-tts) by Kyutai (CC BY 4.0)
- Opening film and village models: made in [Blender](https://www.blender.org)
- Moon map: [NASA Scientific Visualization Studio, CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) (public domain)
- Music: arrangements of public domain carols and one original tune, played with free recordings of real instruments ([VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE), [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums), [Weresax](https://github.com/sfzinstruments/karoryfer.weresax), [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass), and crowds from [Freesound](https://freesound.org), all CC0). How it is made: [`newyear/tools`](newyear/tools)

The voices in the New Year's speech were made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free text-to-speech model (Apache 2.0). Mrs. Claus was made with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache 2.0).
