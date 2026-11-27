import {render,screen,waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {MemoryRouter} from 'react-router-dom'
import {vi} from 'vitest'
import {StoreProvider,todayStr} from '../context/Store'
import App from '../App'
const KEY='focusflow:v1'
const mount=(r)=>render(<MemoryRouter initialEntries={[r]}><StoreProvider><App/></StoreProvider></MemoryRouter>)
const base={tasks:[{id:'t1',title:'A',description:'',subjectId:'',due:'2026-01-02',priority:'low',status:'pending',createdAt:1}],subjects:[{id:'s1',name:'Math',color:'#111111',goal:4,description:'d'}],focus:[{id:'f1',minutes:25,at:1700000000000,taskId:''}],sessions:[{id:'x1',subjectId:'s1',date:'2026-01-02',start:'09:00',end:'10:00',notes:''}],settings:{theme:'light',focus:25,short:5,long:15,notify:true}}
const seed=o=>localStorage.setItem(KEY,JSON.stringify({...base,...o}))
const db=()=>JSON.parse(localStorage.getItem(KEY))
const read=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsText(b)})
describe('Export',()=>{
it('downloads a valid dated JSON backup from an attached anchor, then revokes the URL',async()=>{
seed();let blob,name,attached;URL.createObjectURL=vi.fn(b=>(blob=b,'blob:x'));URL.revokeObjectURL=vi.fn();vi.useFakeTimers({toFake:['setTimeout'],shouldAdvanceTime:true})
vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(function(){name=this.download;attached=document.body.contains(this)})
mount('/app/settings');await userEvent.setup({advanceTimers:vi.advanceTimersByTime}).click(await screen.findByText('Export JSON'))
expect(name).toBe(`focusflow-${todayStr()}.json`);expect(attached).toBe(true);expect(blob.type).toBe('application/json')
const out=JSON.parse(await read(blob));expect(out).toEqual(db());expect(out.tasks[0].title).toBe('A');expect(screen.getByText('Backup downloaded')).toBeTruthy()
vi.advanceTimersByTime(1500);expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x')})
it('exported text imports back unchanged',async()=>{seed();let blob;URL.createObjectURL=vi.fn(b=>(blob=b,'blob:x'));URL.revokeObjectURL=vi.fn();vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
const u=userEvent.setup();mount('/app/settings');await u.click(await screen.findByText('Export JSON'));const text=await read(blob)
localStorage.clear();vi.spyOn(window,'confirm').mockReturnValue(true)
const {unmount}=render(<></>);unmount()
await u.upload(document.querySelector('input[type=file]'),new File([text],'b.json',{type:'application/json'}))
await waitFor(()=>expect(db().tasks).toHaveLength(1));expect(db()).toMatchObject({tasks:base.tasks,subjects:base.subjects,sessions:base.sessions,focus:base.focus})})})
describe('Import validation',()=>{
const bad={'session missing times':{sessions:[{id:'z'}]},'task bad priority':{tasks:[{...base.tasks[0],priority:'urgent'}]},'focus minutes text':{focus:[{id:'q',minutes:'x',at:1}]},'subject without name':{subjects:[{id:'s'}]},'null item':{tasks:[null]}}
it.each(Object.keys(bad))('rejects %s and keeps existing data',async k=>{seed();const u=userEvent.setup();mount('/app/settings');await screen.findByText('Your data');vi.spyOn(window,'confirm').mockReturnValue(true)
await u.upload(document.querySelector('input[type=file]'),new File([JSON.stringify({...base,...bad[k]})],'x.json',{type:'application/json'}))
expect(await screen.findByText(/Import failed/)).toBeTruthy();expect(db().tasks).toEqual(base.tasks);expect(db().sessions).toEqual(base.sessions)})
it('rejects JSON null and non-objects',async()=>{seed();const u=userEvent.setup();mount('/app/settings');await screen.findByText('Your data');vi.spyOn(window,'confirm').mockReturnValue(true)
await u.upload(document.querySelector('input[type=file]'),new File(['null'],'n.json',{type:'application/json'}));expect(await screen.findByText(/Import failed/)).toBeTruthy()})
it('drops malformed stored items instead of crashing the planner',async()=>{seed({sessions:[{id:'z',date:todayStr()},...base.sessions]});mount('/app/planner');expect(await screen.findByRole('heading',{name:'Study Planner'})).toBeTruthy();expect(db().sessions).toEqual(base.sessions)})})
