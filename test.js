const UserAgent = require('./index');

const ua = new UserAgent();

console.log("Random UA string:", ua.random);
console.log("Random Chrome UA string:", ua.chrome);
console.log("Random Safari UA string:", ua.safari);
console.log("Full JSON obj for Edge:", ua.getEdge);

const strictUA = new UserAgent({ browsers: ['Firefox'], os: ['Linux'] });
console.log("Strict Firefox on Linux:", strictUA.random);
