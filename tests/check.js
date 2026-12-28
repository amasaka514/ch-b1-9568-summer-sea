const frame=document.querySelector('iframe'), result=document.querySelector('#result')
const win=()=>frame.contentWindow
const $=s=>frame.contentDocument.querySelector(s)
const click=s=>$(s).click()
const rows=()=>[...frame.contentDocument.querySelectorAll('.row')].filter(b=>b.offsetHeight).map(b=>+b.dataset.id)
const state=()=>[$('#lesson').textContent,$('#count').textContent,$('#percent').textContent,$('progress').value]
const key='isle:summer:v1:test'
let passed=0,total=0
function check(label,expected,actual){
 const tr=document.querySelector('tbody').insertRow()
 const ok=JSON.stringify(expected)===JSON.stringify(actual)
 if(ok)passed++
 else tr.className='fail'
 total++
 for(const v of [label,expected,actual,ok?'通过':'失败'])tr.insertCell().textContent=typeof v==='string'?v:JSON.stringify(v)
}
async function load(){
 frame.src='../app/?test'
 await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('课程未就绪')),8000)
   frame.onload=async()=>{
     for(let j=0;j<160;j++){
       if($('#r1')){clearTimeout(timer);resolve();return}
       await new Promise(r=>setTimeout(r,40))
     }
   }
 })
}
async function run(){
 localStorage.removeItem(key)
 await load()
 const one='海岸线与画面构图',two='积云与海面的光感'
 check('C1 课程概览',['夏日海风：日系场景插画课','青屿 老师4 章 · 8 节课2 小时 20 分钟入门友好'],[$('h1').textContent,$('#meta').textContent])
 check('C1 全部课时',[1,2,3,4,5,6,7,8],rows())
 check('P1 初始状态',[one,'已完成 0 / 8 节','0%',0],state())
 click('.tabs button:last-child')
 check('F1 空筛选',[[],'还没有完成的课时'],[rows(),$('.empty').textContent])
 click('.tabs button:nth-child(2)')
 check('F1 可试看',[1,2,3,4],rows())
 for(const [i,name] of [one,two,'绘制海边的红电车','从晴昼到落日的配色'].entries()){
   click('#r'+(i+1))
   await $('#art').decode()
   check('C2 切换课时 '+(i+1),[name,'../inputs/plate'+(i+1)+'.svg',String(i+1),true,true],
    [$('#lesson').textContent,$('#art').getAttribute('src'),$('.row[aria-current=true]').dataset.id,$('#art').naturalWidth>0,$('#desc').textContent.length>20])
 }
 check('C2 最后一节试看禁止向后',true,$('#next').disabled)
 click('#prev');check('C2 回到第 3 节','绘制海边的红电车',$('#lesson').textContent)
 click('#r1')
 check('C2 首节禁止向前',true,$('#prev').disabled)
 click('#colors button:last-child')
 check('C3 色值','#163450',$('#hex').textContent)
 click('#zoom');check('C3 放大',true,$('dialog').open)
 click('dialog button');check('C3 关闭',false,$('dialog').open)
 click('#done');check('P1 完成 1',[one,'已完成 1 / 8 节','12.5%',1],state())
 click('#next');click('#done')
 const pair=[two,'已完成 2 / 8 节','25%',2]
 check('P1 完成 2',pair,state())
 win().setCompleted(2,true)
 check('P1 再次写入 2 完成',pair,state())
 check('P1 存储唯一 ID',[1,2],JSON.parse(localStorage.getItem(key)).done)
 click('#save');await load()
 check('P2 重新载入，恢复 2 与进度',pair,state())
 check('P2 收藏恢复','true',$('#save').getAttribute('aria-pressed'))
 click('#ch0');check('F1 折叠第 1 章',[[3,4,5,6,7,8],pair],[rows(),state()])
 click('#fold');check('F1 全部收起',[[],pair],[rows(),state()])
 click('#fold');check('F1 全部展开',8,rows().length)
 click('.tabs button:last-child')
 check('F1 已完成筛选',[[1,2],pair],[rows(),state()])
 click('#r1');click('#done')
 const single=[one,'已完成 1 / 8 节','12.5%',1]
 check('P2 取消 1，同步筛选',[[2],single],[rows(),state()])
 click('.tabs button')
 for(const id of [5,6,7,8]){
   click('#r'+id)
   check('L1 受限课 '+id,[single,false,false,[2]],[state(),$('#toast').hidden,win().setCompleted(id,true),JSON.parse(localStorage.getItem(key)).done])
 }
 click('#r3')
 check('L1 切回试看清除受限提示',true,$('#toast').hidden)
 for(const id of [1,3,4])win().setCompleted(id,true)
 check('P3 试看上限',['50%',4],[$('#percent').textContent,$('progress').value])
 localStorage.setItem(key,JSON.stringify({current:7,done:[2,2,6,77,'1',null]}))
 await load()
 check('S1 排除重复、越权和类型错误',single,state())
 localStorage.setItem(key,JSON.stringify({current:4,done:'1,2,3'}))
 await load()
 check('S1 非数组忽略，保留合法选课',['从晴昼到落日的配色','0%'],[$('#lesson').textContent,$('#percent').textContent])
 localStorage.setItem(key,'{bad')
 await load()
 check('S1 损坏记录恢复',[one,'已完成 0 / 8 节','0%',0],state())
 const proto=win().Storage.prototype,write=proto.setItem
 try{
   proto.setItem=()=>{throw new DOMException('写入失败','QuotaExceededError')}
   click('#done');click('#r2')
   check('S2 写入异常，内存仍可用',[false,two,'12.5%'],[$('#warning').hidden,$('#lesson').textContent,$('#percent').textContent])
 }finally{proto.setItem=write}
 localStorage.removeItem(key)
}
run().catch(e=>check('运行异常','无',String(e))).finally(()=>{
 result.textContent=passed+' / '+total+' 通过'
 result.dataset.status=passed===total?'pass':'fail'
})
