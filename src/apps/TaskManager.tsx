import { useCallback, useEffect, useState } from 'react';
import { AppMenu } from '../components/AppMenu';
import type { WindowInstance } from '../types/os';
import './TaskManager.css';

interface TaskManagerProps {
  windows: WindowInstance[];
  onFocus: (id: string) => void;
  onCloseWin: (id: string) => void;
  onNew: () => void;
  onExit: () => void;
  onMinimize: () => void;
}

const tabs = ['Applications', 'Processes', 'Performance'];
const executables: Record<string,string> = {
  paint:'mspaint', 'task-manager':'taskmgr', 'media-player':'wmplayer',
  messenger:'msnmsgr', 'messenger-chat':'msnmsgr', 'internet-explorer':'iexplore',
  calculator:'calc', minesweeper:'winmine', computer:'explorer', 'image-viewer':'shimgvw',
};
const capacity = 1024;
const cost = (w: WindowInstance) => w.minimized ? 8 : ['paint','media-player','internet-explorer'].includes(w.appId) ? 60 : 24;

function Chart({label, values, max, unit}: {label:string; values:number[]; max:number; unit:string}) {
  const current = values[values.length-1];
  const level = Math.round(100*current/max);
  return <div className="tm-charts">
    <fieldset><legend>{label}</legend>
      <div className="tm-meter">
        <div><i style={{height:level+'%'}} /></div>
        <span>{current}{unit}</span>
      </div>
    </fieldset>
    <fieldset><legend>{label} History</legend>
      <svg role="img" aria-label={label + ' history'} viewBox="0 0 300 100" preserveAspectRatio="none">
        <polyline fill="none" stroke="#00ff00" strokeWidth="1.4" vectorEffect="non-scaling-stroke"
          points={values.map((v,i)=> (i*300/(values.length-1)) + ',' + (99 - 98*v/max)).join(' ')} />
      </svg>
    </fieldset>
  </div>;
}

export function TaskManager({windows,onFocus,onCloseWin,onNew,onExit,onMinimize}: TaskManagerProps) {
  const [tab,setTab] = useState(0);
  const [selected,setSelected] = useState('');
  const [sort,setSort] = useState({column:'',desc:false});
  const [speed,setSpeed] = useState(1000);
  const [hide,setHide] = useState(true);
  const [help,setHelp] = useState(false);
  const count = windows.length;
  const memory = Math.min(capacity, 128 + windows.reduce((sum,w)=>sum+cost(w),0));
  const [history,setHistory] = useState(()=>Array.from({length:60},()=>({cpu:0,memory})));
  const refresh = useCallback(() => {
    const cpu = Math.min(100, Math.round(2 + count * 3 + Math.random()*14));
    setHistory(prev=>[...prev.slice(1),{cpu,memory}]);
  },[count,memory]);
  useEffect(()=>{
    if (!speed) return;
    const timer = window.setInterval(refresh,speed);
    return ()=>clearInterval(timer);
  },[speed,refresh]);
  const cpu = history[history.length-1].cpu;
  const target = windows.find(w=>w.id===selected);
  const switchTo = (w:WindowInstance) => {
    if (hide && w.appId!=='task-manager') onMinimize();
    onFocus(w.id);
  };
  const columns = tab===0 ? ['Task','Status'] : ['Image Name','PID','Mem Usage'];
  const rows = windows.map(w=>{
    const pid = Number(w.id.split('-').pop());
    const name = (executables[w.appId] ?? w.appId)+'.exe';
    const fields: Record<string,string|number> = {
      Task:w.title, Status:w.minimized ? 'Minimized' : 'Running',
      'Image Name':name, PID:pid, 'Mem Usage':cost(w)*1024,
    };
    return {w,fields};
  });
  if (columns.includes(sort.column)) rows.sort((a,b)=>{
    const x = a.fields[sort.column], y = b.fields[sort.column];
    return (sort.desc ? -1 : 1) * (typeof x==='number' ? x-Number(y) : x.localeCompare(String(y)));
  });
  return <div className="tm">
    <AppMenu menus={{
      File:[{label:'New Task (Run...)',run:onNew},{label:'Exit Task Manager',run:onExit}],
      Options:[{label:'Minimize On Use',checked:hide,run:()=>setHide(!hide)}],
      View:[{label:'Refresh Now',run:refresh},...[['High',500],['Normal',1000],['Low',4000],['Paused',0]].map(([name,ms])=>({
        label:'Update Speed · '+name, checked:speed===ms, run:()=>setSpeed(Number(ms)),
      }))],
      Windows:[{label:'Switch To',run:target ? ()=>switchTo(target) : undefined},{label:'End Task',run:target ? ()=>onCloseWin(selected) : undefined}],
      Help:[{label:'About Task Manager',run:()=>setHelp(true)}],
    }}/>
    <div className="tm-body">
      <div role="tablist" aria-label="Task Manager">
        {tabs.map((name,i)=><button key={name} role="tab" aria-selected={i===tab} onClick={()=>setTab(i)}>{name}</button>)}
      </div>
      <section role="tabpanel" aria-label={tabs[tab]}>
        {tab===2 ? <div className="tm-performance">
          <Chart label="CPU Usage" values={history.map(s=>s.cpu)} max={100} unit="%" />
          <Chart label="PF Usage" values={[...history.slice(0,-1).map(s=>s.memory), memory]} max={capacity} unit=" MB" />
          <div className="tm-details">
            <fieldset><legend>Totals</legend>
              <div>Processes<span>{count}</span></div>
              <div>Running<span>{windows.filter(w=>!w.minimized).length}</span></div>
              <div>Minimized<span>{windows.filter(w=>w.minimized).length}</span></div>
            </fieldset>
            <fieldset><legend>Physical Memory (K)</legend>
              <div>Total<span>{(capacity*1024).toLocaleString()}</span></div>
              <div>Available<span>{((capacity-memory)*1024).toLocaleString()}</span></div>
              <div>In Use<span>{(memory*1024).toLocaleString()}</span></div>
            </fieldset>
          </div>
          <small>Simulated usage for this XP desktop</small>
        </div> : <>
          <div className="tm-table">
            <table><thead><tr>{columns.map(col=><th key={col} aria-sort={sort.column!==col?'none':sort.desc?'descending':'ascending'}>
              <button onClick={()=>setSort({column:col,desc:sort.column===col && !sort.desc})}>{col}{col===sort.column && (sort.desc?' ▾':' ▴')}</button>
            </th>)}</tr></thead>
            <tbody>{rows.map(({w,fields})=><tr key={w.id} tabIndex={0} aria-selected={selected===w.id}
              onClick={()=>setSelected(w.id)} onDoubleClick={()=>switchTo(w)}
              onKeyDown={e=>{if(e.key==='Enter') switchTo(w); if(e.key===' ')setSelected(w.id);}}>
              {columns.map((col,i)=><td key={col}>{i===0 ? <div><img src={w.icon} alt=""/><span>{fields[col]}</span></div> :
                col==='Mem Usage' ? fields[col].toLocaleString()+' K' : fields[col]}</td>)}
            </tr>)}</tbody></table>
          </div>
          <div className="tm-buttons">
            {tab===1 && <small>Simulated processes</small>}
            <button className="xp-btn" disabled={!target} onClick={()=>onCloseWin(selected)}>{tab===0?'End Task':'End Process'}</button>
            {tab===0 && <><button className="xp-btn" disabled={!target} onClick={()=>target && switchTo(target)}>Switch To</button>
            <button className="xp-btn" onClick={onNew}>New Task...</button></>}
          </div>
        </>}
      </section>
      {help && <div className="tm-about" role="dialog" aria-label="About Task Manager">
        <strong>Windows Task Manager</strong>
        <p>Select a portfolio window to switch to it or end it. CPU, memory and process details are simulated inside this desktop.</p>
        <button className="xp-btn" onClick={()=>setHelp(false)}>OK</button>
      </div>}
    </div>
    <div className="xp-statusbar" title="Simulated XP desktop usage">
      <span>Processes: {count}</span><span>CPU Usage: {cpu}%</span><span>Commit Charge: {memory}M / {capacity}M</span>
    </div>
  </div>;
}
