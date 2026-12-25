// node look.js <file> <form tag> [n]: splits examples by whether an email showed a figure above BillTap's amount
const [file, tag, n = '10'] = process.argv.slice(2); const l = require(file)[tag] || [];
const amt = (v) => Number(/\$(\d+)/.exec(v)[1]);
const more = l.filter((x) => { const h = JSON.parse(x); return h.ev.some((v) => /^(own|notice)/.test(v) && amt(v) > h.owed); });
console.log('##', tag, l.length, 'with a figure above BillTap amount read:', more.length); more.slice(0, +n).forEach((x) => console.log(x));
console.log('-- others'); l.filter((x) => !more.includes(x)).slice(0, +n).forEach((x) => console.log(x));
