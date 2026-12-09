export interface PythonRunResult {
  stdout: string[];
  error: string | null;
  elapsedMs: number;
  steps: number;
}

type PyVal = unknown;

class ReturnSignal {
  value: PyVal;
  constructor(value: PyVal) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

class PyRuntimeError extends Error {
  line: number;
  constructor(line: number, message: string) {
    super(message);
    this.line = line;
  }
}

interface PyFunc {
  __pyFunc: true;
  name: string;
  params: { name: string; defaultVal?: string }[];
  body: BlockNode;
  closure: Scope;
}

type Scope = Record<string, PyVal>;

interface StmtNode {
  line: number;
  kind:
    | 'expr'
    | 'assign'
    | 'augAssign'
    | 'if'
    | 'for'
    | 'while'
    | 'def'
    | 'return'
    | 'break'
    | 'continue'
    | 'pass';
  text?: string;
  target?: string;
  op?: string;
  expr?: string;
  branches?: { cond: string | null; body: BlockNode }[];
  varNames?: string[];
  iterExpr?: string;
  body?: BlockNode;
  elseBody?: BlockNode;
  funcName?: string;
  params?: { name: string; defaultVal?: string }[];
}

type BlockNode = StmtNode[];

function isPyFunc(v: unknown): v is PyFunc {
  return typeof v === 'object' && v !== null && '__pyFunc' in v;
}

function pyTruth(v: PyVal): boolean {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof Set) return v.size > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return Boolean(v);
}

function pyRepr(v: PyVal, nested = false): string {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return nested ? `'${v}'` : v;
  if (Array.isArray(v)) {
    return `[${v.map((item) => pyRepr(item, true)).join(', ')}]`;
  }
  if (v instanceof Set) {
    return `{${Array.from(v).map((item) => pyRepr(item, true)).join(', ')}}`;
  }
  if (isPyFunc(v)) return `<function ${v.name}>`;
  if (typeof v === 'object') {
    const entries = Object.entries(v as Record<string, PyVal>).map(
      ([k, val]) => `${pyRepr(k, true)}: ${pyRepr(val, true)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return String(v);
}

function stripComment(line: string): string {
  let quote: string | null = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
    } else {
      if (ch === "'" || ch === '"') quote = ch;
      else if (ch === '#') return line.slice(0, i);
    }
  }
  return line;
}

function splitTopLevel(src: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let start = 0;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && src.slice(i, i + sep.length) === sep) {
      out.push(src.slice(start, i).trim());
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  out.push(src.slice(start).trim());
  return out;
}

function findTopLevel(src: string, needle: string, fromRight = false): number {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let found = -1;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && src.slice(i, i + needle.length) === needle) {
      if (!fromRight) return i;
      found = i;
    }
  }
  return found;
}

function findTopLevelKeyword(src: string, kw: string, fromRight = false): number {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let found = -1;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && src.slice(i, i + kw.length) === kw) {
      const prev = i > 0 ? src[i - 1] : ' ';
      const next = i + kw.length < src.length ? src[i + kw.length] : ' ';
      if (!/[a-zA-Z0-9_]/.test(prev) && !/[a-zA-Z0-9_]/.test(next)) {
        if (!fromRight) return i;
        found = i;
      }
    }
  }
  return found;
}

function isWrappedByOuterParens(expr: string, open: string, close: string): boolean {
  if (!expr.startsWith(open) || !expr.endsWith(close)) return false;
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    if (depth === 0 && i < expr.length - 1) return false;
  }
  return depth === 0;
}

interface RawLine {
  line: number;
  indent: number;
  text: string;
}

function tokenizeLines(code: string): RawLine[] {
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');
  const out: RawLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const cleaned = stripComment(rawLines[i]).replace(/\t/g, '    ');
    if (!cleaned.trim()) continue;
    const indent = cleaned.length - cleaned.trimStart().length;
    out.push({
      line: i + 1,
      indent,
      text: cleaned.trim(),
    });
  }
  return out;
}

function parseBlock(lines: RawLine[], startIdx: number, expectedIndent: number): [BlockNode, number] {
  const stmts: BlockNode = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const cur = lines[idx];
    if (cur.indent < expectedIndent) break;
    if (cur.indent > expectedIndent) {
      throw new PyRuntimeError(cur.line, 'IndentationError: артық шегініс (indent) байқалды.');
    }

    const txt = cur.text;

    if (txt === 'pass') {
      stmts.push({ line: cur.line, kind: 'pass' });
      idx++;
      continue;
    }
    if (txt === 'break') {
      stmts.push({ line: cur.line, kind: 'break' });
      idx++;
      continue;
    }
    if (txt === 'continue') {
      stmts.push({ line: cur.line, kind: 'continue' });
      idx++;
      continue;
    }
    if (txt === 'return' || txt.startsWith('return ')) {
      stmts.push({
        line: cur.line,
        kind: 'return',
        expr: txt === 'return' ? 'None' : txt.slice(7).trim(),
      });
      idx++;
      continue;
    }

    if (txt.startsWith('if ') && txt.endsWith(':')) {
      const branches: { cond: string | null; body: BlockNode }[] = [];
      const firstCond = txt.slice(3, -1).trim();
      idx++;
      if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
        throw new PyRuntimeError(cur.line, 'IndentationError: if блогының ішінде шегініс қажет.');
      }
      const [firstBody, nextIdx] = parseBlock(lines, idx, lines[idx].indent);
      branches.push({ cond: firstCond, body: firstBody });
      idx = nextIdx;

      while (idx < lines.length && lines[idx].indent === expectedIndent) {
        const nextTxt = lines[idx].text;
        if (nextTxt.startsWith('elif ') && nextTxt.endsWith(':')) {
          const elifCond = nextTxt.slice(5, -1).trim();
          const elifLine = lines[idx].line;
          idx++;
          if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
            throw new PyRuntimeError(elifLine, 'IndentationError: elif блогында шегініс қажет.');
          }
          const [elifBody, afterElif] = parseBlock(lines, idx, lines[idx].indent);
          branches.push({ cond: elifCond, body: elifBody });
          idx = afterElif;
        } else if (nextTxt === 'else:') {
          const elseLine = lines[idx].line;
          idx++;
          if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
            throw new PyRuntimeError(elseLine, 'IndentationError: else блогында шегініс қажет.');
          }
          const [elseBody, afterElse] = parseBlock(lines, idx, lines[idx].indent);
          branches.push({ cond: null, body: elseBody });
          idx = afterElse;
          break;
        } else {
          break;
        }
      }
      stmts.push({ line: cur.line, kind: 'if', branches });
      continue;
    }

    if (txt.startsWith('while ') && txt.endsWith(':')) {
      const cond = txt.slice(6, -1).trim();
      idx++;
      if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
        throw new PyRuntimeError(cur.line, 'IndentationError: while блогында шегініс қажет.');
      }
      const [body, nextIdx] = parseBlock(lines, idx, lines[idx].indent);
      stmts.push({ line: cur.line, kind: 'while', expr: cond, body });
      idx = nextIdx;
      continue;
    }

    if (txt.startsWith('for ') && txt.endsWith(':')) {
      const header = txt.slice(4, -1).trim();
      const inPos = findTopLevelKeyword(header, 'in');
      if (inPos < 0) {
        throw new PyRuntimeError(cur.line, 'SyntaxError: for циклінде "in" сөзі жоқ.');
      }
      const varPart = header.slice(0, inPos).trim();
      const iterExpr = header.slice(inPos + 2).trim();
      const varNames = varPart.split(',').map((s) => s.trim()).filter(Boolean);
      idx++;
      if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
        throw new PyRuntimeError(cur.line, 'IndentationError: for блогында шегініс қажет.');
      }
      const [body, nextIdx] = parseBlock(lines, idx, lines[idx].indent);
      stmts.push({ line: cur.line, kind: 'for', varNames, iterExpr, body });
      idx = nextIdx;
      continue;
    }

    if (txt.startsWith('def ') && txt.endsWith(':')) {
      const match = txt.match(/^def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.*)\)\s*:$/);
      if (!match) {
        throw new PyRuntimeError(cur.line, 'SyntaxError: def функция синтаксисі қате.');
      }
      const funcName = match[1];
      const rawParams = match[2].trim() ? splitTopLevel(match[2], ',') : [];
      const params = rawParams.map((p) => {
        const eqIdx = findTopLevel(p, '=');
        if (eqIdx >= 0) {
          return { name: p.slice(0, eqIdx).trim(), defaultVal: p.slice(eqIdx + 1).trim() };
        }
        return { name: p.trim() };
      });
      idx++;
      if (idx >= lines.length || lines[idx].indent <= expectedIndent) {
        throw new PyRuntimeError(cur.line, 'IndentationError: def блогында шегініс қажет.');
      }
      const [body, nextIdx] = parseBlock(lines, idx, lines[idx].indent);
      stmts.push({ line: cur.line, kind: 'def', funcName, params, body });
      idx = nextIdx;
      continue;
    }

    // Augmented assignment (+=, -=, *=, /=, //=, %=)
    const augOps = ['//=', '**=', '+=', '-=', '*=', '/=', '%='];
    let matchedAug: string | null = null;
    let augPos = -1;
    for (const op of augOps) {
      const p = findTopLevel(txt, op);
      if (p > 0) {
        matchedAug = op;
        augPos = p;
        break;
      }
    }
    if (matchedAug && augPos > 0) {
      stmts.push({
        line: cur.line,
        kind: 'augAssign',
        target: txt.slice(0, augPos).trim(),
        op: matchedAug,
        expr: txt.slice(augPos + matchedAug.length).trim(),
      });
      idx++;
      continue;
    }

    // Standard assignment (making sure it's not ==, !=, <=, >=)
    const eqPos = findTopLevelAssignment(txt);
    if (eqPos > 0) {
      stmts.push({
        line: cur.line,
        kind: 'assign',
        target: txt.slice(0, eqPos).trim(),
        expr: txt.slice(eqPos + 1).trim(),
      });
      idx++;
      continue;
    }

    stmts.push({ line: cur.line, kind: 'expr', text: txt });
    idx++;
  }

  return [stmts, idx];
}

function findTopLevelAssignment(src: string): number {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && ch === '=') {
      const prev = i > 0 ? src[i - 1] : '';
      const next = i + 1 < src.length ? src[i + 1] : '';
      if (!['=', '!', '<', '>'].includes(prev) && next !== '=') {
        return i;
      }
    }
  }
  return -1;
}

export function runPythonCode(code: string, stdinText = ''): PythonRunResult {
  const start = performance.now();
  const stdout: string[] = [];
  const stdinLines = stdinText.split('\n');
  let stdinPtr = 0;
  let steps = 0;
  const MAX_STEPS = 50000;

  const globalScope: Scope = {};

  function tick(line: number) {
    steps++;
    if (steps > MAX_STEPS) {
      throw new PyRuntimeError(
        line,
        'ExecutionTimeout: цикл тым ұзақ орындалды (шексіз цикл болуы мүмкін).'
      );
    }
  }

  function lookup(scopes: Scope[], name: string, line: number): PyVal {
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(scopes[i], name)) {
        return scopes[i][name];
      }
    }
    throw new PyRuntimeError(line, `NameError: '${name}' атауы анықталмаған.`);
  }

  function setVar(scopes: Scope[], name: string, val: PyVal) {
    scopes[scopes.length - 1][name] = val;
  }

  function callBuiltin(name: string, args: PyVal[], kwargs: Record<string, PyVal>, line: number): PyVal {
    switch (name) {
      case 'print': {
        const sep = kwargs.sep !== undefined ? pyRepr(kwargs.sep) : ' ';
        const end = kwargs.end !== undefined ? pyRepr(kwargs.end) : '\n';
        const lineStr = args.map((a) => pyRepr(a)).join(sep);
        if (end === '\n') {
          stdout.push(lineStr);
        } else {
          if (stdout.length === 0) stdout.push(lineStr + end);
          else stdout[stdout.length - 1] += lineStr + end;
        }
        return null;
      }
      case 'input': {
        if (args.length > 0) {
          stdout.push(pyRepr(args[0]));
        }
        const val = stdinPtr < stdinLines.length ? stdinLines[stdinPtr++] : '';
        return val;
      }
      case 'len': {
        const x = args[0];
        if (typeof x === 'string' || Array.isArray(x)) return x.length;
        if (x instanceof Set) return x.size;
        if (x && typeof x === 'object') return Object.keys(x).length;
        throw new PyRuntimeError(line, 'TypeError: бұл типке len() қолданылмайды.');
      }
      case 'range': {
        let rStart = 0;
        let rStop = 0;
        let rStep = 1;
        if (args.length === 1) {
          rStop = Number(args[0]);
        } else if (args.length === 2) {
          rStart = Number(args[0]);
          rStop = Number(args[1]);
        } else if (args.length >= 3) {
          rStart = Number(args[0]);
          rStop = Number(args[1]);
          rStep = Number(args[2]);
        }
        if (rStep === 0) throw new PyRuntimeError(line, 'ValueError: range() қадамы 0 болмауы тиіс.');
        const out: number[] = [];
        if (rStep > 0) {
          for (let v = rStart; v < rStop && out.length < 10000; v += rStep) out.push(v);
        } else {
          for (let v = rStart; v > rStop && out.length < 10000; v += rStep) out.push(v);
        }
        return out;
      }
      case 'int':
        return Math.trunc(Number(args[0] ?? 0));
      case 'float':
        return Number(args[0] ?? 0);
      case 'str':
        return pyRepr(args[0] ?? '');
      case 'bool':
        return pyTruth(args[0]);
      case 'list': {
        const x = args[0];
        if (!x) return [];
        if (typeof x === 'string') return x.split('');
        if (Array.isArray(x)) return [...x];
        if (x instanceof Set) return Array.from(x);
        return Object.keys(x as Record<string, PyVal>);
      }
      case 'set': {
        const x = args[0];
        if (!x) return new Set();
        if (typeof x === 'string') return new Set(x.split(''));
        if (Array.isArray(x)) return new Set(x);
        return new Set();
      }
      case 'abs':
        return Math.abs(Number(args[0]));
      case 'round': {
        const digits = args[1] !== undefined ? Number(args[1]) : 0;
        const factor = 10 ** digits;
        return Math.round(Number(args[0]) * factor) / factor;
      }
      case 'pow':
        return Number(args[0]) ** Number(args[1]);
      case 'min': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return Math.min(...arr.map(Number));
      }
      case 'max': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return Math.max(...arr.map(Number));
      }
      case 'sum': {
        const arr = Array.isArray(args[0]) ? args[0] : [];
        return arr.reduce((acc: number, v: PyVal) => acc + Number(v), Number(args[1] ?? 0));
      }
      case 'sorted': {
        const arr = Array.isArray(args[0]) ? [...args[0]] : [];
        const rev = Boolean(kwargs.reverse);
        arr.sort((a, b) => {
          if (typeof a === 'number' && typeof b === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
        return rev ? arr.reverse() : arr;
      }
      case 'reversed': {
        const arr = Array.isArray(args[0]) ? [...args[0]] : typeof args[0] === 'string' ? args[0].split('') : [];
        return arr.reverse();
      }
      case 'enumerate': {
        const arr = Array.isArray(args[0]) ? args[0] : typeof args[0] === 'string' ? args[0].split('') : [];
        const startAt = Number(args[1] ?? 0);
        return arr.map((item, idx) => [startAt + idx, item]);
      }
      case 'zip': {
        const lists = args.map((a) => (Array.isArray(a) ? a : []));
        const minLen = lists.length ? Math.min(...lists.map((l) => l.length)) : 0;
        const out: PyVal[][] = [];
        for (let i = 0; i < minLen; i++) out.push(lists.map((l) => l[i]));
        return out;
      }
      case 'type': {
        const v = args[0];
        if (v === null) return "<class 'NoneType'>";
        if (typeof v === 'boolean') return "<class 'bool'>";
        if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
        if (typeof v === 'string') return "<class 'str'>";
        if (Array.isArray(v)) return "<class 'list'>";
        return "<class 'object'>";
      }
      case 'ord':
        return String(args[0]).charCodeAt(0);
      case 'chr':
        return String.fromCharCode(Number(args[0]));
      case 'bin':
        return '0b' + Math.trunc(Number(args[0])).toString(2);
      case 'hex':
        return '0x' + Math.trunc(Number(args[0])).toString(16);
      default:
        return undefined;
    }
  }

  const BUILTIN_NAMES = new Set([
    'print',
    'input',
    'len',
    'range',
    'int',
    'float',
    'str',
    'bool',
    'list',
    'set',
    'abs',
    'round',
    'pow',
    'min',
    'max',
    'sum',
    'sorted',
    'reversed',
    'enumerate',
    'zip',
    'type',
    'ord',
    'chr',
    'bin',
    'hex',
  ]);

  function invokeCallable(fn: PyVal, args: PyVal[], kwargs: Record<string, PyVal>, line: number): PyVal {
    if (!isPyFunc(fn)) {
      throw new PyRuntimeError(line, 'TypeError: бұл нысанды функция ретінде шақыруға болмайды.');
    }
    const localScope: Scope = {};
    fn.params.forEach((p, idx) => {
      if (idx < args.length) {
        localScope[p.name] = args[idx];
      } else if (Object.prototype.hasOwnProperty.call(kwargs, p.name)) {
        localScope[p.name] = kwargs[p.name];
      } else if (p.defaultVal !== undefined) {
        localScope[p.name] = evalExpr(p.defaultVal, [globalScope, fn.closure, localScope], line);
      } else {
        throw new PyRuntimeError(line, `TypeError: ${fn.name}() '${p.name}' аргументі жетіспейді.`);
      }
    });
    const callScopes = [globalScope, fn.closure, localScope];
    try {
      execBlock(fn.body, callScopes);
    } catch (sig) {
      if (sig instanceof ReturnSignal) return sig.value;
      throw sig;
    }
    return null;
  }

  function evalMethodCall(target: PyVal, method: string, args: PyVal[], line: number): PyVal {
    if (Array.isArray(target)) {
      switch (method) {
        case 'append':
          target.push(args[0]);
          return null;
        case 'pop':
          if (!target.length) throw new PyRuntimeError(line, 'IndexError: бос тізімнен pop жасау мүмкін емес.');
          return args[0] !== undefined ? target.splice(Number(args[0]), 1)[0] : target.pop();
        case 'insert':
          target.splice(Number(args[0]), 0, args[1]);
          return null;
        case 'remove': {
          const i = target.indexOf(args[0]);
          if (i < 0) throw new PyRuntimeError(line, 'ValueError: элемент тізімде табылмады.');
          target.splice(i, 1);
          return null;
        }
        case 'sort':
          target.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
          return null;
        case 'reverse':
          target.reverse();
          return null;
        case 'count':
          return target.filter((x) => x === args[0]).length;
        case 'index':
          return target.indexOf(args[0]);
        case 'clear':
          target.length = 0;
          return null;
        case 'copy':
          return [...target];
      }
    }
    if (typeof target === 'string') {
      switch (method) {
        case 'upper':
          return target.toUpperCase();
        case 'lower':
          return target.toLowerCase();
        case 'strip':
          return target.trim();
        case 'split':
          return args[0] !== undefined ? target.split(String(args[0])) : target.trim().split(/\s+/).filter(Boolean);
        case 'join':
          return Array.isArray(args[0]) ? args[0].map((x) => pyRepr(x)).join(target) : '';
        case 'replace':
          return target.split(String(args[0])).join(String(args[1]));
        case 'find':
          return target.indexOf(String(args[0]));
        case 'count':
          return String(args[0]) ? target.split(String(args[0])).length - 1 : 0;
        case 'startswith':
          return target.startsWith(String(args[0]));
        case 'endswith':
          return target.endsWith(String(args[0]));
        case 'isdigit':
          return /^\d+$/.test(target);
      }
    }
    if (target && typeof target === 'object' && !Array.isArray(target)) {
      const obj = target as Record<string, PyVal>;
      switch (method) {
        case 'keys':
          return Object.keys(obj);
        case 'values':
          return Object.values(obj);
        case 'items':
          return Object.entries(obj);
        case 'get':
          return Object.prototype.hasOwnProperty.call(obj, String(args[0])) ? obj[String(args[0])] : (args[1] ?? null);
      }
    }
    throw new PyRuntimeError(line, `AttributeError: '${method}' әдісі табылмады.`);
  }

  function applyBinaryOp(left: PyVal, op: string, right: PyVal, line: number): PyVal {
    switch (op) {
      case '+':
        if (typeof left === 'string' || typeof right === 'string') return String(left) + String(right);
        if (Array.isArray(left) && Array.isArray(right)) return [...left, ...right];
        return Number(left) + Number(right);
      case '-':
        return Number(left) - Number(right);
      case '*':
        if (typeof left === 'string' && typeof right === 'number') return left.repeat(Math.max(0, Math.trunc(right)));
        if (typeof right === 'string' && typeof left === 'number') return right.repeat(Math.max(0, Math.trunc(left)));
        if (Array.isArray(left) && typeof right === 'number') {
          const res: PyVal[] = [];
          for (let i = 0; i < Math.trunc(right); i++) res.push(...left);
          return res;
        }
        return Number(left) * Number(right);
      case '/':
        if (Number(right) === 0) throw new PyRuntimeError(line, 'ZeroDivisionError: нөлге бөлуге болмайды.');
        return Number(left) / Number(right);
      case '//':
        if (Number(right) === 0) throw new PyRuntimeError(line, 'ZeroDivisionError: нөлге бөлуге болмайды.');
        return Math.floor(Number(left) / Number(right));
      case '%':
        if (Number(right) === 0) throw new PyRuntimeError(line, 'ZeroDivisionError: нөлге бөлуге болмайды.');
        return ((Number(left) % Number(right)) + Number(right)) % Number(right);
      case '**':
        return Number(left) ** Number(right);
      default:
        throw new PyRuntimeError(line, `Оператор '${op}' қолдау таппайды.`);
    }
  }

  function evalFString(rawContent: string, scopes: Scope[], line: number): string {
    let out = '';
    for (let i = 0; i < rawContent.length; i++) {
      if (rawContent[i] === '{') {
        if (rawContent[i + 1] === '{') {
          out += '{';
          i++;
          continue;
        }
        const close = rawContent.indexOf('}', i + 1);
        if (close < 0) throw new PyRuntimeError(line, 'SyntaxError: f-string ішінде } жабылмаған.');
        const inner = rawContent.slice(i + 1, close).trim();
        out += pyRepr(evalExpr(inner, scopes, line));
        i = close;
      } else if (rawContent[i] === '}' && rawContent[i + 1] === '}') {
        out += '}';
        i++;
      } else {
        out += rawContent[i];
      }
    }
    return out;
  }

  function evalExpr(rawExpr: string, scopes: Scope[], line: number): PyVal {
    const expr = rawExpr.trim();
    if (!expr) throw new PyRuntimeError(line, 'SyntaxError: бос өрнек.');

    while (isWrappedByOuterParens(expr, '(', ')') && findTopLevel(expr.slice(1, -1), ',') < 0) {
      return evalExpr(expr.slice(1, -1), scopes, line);
    }

    // Ternary: A if cond else B
    const ifIdx = findTopLevelKeyword(expr, 'if');
    if (ifIdx > 0) {
      const rest = expr.slice(ifIdx + 2);
      const elseIdx = findTopLevelKeyword(rest, 'else');
      if (elseIdx > 0) {
        const trueExpr = expr.slice(0, ifIdx).trim();
        const condExpr = rest.slice(0, elseIdx).trim();
        const falseExpr = rest.slice(elseIdx + 4).trim();
        return pyTruth(evalExpr(condExpr, scopes, line))
          ? evalExpr(trueExpr, scopes, line)
          : evalExpr(falseExpr, scopes, line);
      }
    }

    // Tuple expression at top level (e.g. "1, 2, 3")
    if (!expr.startsWith('(') && !expr.startsWith('[') && !expr.startsWith('{') && findTopLevel(expr, ',') >= 0) {
      return splitTopLevel(expr, ',').filter(Boolean).map((p) => evalExpr(p, scopes, line));
    }

    // or
    const orIdx = findTopLevelKeyword(expr, 'or');
    if (orIdx >= 0) {
      const l = evalExpr(expr.slice(0, orIdx), scopes, line);
      return pyTruth(l) ? l : evalExpr(expr.slice(orIdx + 2), scopes, line);
    }

    // and
    const andIdx = findTopLevelKeyword(expr, 'and');
    if (andIdx >= 0) {
      const l = evalExpr(expr.slice(0, andIdx), scopes, line);
      return !pyTruth(l) ? l : evalExpr(expr.slice(andIdx + 3), scopes, line);
    }

    // not
    if (expr.startsWith('not ') || expr === 'not') {
      return !pyTruth(evalExpr(expr.slice(3), scopes, line));
    }

    // Comparisons
    const cmpOps = ['not in', 'is not', '==', '!=', '<=', '>=', '<', '>', 'in', 'is'];
    const cmpMatch = findTopLevelComparison(expr, cmpOps);
    if (cmpMatch) {
      const l = evalExpr(expr.slice(0, cmpMatch.idx), scopes, line);
      const r = evalExpr(expr.slice(cmpMatch.idx + cmpMatch.op.length), scopes, line);
      switch (cmpMatch.op) {
        case '==':
          return JSON.stringify(l) === JSON.stringify(r);
        case '!=':
          return JSON.stringify(l) !== JSON.stringify(r);
        case '<':
          return (l as number) < (r as number);
        case '<=':
          return (l as number) <= (r as number);
        case '>':
          return (l as number) > (r as number);
        case '>=':
          return (l as number) >= (r as number);
        case 'in':
          if (typeof r === 'string') return r.includes(String(l));
          if (Array.isArray(r)) return r.some((x) => JSON.stringify(x) === JSON.stringify(l));
          if (r instanceof Set) return r.has(l);
          if (r && typeof r === 'object') return Object.prototype.hasOwnProperty.call(r, String(l));
          return false;
        case 'not in':
          return !evalExpr(`(${expr.slice(0, cmpMatch.idx)}) in (${expr.slice(cmpMatch.idx + cmpMatch.op.length)})`, scopes, line);
        case 'is':
          return l === r;
        case 'is not':
          return l !== r;
      }
    }

    // + and - (binary, ignoring unary leading +/- or scientific notation)
    const addSub = findLastAddSub(expr);
    if (addSub) {
      const l = evalExpr(expr.slice(0, addSub.idx), scopes, line);
      const r = evalExpr(expr.slice(addSub.idx + 1), scopes, line);
      return applyBinaryOp(l, addSub.op, r, line);
    }

    // *, /, //, %
    const mulDiv = findLastMulDiv(expr);
    if (mulDiv) {
      const l = evalExpr(expr.slice(0, mulDiv.idx), scopes, line);
      const r = evalExpr(expr.slice(mulDiv.idx + mulDiv.op.length), scopes, line);
      return applyBinaryOp(l, mulDiv.op, r, line);
    }

    // Unary + / -
    if (expr.startsWith('-') && !/^-\d+(\.\d+)?$/.test(expr)) {
      return -Number(evalExpr(expr.slice(1), scopes, line));
    }
    if (expr.startsWith('+')) {
      return +Number(evalExpr(expr.slice(1), scopes, line));
    }

    // Power **
    const powIdx = findTopLevel(expr, '**');
    if (powIdx > 0) {
      const l = evalExpr(expr.slice(0, powIdx), scopes, line);
      const r = evalExpr(expr.slice(powIdx + 2), scopes, line);
      return applyBinaryOp(l, '**', r, line);
    }

    // Literals
    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (expr === 'None') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);

    // f-strings
    if (
      (expr.startsWith('f"') && expr.endsWith('"')) ||
      (expr.startsWith("f'") && expr.endsWith("'"))
    ) {
      return evalFString(expr.slice(2, -1), scopes, line);
    }

    // String literals
    if (
      (expr.startsWith('"') && expr.endsWith('"') && isWrappedString(expr, '"')) ||
      (expr.startsWith("'") && expr.endsWith("'") && isWrappedString(expr, "'"))
    ) {
      return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    }

    // Tuple inside parens (a, b)
    if (isWrappedByOuterParens(expr, '(', ')')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').filter(Boolean).map((p) => evalExpr(p, scopes, line));
    }

    // List literal or list comprehension
    if (isWrappedByOuterParens(expr, '[', ']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const forPos = findTopLevelKeyword(inner, 'for');
      if (forPos > 0) {
        const itemExpr = inner.slice(0, forPos).trim();
        const rest = inner.slice(forPos + 3).trim();
        const inPos = findTopLevelKeyword(rest, 'in');
        if (inPos > 0) {
          const varName = rest.slice(0, inPos).trim();
          const afterIn = rest.slice(inPos + 2).trim();
          const condPos = findTopLevelKeyword(afterIn, 'if');
          const iterSrc = condPos > 0 ? afterIn.slice(0, condPos).trim() : afterIn;
          const condSrc = condPos > 0 ? afterIn.slice(condPos + 2).trim() : null;
          const iterVal = evalExpr(iterSrc, scopes, line);
          const items = Array.isArray(iterVal) ? iterVal : typeof iterVal === 'string' ? iterVal.split('') : [];
          const res: PyVal[] = [];
          for (const it of items) {
            const compScope: Scope = { [varName]: it };
            const subScopes = [...scopes, compScope];
            if (!condSrc || pyTruth(evalExpr(condSrc, subScopes, line))) {
              res.push(evalExpr(itemExpr, subScopes, line));
            }
          }
          return res;
        }
      }
      return splitTopLevel(inner, ',').filter(Boolean).map((p) => evalExpr(p, scopes, line));
    }

    // Dict literal
    if (isWrappedByOuterParens(expr, '{', '}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return {};
      const parts = splitTopLevel(inner, ',').filter(Boolean);
      const dict: Record<string, PyVal> = {};
      for (const part of parts) {
        const colon = findTopLevel(part, ':');
        if (colon > 0) {
          const k = pyRepr(evalExpr(part.slice(0, colon), scopes, line));
          dict[k] = evalExpr(part.slice(colon + 1), scopes, line);
        }
      }
      return dict;
    }

    // Postfix chains: calls (), method calls .fn(), indexing []
    const postfix = evalPostfix(expr, scopes, line);
    if (postfix.handled) return postfix.value;

    // Simple identifier
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(expr)) {
      return lookup(scopes, expr, line);
    }

    throw new PyRuntimeError(line, `SyntaxError: түсініксіз өрнек '${expr}'.`);
  }

  function evalPostfix(
    expr: string,
    scopes: Scope[],
    line: number
  ): { handled: boolean; value: PyVal } {
    // Find the last top-level postfix operator: (...), [...], or .attr
    let depth = 0;
    let quote: string | null = null;
    let escaped = false;
    let lastOpenParen = -1;
    let lastOpenBracket = -1;
    let lastDot = -1;

    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        escaped = true;
        continue;
      }
      if (quote) {
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === "'" || ch === '"') {
        quote = ch;
        continue;
      }
      if (depth === 0) {
        if (ch === '(') lastOpenParen = i;
        else if (ch === '[') lastOpenBracket = i;
        else if (ch === '.') lastDot = i;
      }
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
    }

    // Function or method call ending with ')'
    if (expr.endsWith(')') && lastOpenParen > 0) {
      const calleeStr = expr.slice(0, lastOpenParen).trim();
      const argsStr = expr.slice(lastOpenParen + 1, -1).trim();
      const rawArgs = argsStr ? splitTopLevel(argsStr, ',').filter(Boolean) : [];
      const args: PyVal[] = [];
      const kwargs: Record<string, PyVal> = {};
      for (const a of rawArgs) {
        const eq = findTopLevelAssignment(a);
        if (eq > 0 && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(a.slice(0, eq).trim())) {
          kwargs[a.slice(0, eq).trim()] = evalExpr(a.slice(eq + 1), scopes, line);
        } else {
          args.push(evalExpr(a, scopes, line));
        }
      }

      // Check if method call
      const methodDot = findTopLevel(calleeStr, '.', true);
      if (methodDot > 0) {
        const target = evalExpr(calleeStr.slice(0, methodDot), scopes, line);
        const methodName = calleeStr.slice(methodDot + 1).trim();
        return { handled: true, value: evalMethodCall(target, methodName, args, line) };
      }

      if (BUILTIN_NAMES.has(calleeStr)) {
        return { handled: true, value: callBuiltin(calleeStr, args, kwargs, line) };
      }
      const fn = evalExpr(calleeStr, scopes, line);
      return { handled: true, value: invokeCallable(fn, args, kwargs, line) };
    }

    // Indexing / slicing ending with ']'
    if (expr.endsWith(']') && lastOpenBracket > 0) {
      const target = evalExpr(expr.slice(0, lastOpenBracket), scopes, line);
      const indexInner = expr.slice(lastOpenBracket + 1, -1).trim();
      if (findTopLevel(indexInner, ':') >= 0) {
        const sliceParts = splitTopLevel(indexInner, ':');
        const arr = typeof target === 'string' ? target.split('') : Array.isArray(target) ? target : [];
        const len = arr.length;
        const step = sliceParts[2] ? Number(evalExpr(sliceParts[2], scopes, line)) : 1;
        let s = sliceParts[0] ? Number(evalExpr(sliceParts[0], scopes, line)) : step > 0 ? 0 : len - 1;
        let e = sliceParts[1] ? Number(evalExpr(sliceParts[1], scopes, line)) : step > 0 ? len : -len - 1;
        if (s < 0) s = len + s;
        if (e < 0 && sliceParts[1]) e = len + e;
        const sliced: PyVal[] = [];
        if (step > 0) {
          for (let i = Math.max(0, s); i < Math.min(len, e); i += step) sliced.push(arr[i]);
        } else {
          for (let i = Math.min(len - 1, s); i > Math.max(-1, e); i += step) sliced.push(arr[i]);
        }
        return { handled: true, value: typeof target === 'string' ? sliced.join('') : sliced };
      }
      const key = evalExpr(indexInner, scopes, line);
      if (Array.isArray(target) || typeof target === 'string') {
        const idx = Number(key);
        const norm = idx < 0 ? target.length + idx : idx;
        if (norm < 0 || norm >= target.length) {
          throw new PyRuntimeError(line, 'IndexError: индекс ауқымнан тыс.');
        }
        return { handled: true, value: target[norm] };
      }
      if (target && typeof target === 'object') {
        return { handled: true, value: (target as Record<string, PyVal>)[String(key)] };
      }
    }

    if (lastDot > 0) {
      const base = evalExpr(expr.slice(0, lastDot), scopes, line);
      const prop = expr.slice(lastDot + 1).trim();
      if (base && typeof base === 'object' && !Array.isArray(base)) {
        return { handled: true, value: (base as Record<string, PyVal>)[prop] };
      }
    }

    return { handled: false, value: undefined };
  }

  function assignTarget(target: string, val: PyVal, scopes: Scope[], line: number) {
    if (target.includes(',') && !target.includes('[')) {
      const names = target.split(',').map((s) => s.trim()).filter(Boolean);
      const arr = Array.isArray(val) ? val : [];
      names.forEach((n, idx) => setVar(scopes, n, arr[idx]));
      return;
    }
    if (target.endsWith(']') && target.includes('[')) {
      const open = target.lastIndexOf('[');
      const container = evalExpr(target.slice(0, open), scopes, line);
      const key = evalExpr(target.slice(open + 1, -1), scopes, line);
      if (Array.isArray(container)) {
        const idx = Number(key);
        container[idx < 0 ? container.length + idx : idx] = val;
        return;
      }
      if (container && typeof container === 'object') {
        (container as Record<string, PyVal>)[String(key)] = val;
        return;
      }
    }
    setVar(scopes, target, val);
  }

  function execBlock(block: BlockNode, scopes: Scope[]) {
    for (const stmt of block) {
      tick(stmt.line);
      switch (stmt.kind) {
        case 'pass':
          break;
        case 'break':
          throw new BreakSignal();
        case 'continue':
          throw new ContinueSignal();
        case 'return':
          throw new ReturnSignal(evalExpr(stmt.expr || 'None', scopes, stmt.line));
        case 'expr':
          evalExpr(stmt.text || '', scopes, stmt.line);
          break;
        case 'assign': {
          const val = evalExpr(stmt.expr || '', scopes, stmt.line);
          assignTarget(stmt.target || '', val, scopes, stmt.line);
          break;
        }
        case 'augAssign': {
          const curVal = evalExpr(stmt.target || '', scopes, stmt.line);
          const rhs = evalExpr(stmt.expr || '', scopes, stmt.line);
          const baseOp = (stmt.op || '+=').slice(0, -1);
          const nextVal = applyBinaryOp(curVal, baseOp, rhs, stmt.line);
          assignTarget(stmt.target || '', nextVal, scopes, stmt.line);
          break;
        }
        case 'def': {
          const fn: PyFunc = {
            __pyFunc: true,
            name: stmt.funcName || 'fn',
            params: stmt.params || [],
            body: stmt.body || [],
            closure: scopes[scopes.length - 1],
          };
          setVar(scopes, fn.name, fn);
          break;
        }
        case 'if': {
          for (const br of stmt.branches || []) {
            if (br.cond === null || pyTruth(evalExpr(br.cond, scopes, stmt.line))) {
              execBlock(br.body, scopes);
              break;
            }
          }
          break;
        }
        case 'while': {
          while (pyTruth(evalExpr(stmt.expr || 'False', scopes, stmt.line))) {
            tick(stmt.line);
            try {
              execBlock(stmt.body || [], scopes);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case 'for': {
          const iterable = evalExpr(stmt.iterExpr || '[]', scopes, stmt.line);
          const items = Array.isArray(iterable)
            ? iterable
            : typeof iterable === 'string'
              ? iterable.split('')
              : iterable instanceof Set
                ? Array.from(iterable)
                : [];
          const vars = stmt.varNames || ['_'];
          for (const item of items) {
            tick(stmt.line);
            if (vars.length === 1) {
              setVar(scopes, vars[0], item);
            } else if (Array.isArray(item)) {
              vars.forEach((v, i) => setVar(scopes, v, item[i]));
            }
            try {
              execBlock(stmt.body || [], scopes);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
      }
    }
  }

  try {
    const raw = tokenizeLines(code);
    if (raw.length === 0) {
      return { stdout: [], error: null, elapsedMs: Math.round(performance.now() - start), steps: 0 };
    }
    const [ast] = parseBlock(raw, 0, raw[0].indent);
    execBlock(ast, [globalScope]);
    return {
      stdout,
      error: null,
      elapsedMs: Math.max(1, Math.round(performance.now() - start)),
      steps,
    };
  } catch (err) {
    if (err instanceof PyRuntimeError) {
      return {
        stdout,
        error: `${err.line}-жол: ${err.message}`,
        elapsedMs: Math.max(1, Math.round(performance.now() - start)),
        steps,
      };
    }
    return {
      stdout,
      error: err instanceof Error ? err.message : String(err),
      elapsedMs: Math.max(1, Math.round(performance.now() - start)),
      steps,
    };
  }
}

function isWrappedString(expr: string, q: string): boolean {
  let escaped = false;
  for (let i = 1; i < expr.length - 1; i++) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (expr[i] === '\\') {
      escaped = true;
      continue;
    }
    if (expr[i] === q) return false;
  }
  return true;
}

function findTopLevelComparison(src: string, ops: string[]): { idx: number; op: string } | null {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0) {
      for (const op of ops) {
        if (src.slice(i, i + op.length) === op) {
          const isWordOp = /^[a-z ]+$/.test(op);
          if (isWordOp) {
            const prev = i > 0 ? src[i - 1] : ' ';
            const next = i + op.length < src.length ? src[i + op.length] : ' ';
            if (/[a-zA-Z0-9_]/.test(prev) || /[a-zA-Z0-9_]/.test(next)) continue;
          }
          return { idx: i, op };
        }
      }
    }
  }
  return null;
}

function findLastAddSub(src: string): { idx: number; op: string } | null {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let found: { idx: number; op: string } | null = null;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0 && (ch === '+' || ch === '-') && i > 0) {
      const prevTrim = src.slice(0, i).trimEnd();
      const prevChar = prevTrim[prevTrim.length - 1];
      if (prevChar && !['+', '-', '*', '/', '%', '(', '[', '{', ',', '=', '<', '>', '!'].includes(prevChar)) {
        found = { idx: i, op: ch };
      }
    }
  }
  return found;
}

function findLastMulDiv(src: string): { idx: number; op: string } | null {
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  let found: { idx: number; op: string } | null = null;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    else if (depth === 0) {
      if (src.slice(i, i + 2) === '//') {
        found = { idx: i, op: '//' };
        i++;
      } else if (src.slice(i, i + 2) === '**') {
        i++;
      } else if (ch === '*' || ch === '/' || ch === '%') {
        found = { idx: i, op: ch };
      }
    }
  }
  return found;
}
