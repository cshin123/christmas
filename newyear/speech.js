// The speech before midnight. Change the words here.
// at: seconds before midnight, len: how long the words stay up. {year} becomes the new year.
// who: santa, mrs or host. To add a recorded voice, put the sound file in art/ and add clip: 'art/name.mp3' to a line.
'use strict';
// The music, art/band.mp3, starts LEAD seconds before midnight. The rest are places in it, in beats after midnight.
const BAND = { LEAD: 78, BEAT: .4, SWING: 8, AULD: 72, SHOUT: 136, LAST: 152 };
const CAST = { santa: 'Santa', mrs: 'Mrs. Claus', host: 'Charlie' };
const SPEECH = [
  { who: 'santa', at: 69.5, len: 5.3, say: 'Good evening, everyone, and welcome to the grandest party at the North Pole!' },
  { who: 'mrs', at: 64, len: 3.6, say: 'He\'s been practicing that all week, dears.' },
  { who: 'santa', at: 60.2, len: 7.4, say: 'What a year it\'s been. We laughed, we worked, we missed a few people, and we made it here together.' },
  { who: 'mrs', at: 52.6, len: 8.6, say: 'So look around you tonight. The best gift was never under the tree. It\'s whoever is standing next to you.' },
  { who: 'santa', at: 43.6, len: 6.4, say: 'And now, the host of tonight\'s party, the one who built this whole village for you... Charlie!' },
  { who: 'host', at: 35, len: 6.4, say: 'Thank you all for being here. Raise your glasses, look up, and let\'s bring in {year}!' },
];
