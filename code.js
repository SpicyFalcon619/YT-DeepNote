// code.js: colours for the code in a note. It finds out the language, and paints without touching the text:
// the colours are ranges the browser keeps beside the page (CSS custom highlights), so nothing of them is ever saved.
(() => {
  const DN = globalThis.DN;
  const STR = String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`;
  const NUM = String.raw`\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)[a-zA-Z]{0,3}\b|(?<![\w.])\.\d+\b`;
  const END = String.raw`(?![\s\S])`;
  const SLASH = String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|${END})`;
  const HASH = String.raw`(?<![^\s;(])#[^\n]*`;
  const NAME = String.raw`\b[A-Z]\w*[a-z]\w*\b`; // Scanner, ArrayList
  const CALL = String.raw`[A-Za-z_]\w*(?=\s*\()`;
  const words = (s) => String.raw`\b(?:${s.trim().split(/\s+/).join('|')})\b`;
  const rule = (parts, flags = '') => new RegExp(Object.entries(parts).filter(([, v]) => v).map(([k, v]) => `(?<${k}>${v})`).join('|'), `gm${flags}`);
  const like = (key, { com = SLASH, str = STR, meta = '', type = '', flags = '', names = NAME, more = '', call = CALL } = {}) => rule({ com, meta, str, num: NUM, key: words(key), type: [type && words(type), names, more].filter(Boolean).join('|'), fn: call }, flags);

  const CTYPES = 'int char float double long short unsigned signed void bool size_t FILE int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t';
  const CKEYS = 'auto break case const continue default do else enum extern for goto if inline register return sizeof static struct switch typedef union volatile while NULL true false';
  const INCLUDE = { meta: String.raw`^[ \t]*#[ \t]*[a-z]+`, str: String.raw`(?<=#[ \t]*include[ \t]*)<[^>\n]*>?|${STR}` };
  const JKEYS = 'async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new null of return set static super switch this throw try typeof undefined var void while yield true false NaN Infinity';
  const TICKS = String.raw`${'`'}(?:\\.|[^${'`'}\\])*${'`'}?|${STR}`;
  const PYSTR = String.raw`[rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|${END})|'''[\s\S]*?(?:'''|${END}))|(?:\b[rbfuRBFU]{1,2})?(?:${STR})`;
  const TAG = 'html|head|body|div|span|p|a|ul|ol|li|h[1-6]|script|style|img|table|tr|td|form|input|button|label|section|nav|main|header|footer|link|meta|title';

  /* name on the screen, name in Markdown, name in Notion, other names you may type after ```, rules, and what gives it away */
  const LANGS = {
    c: ['C', 'c', 'c', '', like(CKEYS, { ...INCLUDE, type: CTYPES }), [[/#\s*include\s*<\w+(\/\w+)?\.h>/, 3], [/#\s*(include|define|ifndef|pragma)\b/, 2], [/\b(printf|scanf|malloc|free|strlen)\s*\(/, 2], [/\bint\s+main\s*\(/, 2], [/\b(int|char|float|double)\s+\**\w+\s*(\[\w*\])?\s*[=;,(]/, 2], [/\bstruct\s+\w+/, 1]]],
    cpp: ['C++', 'cpp', 'c++', 'c++ cc', like(`${CKEYS} catch class constexpr const_cast delete dynamic_cast explicit final friend mutable namespace new noexcept nullptr operator override private protected public static_cast template this throw try typename using virtual`, { ...INCLUDE, type: `${CTYPES} string vector map set pair queue stack` }), [[/#\s*include\s*<[a-z_]+>/, 4], [/\bstd::|\b(cout|cin)\s*(<<|>>)|\busing\s+namespace\b/, 4], [/\btemplate\s*</, 3], [/\b(vector|unordered_map|unique_ptr)\s*</, 3]], 'c'],
    java: ['Java', 'java', 'java', '', like('abstract assert break case catch class const continue default do else enum extends final finally for if implements import instanceof interface native new null package private protected public record return static strictfp super switch synchronized this throw throws transient try var void volatile while true false', { meta: String.raw`@\w+`, type: 'boolean byte char double float int long short' }), [[/\bSystem\.(out|in|err)\b|\bpublic\s+static\s+void\s+main\b/, 5], [/\bimport\s+javax?\./, 5], [/\b(public|private|protected)\s+(static\s+|final\s+|abstract\s+)*[\w<>[\]]+\s+\w+/, 2], [/\bString\s+\w+/, 2], [/@Override/, 3], [/\bnew\s+[A-Z]\w*(<[^>]*>)?\s*\(/, 1], [/\b(Scanner|ArrayList|HashMap)\b/, 3]]],
    python: ['Python', 'python', 'python', 'py python3', like('and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield None True False self', { com: HASH, str: PYSTR, meta: String.raw`^[ \t]*@[\w.]+`, type: 'int str float bool list dict set tuple bytes object' }), [[/^\s*def\s+\w+\s*\(.*\).*:/m, 5], [/^\s*def\s+\w+\s*\(/m, 2], [/^\s*from\s+[\w.]+\s+import\b/m, 4], [/^\s*import\s+[\w.]+(\s+as\s+\w+)?(\s*,\s*[\w.]+)*\s*$/m, 3], [/\bprint\s*\(/, 2], [/^\s*(if|for|while|elif|else|class|try|except|with)\b[^{};]*:\s*(#.*)?$/m, 3], [/\bself\.|__\w+__|\bNone\b|\bin\s+range\(/, 3]]],
    js: ['JavaScript', 'js', 'javascript', 'javascript jsx node', like(JKEYS, { str: TICKS }), [[/\b(const|let|var)\s+[\w{[$]+/, 2], [/=>/, 2], [/\bconsole\.\w+\s*\(/, 4], [/\bfunction\b\s*\w*\s*\(/, 2], [/\bdocument\.|\brequire\s*\(|===|!==/, 2], [/\bimport\b.*\bfrom\s+['"]/, 4], [/\bexport\s+(default|const|function)\b/, 3]]],
    ts: ['TypeScript', 'ts', 'typescript', 'typescript tsx', like(`${JKEYS} abstract as declare enum implements interface keyof namespace private protected public readonly satisfies type`, { str: TICKS, type: 'any bigint boolean never number object string symbol unknown' }), [[/[\w)\]?]\s*:\s*(string|number|boolean|void|any|unknown)\b/, 3], [/\binterface\s+\w+[^{]*\{/, 2], [/^\s*(export\s+)?type\s+\w+(<.*>)?\s*=/m, 3]], 'js'],
    html: ['HTML', 'html', 'html', 'xml svg', rule({ com: String.raw`<!--[\s\S]*?(?:-->|${END})`, meta: String.raw`<!\w+[^>\n]*>?|<\/?[\w:-]+|\/?>`, str: String.raw`(?<==\s*)(?:"[^"]*"?|'[^']*'?)`, type: String.raw`\b[\w:-]+(?=\s*=\s*["'])`, num: String.raw`&#?\w+;` }), [[/<!doctype\s+html/i, 9], [new RegExp(`</?(${TAG})(\\s[^<>]*)?>`, 'i'), 5]]],
    css: ['CSS', 'css', 'css', 'scss', rule({ com: String.raw`\/\*[\s\S]*?(?:\*\/|${END})`, meta: String.raw`@[\w-]+`, str: STR, type: String.raw`(?<=[{;]\s*|^[ \t]+)-{0,2}[a-zA-Z][\w-]*(?=\s*:)`, key: String.raw`[.#]?[a-zA-Z_][\w-]*(?=[^;{}\n]*\{)|:{1,2}[a-z-]+(?=[^;{}\n]*\{)`, num: String.raw`#[\da-fA-F]{3,8}\b|(?<![\w-])-?(?:\d*\.)?\d+(?:%|[a-z]+)?`, fn: String.raw`[a-z-]+(?=\()` }), [[/[.#]?[\w-]+[^;{}()=]*\{\s*(--)?[a-z-]+\s*:\s*[^;{}]+[;}]/, 3], [/@(media|import|keyframes|font-face)\b/, 4], [/\b(color|margin|padding|display|font-size|background|width|height)\s*:\s*[^;{}]+;/, 2]]],
    json: ['JSON', 'json', 'json', '', rule({ type: String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`, str: String.raw`"(?:\\.|[^"\\\n])*"?`, num: String.raw`-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b`, key: words('true false null') }), [[/^\s*[[{](?=[\s\S]*"[^"\n]*"\s*:)(?![\s\S]*[;=])/, 6]]],
    sql: ['SQL', 'sql', 'sql', 'mysql postgres sqlite', like('add all alter and as asc avg between by cascade case check column constraint count create cross database default delete desc distinct drop else end exists foreign from full group having in index inner insert into is join key left like limit max min not null offset on or order outer primary references right select set sum table then top truncate union unique update use using values view when where with', { com: String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|${END})`, str: String.raw`'(?:''|[^'])*'?|"[^"\n]*"?|${'`'}[^${'`'}\n]*${'`'}?`, type: 'int integer bigint smallint decimal numeric float double real varchar char text date datetime timestamp time boolean blob serial', names: '', flags: 'i' }), [[/^\s*(select\b[\s\S]*\bfrom\b|insert\s+into\b|create\s+(or\s+replace\s+)?(table|database|view|index)\b|update\s+\w+\s+set\b|delete\s+from\b|alter\s+table\b|drop\s+(table|database)\b)/im, 6], [/^\s*SELECT\b/m, 3]]],
    bash: ['Shell', 'bash', 'bash', 'sh shell zsh console', like('case do done elif else esac exit export fi for function if in local read return select set shift source then until unset while', { com: HASH, str: String.raw`"(?:\\.|[^"\\])*"?|'[^']*'?`, meta: String.raw`^\$(?=\s)`, names: '', call: String.raw`(?<=^[ \t]*(?:\$[ \t]+)?(?:sudo[ \t]+)?|[|;&(][ \t]*)[A-Za-z_.\/][\w.\/-]*(?!\w*=)`, more: String.raw`\$(?:\{[^}\n]*\}?|\w+|[@#?*!$])|(?<=\s)--?[A-Za-z][\w-]*` }), [[/^#!.*\b(ba|z)?sh\b/, 9], [/^\s*\$\s+\w/m, 3], [/^\s*(sudo|apt(-get)?|npm|npx|pip3?|git|cd|mkdir|curl|wget|chmod|docker|echo|export|brew)\s+[\w./~$"'-]/m, 3], [/^\s*(fi|done|esac)\b/m, 3]]],
    csharp: ['C#', 'csharp', 'c#', 'c# cs', like('abstract as async await base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach get goto if implicit in interface internal is lock namespace new null operator out override params private protected public readonly record ref return sealed set sizeof static struct switch this throw try typeof using var virtual void volatile where while yield true false', { str: String.raw`[$@]{0,2}(?:${STR})`, type: 'bool byte char decimal double float int long object sbyte short string uint ulong ushort dynamic' }), [[/\busing\s+System\b/, 5], [/\bConsole\.(Write|Read)/, 5], [/\bstring\s+\w+\s*[=;]/, 1], [/\bforeach\s*\(/, 1], [/\{\s*get;/, 4]]],
    php: ['PHP', 'php', 'php', '', like('abstract and array as break case catch class clone const continue default do echo else elseif extends final finally fn for foreach function global if implements include instanceof interface isset match namespace new null or print private protected public require require_once return static switch throw trait try unset use var while true false', { com: `${SLASH}|${HASH}`, meta: String.raw`<\?(?:php|=)?|\?>`, more: String.raw`\$\w+` }), [[/<\?(php|=)/, 9], [/^\s*\$\w+\s*=[^=].*;/m, 4], [/\becho\s+["$]/, 1]]],
    go: ['Go', 'go', 'go', 'golang', like('break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false iota', { str: TICKS, type: 'bool byte complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 any' }), [[/^package\s+\w+\s*$/m, 5], [/\bfunc\s+(\([^)]*\)\s*)?\w+\s*\(/, 3], [/\w\s*:=\s*\S/, 2], [/\bfmt\.\w+/, 4]]],
    rust: ['Rust', 'rust', 'rust', 'rs', like('as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while true false', { str: String.raw`"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\\n])'`, meta: String.raw`#!?\[[^\]\n]*\]?|\b\w+!(?=[([{])`, type: 'bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize' }), [[/\bfn\s+\w+\s*(<[^>]*>)?\(/, 4], [/\blet\s+mut\b/, 5], [/\b(println|vec|format|panic)!/, 5], [/\bimpl\b|\bpub\s+(fn|struct|enum|mod)\b/, 3]]],
    kotlin: ['Kotlin', 'kotlin', 'kotlin', 'kt', like('abstract as break by catch class companion constructor continue data do else enum finally for fun if import in init interface internal is lateinit null object open override package private protected public return sealed super suspend this throw try val var when while true false', { meta: String.raw`@\w+`, str: String.raw`"""[\s\S]*?(?:"""|${END})|${STR}` }), [[/\bfun\s+(\w+\.)?\w+\s*\(/, 5], [/\bval\s+\w+/, 3], [/\bdata\s+class\b/, 4]]],
    swift: ['Swift', 'swift', 'swift', '', like('as associatedtype break case catch class continue default defer deinit do else enum extension fallthrough false fileprivate for func guard if import in init inout internal is let nil open operator override private protocol public repeat rethrows return self Self static struct subscript super switch throw throws true try typealias var where while', { meta: String.raw`[@#]\w+` }), [[/\bimport\s+(UIKit|SwiftUI|Foundation)\b/, 6], [/\bguard\s+let\b|\bif\s+let\b/, 4], [/\bfunc\s+\w+\s*\([^)]*\)\s*(->\s*[\w?[\]]+\s*)\{/, 5], [/\b(let|var)\s+\w+\s*:\s*[A-Z]\w+/, 3]]],
    ruby: ['Ruby', 'ruby', 'ruby', 'rb', like('alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo require rescue retry return self super then true undef unless until when while yield puts attr_accessor', { com: HASH, more: String.raw`@{1,2}\w+|(?<![\w:]):[a-z_]\w*` }), [[/^\s*puts\b/m, 4], [/^\s*end\s*$/m, 3], [/\battr_(accessor|reader)\b|\.each\s+do\b/, 5]]],
    r: ['R', 'r', 'r', '', like('break else for function if in next repeat return while TRUE FALSE NULL NA Inf NaN library', { com: HASH }), [[/\w\s*<-\s*\S/, 4], [/^\s*library\(\w+\)/m, 5]]],
    matlab: ['MATLAB', 'matlab', 'matlab', 'octave', like('break case catch continue else elseif end for function global if otherwise parfor persistent return switch try while', { com: String.raw`%[^\n]*` }), [[/^\s*%/m, 3], [/\b(fprintf|disp|zeros|ones|linspace)\s*\(/, 3], [/^\s*function\s+.*=\s*\w+\s*\(/m, 5]]],
    text: ['Plain text', '', 'plain text', 'txt plain', null, []],
  };
  const SOME = rule({ str: String.raw`"[^"\n]*"`, num: NUM }); // a line nobody knows still has its numbers

  const hints = (text, k) => LANGS[k][5].reduce((sum, [re, n]) => sum + (re.test(text) ? n : 0), 0);
  /** The language a piece of code is most likely written in, or '' */
  DN.guess = (text) => {
    const some = text.slice(0, 4000);
    let best = '';
    let most = 1;
    for (const k of Object.keys(LANGS)) {
      let n = hints(some, k);
      if (n && LANGS[k][6]) n += hints(some, LANGS[k][6]); // C++ is C and more, TypeScript is JavaScript and more
      if (n > most) { most = n; best = k; }
    }
    return best;
  };
  DN.LANGS = Object.entries(LANGS).map(([k, l]) => [k, l[0]]);
  /** The language you may mean with a word after ``` */
  DN.langOf = (word) => { const w = word.trim().toLowerCase(); return w && Object.keys(LANGS).find((k) => k === w || LANGS[k][1] === w || LANGS[k][3].split(' ').includes(w)); };
  DN.isLang = (k) => Object.hasOwn(LANGS, k);
  /** The language of a code block: the one you picked, or the guess */
  DN.lang = (pre) => { const own = pre.getAttribute('data-lang'); const k = own && DN.isLang(own) ? own : DN.guess(pre.textContent); return { key: k, picked: k === own, name: k ? LANGS[k][0] : 'Code', md: k ? LANGS[k][1] : '', notion: k ? LANGS[k][2] : 'plain text' }; };

  /** The coloured pieces of a text: [kind, from, to] */
  DN.tokens = (text, key) => {
    const re = key === 'text' ? null : key ? LANGS[key][4] : SOME;
    const out = [];
    if (!re || text.length > 30000) return out;
    for (const m of text.matchAll(re)) for (const k in m.groups) if (m.groups[k]) { out.push([k, m.index, m.index + m[0].length]); break; }
    return out;
  };

  const KINDS = ['com', 'str', 'num', 'key', 'type', 'fn', 'meta'];
  const seen = new WeakMap();
  let shown = [];
  /** Colours every code block given; only when one of them has changed */
  DN.colour = (pres) => {
    const all = globalThis.CSS?.highlights;
    if (!all || !globalThis.Highlight) return;
    let fresh = pres.length !== shown.length;
    const now = pres.map((pre) => {
      const nodes = [];
      let text = '';
      const walk = document.createTreeWalker(pre, NodeFilter.SHOW_ALL);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { if (n.nodeType === 3) { nodes.push([n, text.length]); text += n.data; } else if (n.nodeName === 'BR') text += '\n'; }
      const { key } = DN.lang(pre);
      const was = seen.get(pre);
      if (was && was.text === text && was.key === key && was.nodes.length === nodes.length && was.nodes.every(([n], i) => n === nodes[i][0])) return was;
      fresh = true;
      const is = { text, key, nodes, tokens: DN.tokens(text, key) };
      seen.set(pre, is);
      return is;
    });
    if (!fresh && now.every((x, i) => x === shown[i])) return;
    shown = now;
    const sets = Object.fromEntries(KINDS.map((k) => [k, new Highlight()]));
    for (const { nodes, tokens } of now) {
      let i = 0;
      for (const [kind, from, to] of tokens) {
        while (i < nodes.length - 1 && nodes[i + 1][1] <= from) i++;
        for (let j = i; j < nodes.length && nodes[j][1] < to; j++) {
          const [n, at] = nodes[j];
          const a = Math.max(0, from - at);
          const z = Math.min(n.length, to - at);
          if (a < z) sets[kind].add(new StaticRange({ startContainer: n, startOffset: a, endContainer: n, endOffset: z }));
        }
      }
    }
    for (const k of KINDS) if (sets[k].size) all.set(`nh-${k}`, sets[k]); else all.delete(`nh-${k}`);
  };
})();
