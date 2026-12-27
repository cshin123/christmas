// The speech before midnight. Change the words here.
// at: seconds before midnight, len: how long the words stay up. {year} becomes the new year.
// who: santa, mrs or host. clip: the voice for the line. To use your own recording, put it in art/voice/ and change the name here.
// year: the only year the recording is right for. In other years the words are only shown.
// The voices were made with Kokoro (Apache 2.0) and, for Mrs. Claus, Pocket TTS by Kyutai (CC BY 4.0). If you change the words, the recording has to be made again.
'use strict';
// The music, art/band.mp3, starts LEAD seconds before midnight. The rest are places in it, in beats after midnight.
const BAND = { LEAD: 78, BEAT: .4, SWING: 8, AULD: 72, SHOUT: 136, LAST: 152 };
const CAST = { santa: 'Santa', mrs: 'Mrs. Claus', host: 'Charlie' };
const SPEECH = [
  { who: 'santa', at: 69.9, len: 5.8, say: 'Good evening, everyone, and welcome to the grandest party at the North Pole!', clip: 'art/voice/s1.mp3' },
  { who: 'mrs', at: 64, len: 3.95, say: 'He\'s been practicing that all week, dears.', clip: 'art/voice/m1.mp3' },
  { who: 'santa', at: 60, len: 7.3, say: 'What a year it\'s been. We laughed, we worked, we missed a few people, and we made it here together.', clip: 'art/voice/s2.mp3' },
  { who: 'mrs', at: 52.65, len: 8.7, say: 'So look around you tonight. The best gift was never under the tree. It\'s whoever is standing next to you.', clip: 'art/voice/m2.mp3' },
  { who: 'santa', at: 43.9, len: 6.6, say: 'And now, the host of tonight\'s party, the one who built this whole village for you... Charlie!', clip: 'art/voice/s3.mp3' },
  { who: 'host', at: 35, len: 6.4, say: 'Thank you all for being here. Raise your glasses, look up, and let\'s bring in {year}!', clip: 'art/voice/h1.mp3', year: 2027 },
];
