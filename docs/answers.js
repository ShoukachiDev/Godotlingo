// Compare the small, explicitly authored GDScript exercises without running
// learner input. Preserve token boundaries, string contents and block structure.
function tokens(line, floatDivisor) {
  const values = []
  const pattern = /\s+|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-zA-Z_]\w*|\d+(?:\.\d+)?|\.\d+|:=|>=|<=|==|!=|[-+*/]=|&&|\|\||./gu
  for (const [part] of line.matchAll(pattern)) {
    if (part.startsWith('#')) break
    if (/^\s/.test(part)) continue
    if (/^\d|^\.\d/.test(part)) {
      // An integer divisor can truncate a duration in milliseconds.
      const keepFloat=floatDivisor && values.at(-1)==='/' && part.includes('.') && Number.isInteger(Number(part))
      values.push(String(Number(part))+(keepFloat?'.0':''))
    }
    else if (part[0]==="'" && part.length>1) values.push('"'+part.slice(1,-1)+'"')
    else values.push(part)
  }
  if (values.at(-1)===';') values.pop()
  const op = values.findIndex(v=>['+=','-=','*=','/='].includes(v))
  if (op>0) {
    const lhs=values.slice(0,op)
    const rhs=values.slice(op+1)
    // Keep a subtraction of a difference grouped when expanding -=.
    const wrap=values[op]==='-=' && rhs.slice(1).some(v=>v==='+'||v==='-')
    return [...lhs,'=',...lhs,values[op][0],...(wrap?['(',...rhs,')']:rhs)]
  }
  return values
}

function logicalLines(input,floatDivisor) {
  const lines = input.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'").replace(/\r\n?/g,'\n').split('\n')
  return lines.map(line=>({indent:line.match(/^\s*/)[0], parts:tokens(line,floatDivisor)}))
    .filter(line=>line.parts.length)
}

function mismatch(parts,target,i) {
  const pos=target.findIndex((v,j)=>v!==parts[j])
  const expected=target[pos], entered=parts[pos]
  let reason='Vergleiche deine Schreibweise mit dem Beispiel.'
  if (entered && expected?.toLowerCase()===entered.toLowerCase()) {
    reason='Achte auf Groß- und Kleinschreibung.'
  } else if (expected?.startsWith('"')) {
    reason='Prüfe den Text und die Anführungszeichen.'
  } else if (/^\d/.test(expected) && /^\d/.test(entered)) {
    reason='Prüfe den Zahlenwert.'
  } else if (['=', '==', '<', '>', '<=', '>=', '+', '-', '*', '/'].includes(expected)) {
    reason='Prüfe den Operator.'
  } else if (['(',')','[',']'].includes(expected)) {
    reason='Überprüfe die Klammern.'
  } else if (pos===-1) {
    reason='Hinter der Anweisung steht noch etwas.'
  }
  return `Zeile ${i+1} · ${reason}`
}

function compare(source, expected) {
  const floatDivisor=/\/\s*\d+\.0\b/.test(expected)
  const actual = logicalLines(source,floatDivisor)
  const target = logicalLines(expected,floatDivisor)
  if (actual.length!==target.length) return 'Schreibe genau '+(target.length===1?'eine Codezeile.':target.length+' Codezeilen.')
  const base = actual[0].indent
  let indentUnit
  for (const [i,row] of actual.entries()) {
    const ref=target[i]
    const depth=ref.indent.length/4
    if (depth===1) indentUnit ??= row.indent.slice(base.length)
    if ((depth && !indentUnit) || row.indent!==base+(indentUnit||'').repeat(depth))
      return `Prüfe die Einrückung in Zeile ${i+1}. Ein Block wird gleichmäßig eingerückt.`
    if (ref.parts.at(-1)===':' && row.parts.at(-1)!==':') return 'Am Ende des Blockkopfs fehlt der Doppelpunkt.'
    if (ref.parts.length!==row.parts.length || ref.parts.some((v,j)=>v!==row.parts[j]))
      return mismatch(row.parts,ref.parts,i)
  }
  return ''
}

export function checkWriting(source,task) {
  const feedback = [task.code,...task.alternatives].map(expected=>compare(source,expected))
  return feedback.includes('') ? '' : feedback[0]
}

export function correctedCode(task) {
  const lines = task.code.split('\n')
  lines[task.line-1] = task.fix
  return lines.join('\n')
}

export function checkChallenge(run) {
  const {task,lines,selected,draft}=run
  switch(task.type) {
    case 'bug': return selected===task.line?'':'Diese Zeile ist korrekt.'
    case 'write': return checkWriting(draft,task)
    case 'order': {
      const expected=task.code.split('\n')
      const first=lines.findIndex((line,i)=>line!==expected[i])
      return first===-1?'':`Schau noch einmal auf Zeile ${first+1}.`
    }
  }
}
