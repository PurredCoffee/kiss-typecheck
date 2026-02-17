//@ts-check

const strReader = require('./stringReader')

/**
 * @typedef {{t:0, v: 2|3, p:[number|null, number|null]}|{t:0, v: string|number}|{t: 1, v: string|number}|{t: 2, v: {n: string, v: node[]}[]}|{t: 3|4, v: node[]}|{t: 5, v: node[][]}} node
 */
/**
 * 
 * @param {ReturnType<strReader>} type 
 * @returns {node[]}
 */
function buildTree(type) {
    /**
     * @type {node[]}
     */
    const checks = [];
    do {
        type.pass();
        let char;
        switch(char = type.consume()) {
            case '"':
            case "'":
            case '`':
                checks.push({
                    t: 1,
                    v: type.consume(char, true)
                });
                type.pass();
                type.consume();
                break;
            case '0': case '1': case '2': case '3': case '4': case '5': case '6': case '7': case '8': case '9':
                type.return();
                checks.push({
                    t: 1,
                    v: parseFloat(type.tillSpecial())
                });
                break;
            case '{':
                {
                    let i;
                    type.pass();
                    const subchecks = [];
                    while(i = type.tillSpecial(true)) {
                        subchecks.push({
                            n: i,
                            v: buildTree(type)
                        });
                        type.pass();
                    }
                    checks.push({
                        t: 2,
                        v: subchecks
                    });
                    type.consume();
                }
                break;
            case '<':
                checks.push({
                    t: 3,
                    v: buildTree(type)
                });
                type.pass();
                type.consume();
                break;
            case '[':
                checks.push({
                    t: 4,
                    v: buildTree(type)
                });
                type.pass();
                type.consume();
                break;
            case '(': {
                const subchecks = [];
                while(type.at(0) != ')') {
                    subchecks.push(buildTree(type));
                    type.pass();
                }
                checks.push({
                    t: 5,
                    v: subchecks
                });
                type.consume();
                break;
            }
            default:
                type.return(1);
                /** @type {string|number} */
                let v = type.tillSpecial(true);
                let p = undefined;
                let x = v.split('-');
                switch(x.splice(0, 1)[0]) {
                    case 'null': v=0; break;
                    case 'boolean': v=1; break;
                    case 'number': p=x.map(parseFloat); v=2; break;
                    case 'string': p=x.map(parseFloat); v=3; break;
                    case 'function': v=4; break;
                    case 'object': v=5; break;
                    case 'bigint': v=5; break;
                }
                checks.push({
                    t: 0,
                    v,
                    //@ts-ignore
                    p
                });
                break;
        }
        type.pass();
        if(type.consume() == '?') {
            checks.push({
                t: 0,
                v: 0
            });
            type.consume();
        }
        type.return();
        type.pass();
    } while(type.consume() == '|')
    type.return();
    return checks;
}
/**
 * 
 * @param {node[]} tree 
 * @param {any} value
 * @returns {boolean}
 */
function checkTree(tree, value) {
    return tree.some(v => {
        switch(v.t) {
            case 0:
                switch(v.v) {
                    case 0:
                        return value == null;
                    case 1:
                        return typeof value == 'boolean';
                    case 2:
                        if(typeof value != 'number') return false;
                        if(v.p[0] && value > v.p[0]) return false;
                        if(v.p[1] && value < v.p[1]) return false;
                        return true;
                    case 3:
                        if(typeof value != 'string') return false;
                        if(v.p[0] && value.length > v.p[0]) return false;
                        if(v.p[1] && value.length < v.p[1]) return false;
                        return true;
                    case 4:
                        return typeof value == 'function';
                    case 5:
                        return typeof value == 'object' && value != null;
                    case 6:
                        return typeof value == 'bigint';
                    default:
                        return typeof value == 'object' && value && Object.getPrototypeOf(value)?.constructor?.name == v.v;
                }
            case 1:
                return value === v.v;
            case 2:
                return typeof value == 'object' && value && v.v.every(s => checkTree(s.v, value[s.n]));
            case 3:
                return typeof value == 'object' && value && Object.values(value).every(s => checkTree(v.v, s));
            case 4:
                return Array.isArray(value) && value.every(s => checkTree(v.v, s));
            case 5:
                return Array.isArray(value) && v.v.every((s, i) => checkTree(s, value[i]));
        }
    });
}
/**
 * @type {Map<string, node[]>}
 */
const cache = new Map();
/**
 * 
 * @param {string} type 
 * @param {any} value 
 */
// @ts-ignore
function isType(type, value) {
    const tree = cache.getOrInsertComputed(type, v => buildTree(strReader(v)));
    try {
        return checkTree(tree, value);
    } catch(e) {
        return false;
    }
}

module.exports = {
    isType
}