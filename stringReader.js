const primitive = Symbol.for('Symbol.toPrimitive');
const inspect = Symbol.for('Symbol.inspect');
/**
 * 
 * @param {string} str
 */
module.exports = (str) => {
    let pos = 0;
    return new Proxy({
        at(i) {return str.at(pos + i)},
        charAt(i) {return str.charAt(pos + i)},
        charCodeAt(i) {return str.charCodeAt(pos + i)},
        codePointAt(i) {return str.codePointAt(pos + i)},
        concat(...s) {return str.substring(pos).concat(...s)},
        endsWith(s) {return str.endsWith(...s)},
        includes(s, i) {return str.includes(s,pos + (i ?? 0))},
        indexOf(s, i) {return str.indexOf(s,pos + (i ?? 0)) - pos},
        isWellFormed() {return str.substring(pos).isWellFormed()},
        lastIndexOf(s, p) {return str.lastIndexOf(s, p) - pos},
        get length() {return str.length - pos},
        set length(i) {str.length = i + pos},

        startsWith(s, i) {return str.startsWith(s, pos + (i ?? 0))},
        valueOf() {return str.substring(pos)},
        /**
         * 
         * @param {string|number} count 
         * @param {boolean} escapeable 
         * @returns 
         */
        consume(count = 1, escapeable=false) {
            if(typeof count == 'string') {
                if(escapeable) {
                    let c = 0;
                    let char;
                    while(char = str[c + pos]) {
                        if(char == '\\') {
                            if(str[c+1+pos] == count) break;
                            c += 2;
                            continue;
                        }
                        if(char == count) break;
                        c += 1;
                    }
                    count = c;
                } else count = str.indexOf(count, pos) - pos;
            }
            const retVal = str.substring(pos, count + pos);
            pos += count;
            return retVal;
        }, 
        pass() {
            const len = str.length - pos;
            pos = str.length - str.substring(pos).trimStart().length;
            return len - pos;
        }, 
        tillSpecial(whitespace=true) {
            const specials = ['"',"'",'<','>','{','}','(',')','[',']','|','?'];
            if(whitespace) {
                specials.push(' ');
            }
            let char;
            let str = "";
            while(char = this.consume()) {
                str += char;
                if(char == '\\') {
                    str += this.consume();
                    continue;
                }
                if(specials.includes(char)) {
                    pos -= 1;
                    str = str.substring(0, str.length-1);
                    break;
                }
            }
            return str;
        },
        return(count = 1) {
            if(typeof count == 'string') {
                count = str.lastIndexOf(count, pos) - pos;
            }
            const retVal = str.substring(pos - count, pos);
            pos -= count;
            return retVal;
        },
        [primitive]() {
            return str.substring(pos);
        }
    }, {
        get(target, p, receiver) {
            if(typeof p === 'number') {
                return string[pos + p];
            }
            return Reflect.get(target, p, receiver);
        },
        set(target, p, n, receiver) {
            return false;
        }
    })
}