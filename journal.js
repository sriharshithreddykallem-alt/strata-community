function monthly(rows, month) {
  const trades = rows.filter(r => r.date.slice(0,7) === month)
    .sort((a,b) => b.date.localeCompare(a.date))
  let net = 0, wins = 0
  const days = {}
  for (const row of trades) {
    net += row.cents
    wins += Number(row.cents > 0)
    days[row.date] = (days[row.date] || 0) + row.cents
  }
  return {trades, net, days, rate: trades.length ? wins * 100 / trades.length : null}
}
function budget(balance, percent) {
  if (![balance,percent].every(Number.isFinite) || balance < 0 || percent < 0 || percent > 100) return null
  return Math.round(balance * percent)
}
function start() {
  const $ = id => document.getElementById(id)
  const form = $('trade'), period = $('period'), date = form.elements.date
  const key = 'strata.community.v1'
  const money = cents => (cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
  const tone = n => n > 0 ? 'up' : n < 0 ? 'down' : ''
  const pad = n => String(n).padStart(2,'0')
  const now = new Date()
  date.defaultValue = [now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')
  period.value = date.value.slice(0,7)
  let rows, editing = null
  try {
    rows = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(rows) || !rows.every(r => typeof r.date === 'string' && Number.isSafeInteger(r.cents))) throw Error()
  } catch {
    $('notice').textContent = 'Cannot read browser storage. Saving disabled. Check site permissions or restore browser data.'
    $('save').disabled = true
    return
  }
  function add(parent, tag, text, cls='') {
    const el = document.createElement(tag)
    el.textContent = text
    el.className = cls
    parent.append(el)
    return el
  }
  function commit(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      rows = next
      $('notice').textContent = ''
      form.reset()
      render()
    } catch { $('notice').textContent = 'Could not save. Check browser storage space and permissions.' }
  }
  form.onreset = () => {
    editing = null
    $('cancel').hidden = true
    $('save').textContent = 'Save trade'
  }
  form.onsubmit = e => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(form))
    const row = {id:editing ?? crypto.randomUUID(), date:fields.date, symbol:fields.symbol.trim().toUpperCase(),
      side:fields.side, cents:Math.round(Number(fields.pnl)*100), notes:fields.notes.trim()}
    period.value = row.date.slice(0,7)
    commit(editing ? rows.map(r => r.id === editing ? row : r) : [row,...rows])
  }
  function render() {
    if (!/^\d{4}-\d\d$/.test(period.value)) return
    const {trades,net,days,rate} = monthly(rows,period.value)
    const stats = $('stats'), cal = $('calendar'), list = $('entries')
    stats.replaceChildren()
    cal.replaceChildren()
    list.replaceChildren()
    for (const [label,value,cls] of [['Net P&L',money(net),tone(net)],['Win rate',rate === null ? '—' : rate.toFixed(1)+'%'],['Trades',trades.length]]) {
      const card = add(stats,'article','')
      add(card,'small',label)
      add(card,'b',value,cls)
    }
    for (const name of 'Mon Tue Wed Thu Fri Sat Sun'.split(' ')) add(cal,'small',name)
    const first = new Date(period.value+'-01T00:00:00Z')
    for(let i=0;i<(first.getUTCDay()+6)%7;i++) add(cal,'div','')
    first.setUTCMonth(first.getUTCMonth()+1,0)
    for(let i=1;i<=first.getUTCDate();i++){
      const day = period.value+'-'+pad(i)
      const cell = add(cal,'button',i,tone(days[day]))
      if(day in days) add(cell,'span',money(days[day]))
      cell.onclick = () => {date.value = day; form.elements.symbol.focus()}
    }
    if(!trades.length) add(list,'small','No closed trades this month. Add your first trade to see the results.')
    for(const t of trades) {
      const line = add(list,'div','','row')
      add(line,'span',t.date+' · '+t.symbol+' / '+t.side)
      add(line,'b',money(t.cents),tone(t.cents))
      add(line,'button','Edit').onclick = () => {
        editing = t.id
        for(const k of ['date','symbol','side','notes']) form.elements[k].value = t[k]
        form.elements.pnl.value = t.cents/100
        $('save').textContent = 'Update trade'
        $('cancel').hidden = false
        date.focus()
      }
      add(line,'button','Delete').onclick = () => {
        if(confirm('Delete this '+t.symbol+' trade?')) commit(rows.filter(r => r.id !== t.id))
      }
      if(t.notes) add(line,'small',t.notes)
    }
  }
  $('backup').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
    a.download = 'strata-trades.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function calculate(){
    const result = budget($('balance').valueAsNumber,$('rate').valueAsNumber)
    $('risk').textContent = result === null ? 'Check inputs' : money(result)+' at risk'
  }
  $('balance').oninput = $('rate').oninput = calculate
  period.onchange = render
  calculate()
  render()
}
if(typeof module !== 'undefined') module.exports = {monthly,budget}
else start()
