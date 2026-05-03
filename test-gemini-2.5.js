const apiKey = "AIzaSyAPSpqSgn8c-qFYUZmNXCkW5VfATQXa_t4";
const model = "gemini-2.5-flash";
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ contents: [{ parts: [{ text: "Hello" }] }] })
})
.then(res => res.text().then(text => ({ status: res.status, text })))
.then(({ status, text }) => console.log(status, text))
.catch(err => console.error(err));
