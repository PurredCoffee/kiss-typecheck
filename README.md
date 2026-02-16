# typecheck-kiss

A very simple type checker for runtime JavaScript. It is designed to run as fast as possible, and to be as small as possible.

## Usage

```javascript
const {isType} = require('kiss-typecheck');

console.log(isType('number', 1)); // true
console.log(isType('number', '1')); // false
console.log(isType('number?', undefined)); // true
console.log(isType('number?', 1)); // true
console.log(isType('number?', '1')); // false
console.log(isType('Error', new Error())); // true
console.log(isType('Error', {})); // false
console.log(isType('{x number}', {x: 1})); // true
console.log(isType('{x number}', {x: '1'})); // false
console.log(isType('[number]', [1, 2, 3])); // true
console.log(isType('[number]', [1, '2', 3])); // false
console.log(isType('number | string', 1)); // true
console.log(isType('number | string', '1')); // true
console.log(isType('number | string', true)); // false
console.log(isType('"a"|"b"', 'a')); // true
console.log(isType('"a"|"b"', 'b')); // true
console.log(isType('"a"|"b"', 'c')); // false
console.log(isType('(number, string)', [1, '1'])); // true
console.log(isType('(number, string)', ['1', 1])); // false
console.log(isType('<number>', {a: 1, b: 2})); // true
console.log(isType('<number>', {a: 1, b: '2'})); // false
```
