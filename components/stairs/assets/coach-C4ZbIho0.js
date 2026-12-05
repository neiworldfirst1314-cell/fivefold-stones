import{Tn as e}from"./index-BvLeK6jH.js";var t={brand:`综合`,chinese:`语文`,math:`数学`,english:`英语`},n=`【演示模式 · 本地模拟流】以下是前端内置的演示数据，用于展示分步引导的交互效果：不调用真实 AI 服务，也不代表对题目的任何真实识别或批改。`;function r(t,n){return new Promise((r,i)=>{if(n.aborted){i(e());return}let a=setTimeout(()=>{n.removeEventListener(`abort`,o),r()},t),o=()=>{clearTimeout(a),i(e())};n.addEventListener(`abort`,o,{once:!0})})}function i(e){for(let t=e.length-1;t>=0;t--){let n=e[t];if(n.role===`user`)return n.content.trim()}return``}function a(e){let t=e.replace(/\s+/g,` `);return t.length>40?`${t.slice(0,40)}…`:t}function o(e){let r=e.context??null,o=a(i(e.messages)),s=r?t[r.subject]:`综合`;return[n,``,r?`本次情境：${s} · ${r.title}`:`本次情境：自由提问`,o===``?`你还没有描述具体问题。`:`你的问题：「${o}」`,``,`先不急着看答案，我们分四步走：`,``,`第 1 步 · 复述问题`,`用一句话说清：已知条件是什么？要求的目标是什么？把两者分开写下来。`,``,`第 2 步 · 定位关键障碍`,`想一想：这道题最“卡”的一步在哪里？是概念没吃透、条件没用上，还是方法没选对？`,``,`第 3 步 · 做最小的一步尝试`,`只推进一小步（列一个式子、写一个定义、翻一个公式），不用做完整。`,``,`第 4 步 · 对照与追问`,`把你的第 1 步结果发上来，我会对照标准思路指出偏差，再针对你的卡点继续追问。`,``,`现在开始第 1 步：把已知和目标分别写出来。`].join(`
`)}function s(e){return/(?:不要|不用|不必|别).{0,8}(?:画|绘制|生成|图)/.test(e)||/(?:是什么|什么意思|有什么区别|怎么画|如何画)/.test(e)&&!/(?:请|帮我|给我|麻烦).{0,10}(?:画|绘制|生成|做|整理)/.test(e)||!/(?:请|帮|给|能否|可以|麻烦|想要|需要|我想).{0,20}(?:画|绘制|生成|做|整理)|^(?:画|绘制|生成|做|整理|plot\b)/i.test(e)?null:/(?:画|绘制|生成|做|给|整理).{0,12}(?:脑图|思维导图)|(?:脑图|思维导图).{0,8}(?:画|绘制|生成|整理)/.test(e)?{type:`mermaid`,title:`演示脑图 · 解题步骤`,source:`mindmap
  root((解题步骤 · 演示))
    读题
      已知条件
      目标
    建模
      选择公式
      列出关系
    验证
      检查计算
      回看条件`}:/(?:画|绘制|生成|做|给|整理).{0,12}流程图|流程图.{0,8}(?:画|绘制|生成|整理)/.test(e)?{type:`mermaid`,title:`演示流程图 · 解题步骤`,source:`flowchart LR
 A[读题与提取条件] --> B[建立数学关系]
 B --> C[计算与验证]
 C --> D[回顾方法]`}:/(?:画|绘制|生成|做|给).{0,18}(?:函数.{0,4}图|图像|曲线|画图|的图|[yf]\s*(?:\(x\))?\s*=)|(?:画图|画个图|画一下|plot\b)/i.test(e)?{type:`plot`,title:`演示函数图像 · y = x² 与 y = x`,spec:{functions:[{expression:`x^2`,label:`二次函数（固定演示）`},{expression:`x`,label:`一次函数（固定演示）`}],xRange:[-5,5],yRange:[-2,8]}}:null}function c(e){let t=[];for(let n=0;n<e.length;n+=12)t.push(e.slice(n,n+12));return t}async function l(e){let t=e.signal??new AbortController().signal,n=c(o(e));await r(350,t);let a=s(i(e.messages));a&&e.onArtifact?.(a);for(let i of n)await r(45,t),e.onDelta(i)}export{l as streamMockCoachChat};