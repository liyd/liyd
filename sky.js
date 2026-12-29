'use strict';
const $ = selector => document.querySelector(selector);
const groups = {
  Software: ['软件', '#9eeaff', [[8,42],[19,21],[36,9],[48,29],[65,16],[89,25],[78,44],[57,49],[32,43],[21,63],[9,86],[31,91],[44,71],[60,85],[78,91],[92,72],[89,55],[71,66]]],
  Science: ['科学', '#ffc1dc', [[9,31],[27,16],[49,25],[66,8],[88,24],[77,45],[53,49],[35,41],[18,55],[9,79],[33,88],[47,70],[66,86],[91,68]]],
  ML: ['机器学习', '#bdb5ff', [[9,57],[27,37],[22,11],[44,21],[68,12],[89,35],[71,52],[88,78],[57,90],[36,71],[50,47]]],
  Operations: ['运营', '#ffcf93', [[9,40],[29,14],[55,28],[83,12],[91,52],[74,86],[48,69],[20,88],[33,48]]],
  Hardware: ['硬件', '#93f3d2', [[13,61],[26,14],[63,29],[87,68],[44,84]]],
  Security: ['安全', '#ffabc1', [[13,29],[46,11],[85,34],[63,83],[35,63]]],
  Media: ['媒体', '#fff0a9', [[13,65],[32,18],[60,76],[87,33]]]
};
const notes = {
  "atrx-vep-crispr": "这颗星对应生物学分类中的 ATRX 研究任务。",
  "batched-eval-parity": "逐条评测换成批量评测后，答案和分数还一样吗？输入顺序和重复 ID 也在考察范围内。",
  "biped-contact-dynamics": "同一个双足机器人，能分别生成行走、跳跃和跑步三种可用的运动轨迹吗？",
  "bun-sourcemap-leak": "这是一道围绕 Bun 和源码映射文件的系统工程题。",
  "cad-model": "只给一张二维工程图，能否把物体还原成可供其他软件使用的三维模型？",
  "cargo-flight-dispatch": "一架货机要飞三个航段。风向、航程和飞机性能会怎样影响飞行计划？",
  "coq-block-bound": "把三角序列的一道界限问题写成能通过 Coq 检查的形式化证明。",
  "ctr-optimization": "接手一场持续 48 个模拟小时的广告投放，评估流量并调整投放策略。",
  "cumulative-layout-shift": "六个页面，两种屏幕尺寸。能否保留内容和交互，让每一次加载的布局偏移都归零？",
  "data-anonymization": "几张互相关联的表格经过匿名化处理，原本属于同一个人的记录还能对应起来吗？",
  "distributed-dedup": "措辞略有不同的文档也可能互为副本。如何在大规模数据里识别它们？",
  "embedding-drift-monitor": "输入数据持续变化时，怎样区分短暂的噪声和需要告警的分布漂移？",
  "fin-saccr-rwa": "按监管规则重新计算两组交易的风险敞口和风险加权资产。",
  "foodstuff-beta-activity": "从测量记录、食品样本信息与参考表中，计算样本的放射性活度。",
  "formal-crypto": "这是安全分类中的形式化密码学任务。",
  "fp8-rmsnorm-gemm": "把归一化、量化和矩阵乘法放进一个 GPU 算子，兼顾速度与数值精度。",
  "freecad-impeller": "叶轮从 12 片叶片改成 6 片，只改一个参数，整个模型能正确更新吗？",
  "freecad-platform-drawing": "从多个视角的工程图和尺寸标注，还原可编辑的三维平台零件。",
  "freecad-spring-clip": "用 FreeCAD 建立弹簧夹模型，并展示尺寸调整后的版本。",
  "freight-dispatch-shift": "一批建材订单陆续进入系统，调度工具需要持续更新班次和运输计划。",
  "glycan-ms2-elucidation": "这项化学任务关注糖链的质谱数据与结构解读。",
  "gsea-proteomics": "这颗星对应蛋白质组学数据分析。",
  "heat-pump-warranty": "面对一批热泵保修申请，根据提供的证据和规则逐一裁定。",
  "hof-topology-interpenetration": "七份晶体结构文件里，分子网络分别以怎样的方式相互穿插？",
  "html-js-filter": "这是一道有关网页内容过滤的应用安全题。",
  "interleaved-vigenere": "这颗星属于安全分类中的古典密码学专题。",
  "intrastat-meldung": "在月末核对货物的流入和流出，完成双向贸易统计申报。",
  "jax-speedrun-gpu": "从头训练一个小型 Transformer，能否用更少的 GPU 时间达到目标？",
  "ks-solver-cpp": "在圆形区域内求解随时间变化的二维方程，用 C++ 交付数值解。",
  "kv-live-surgery": "一个键值服务还在接收请求。能否在保留全部数据、不中断连接的情况下提速？",
  "lake-temp-glm": "只掌握 30 天的湖温剖面和逐日气象数据，能把水温变化预测得多准？",
  "layout-config-recreation": "给一张海报和六张素材，反推可编辑的图层位置、尺寸和顺序。",
  "layout-config-recreation2": "从一组候选素材里挑出正确元素，重新拼出截图中的布局。",
  "legacy-utility-triage": "在旧版电力计费系统里，根据业务手册处理 19 个异常案例。",
  "live-database-cutover": "电商站点持续有订单写入，能否把约 275 万行数据从 MySQL 迁到 PostgreSQL？",
  "math-eval-grader": "数学答案写法不同，得分应该一样吗？这里要从答案 PDF 出发，写出能识别等价表达的评分器。",
  "medical-claims-processing": "参照规则表和历史案例，检查一批德国医疗服务账单。",
  "mp-checkpoint-consolidation": "把分散在 16 个文件中的模型参数合并成单台设备可用的检查点。",
  "music-harmony": "只给一条低音线，智能体能写出另外三个声部吗？评测会检查和弦、声部走向和终止式。",
  "mvcc-lsm-compaction": "数据库崩溃重启后，读者看见的还是正确版本的数据吗？",
  "nextjs-performance": "在页面外观、接口和操作方式都不变的前提下，让仓库管理站点运行得更快。",
  "ontology-kg-querying": "不同国家的铁路数据采用不同术语。怎样让同一条查询跨越这些差异？",
  "payments-pipeline-fix": "交易服务刚启动或正在滚动更新时，透支通知还能正确发出吗？",
  "photonic-waveguide-routing": "在一张受限的版图上，为九组端点规划满足几何要求的光波导路线。",
  "pretrain-shard-corruption": "预训练的验证损失突然升高。问题出在哪一批数据，能否找回原来的样本？",
  "production-planning": "订单、库存和产线各有约束。如何把三个业务系统里的信息排成五天的生产计划？",
  "protein-autointerp-disulfide": "这是一项关于蛋白质模型可解释性的研究任务。",
  "react-lead-form": "从网页表单和命令行提交同一条销售线索，两条路径的处理结果应该一致。",
  "retro-console-soc": "回到 8 位机时代，用硬件描述语言实现一套可综合的片上系统。",
  "risk-scorer-replay": "根据一次事件留下的记录重建评分过程，看看风险分数能否被复现。",
  "roy-polymorph-cn": "同一个 ROY 分子能形成多种晶体。比较 12 种构象之间的差异。",
  "rs-archive-clone": "这是一道有关归档文件的算法题。",
  "satb-audio-transcription": "把一段四声部混合录音还原成乐谱。每个声部的音高、节奏和小节都要对得上。",
  "session-window-debug": "两次操作间隔多久才算一次新会话？找出事件分组程序在边界条件下的错误。",
  "sglang-qwen-burst": "模型一次生成多个片段时，工具调用还能按原来的顺序送到客户端吗？",
  "shadow-relay": "这颗星对应安全分类中的数字取证任务。",
  "sound-change-cascade": "从 780 对古今词形中，推断一系列语音变化及其发生顺序。",
  "takens-embedding-lean": "把关于 Takens 嵌入的数学命题写成可由 Lean 4 核验的证明。",
  "telecom-entity-resolution": "一个人订购了手机、宽带和电视服务。如何在约 9.3 万条异构记录中识别同一位客户？",
  "uefi-bootkit": "这是一项关于 UEFI 启动环境的数字取证任务。",
  "vba-userform-port": "把已有的 Excel 服务台应用迁移到新环境，保留原来的业务操作。",
  "vf2-speedup-networkx": "加快图匹配，同时保留程序原本依赖的 NetworkX 接口行为。",
  "vllm-deepseek-streaming": "流式文本恰好在推理与回答的交界处断开时，解析结果还能保持一致吗？",
  "vpp-loss-divergence": "同一份训练代码却出现了不同的损失曲线，怎样恢复可重复的结果？",
  "wal-recovery-ordering": "数据库在写入中途停机。重启后，哪些记录应当恢复，顺序又该如何确定？",
  "wdm-design": "设计一块微型硅光器件，让两个不同波段的光分别从两个端口离开。"
};
let seen = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('salotto-v4') || '[]');
  seen = new Set(tasks.filter(t => saved.includes(t.id)).map(t => t.id));
} catch {}
let selected, audio, sound = false;
const buttons = new Map();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for(let i=0;i<280;i++){
  const dot = document.createElement('i');
  dot.style.cssText = `top:${Math.random()*85}%;left:${Math.random()*100}%;width:1px;height:1px;opacity:${Math.random()*.55}`;
  $('#dust').append(dot);
}
function play(task){
  if(!sound) return;
  if(!audio) audio = new AudioContext();
  if(audio.state === 'suspended') audio.resume();
  const note = [0,2,4,7,9,12,14][Object.keys(groups).indexOf(task.group)];
  const freq = 261.63 * 2**(note/12);
  for(const ratio of [1,1.5,2]){
    const wave = audio.createOscillator(), amp = audio.createGain();
    const time = audio.currentTime+(ratio-1)*.18;
    wave.frequency.value = freq*ratio;
    amp.gain.setValueAtTime(.0001,time);
    amp.gain.exponentialRampToValueAtTime(.045/ratio,time+.025);
    amp.gain.exponentialRampToValueAtTime(.0001,time+1.35);
    wave.connect(amp).connect(audio.destination);
    wave.start(time); wave.stop(time+1.4);
  }
}
$('#audio').onclick = () => {
  sound = !sound;
  $('#audio').setAttribute('aria-pressed',sound);
  $('#audio span').textContent = sound ? '星音开' : '星音关';
  if(sound) play(selected);
};
function choose(task, user=true){
  const n = tasks.indexOf(task);
  selected = task;
  if(user) history.replaceState(null,'','#'+task.id);
  seen.add(task.id);
  try{localStorage.setItem('salotto-v4', JSON.stringify([...seen]));}catch{}
  buttons.forEach((btn,t)=>btn.setAttribute('aria-pressed',t===task));
  buttons.get(task).classList.add('seen');
  const [label,color] = groups[task.group];
  $('aside').style.setProperty('--tone',color);
  $('#index').textContent = '✦  STAR  '+String(n+1).padStart(2,'0')+'  /  66';
  $('#name').textContent = task.name;
  $('#field').textContent = task.field;
  $('#group').textContent = label+' · '+task.group;
  $('#intro').textContent = notes[task.id] || '';
  $('#hours').textContent = task.hours+' h';
  $('#source').href = 'https://github.com/liyd/terminal-bench-v4-survey/blob/1abc092790dab81d9e01be1c7f1e76a869845499/data/tasks.json#L'+task.line;
  $('output').textContent = seen.size+' / 66';
  $('.track div').style.width = (seen.size/66*100)+'%';
  $('.progress span').textContent = seen.size===66?'✦ 夜空已全部点亮':'已点亮';
  if(user){
    play(task);
    if(matchMedia('(max-width:850px)').matches){
      $('aside').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'nearest'});
    }
  }
}
for(const [key,[label,color,points]] of Object.entries(groups)){
  const items = tasks.filter(t=>t.group===key);
  const cluster = document.createElement('div');
  cluster.className='cluster';
  cluster.style.setProperty('--tone',color);
  cluster.innerHTML = `<div class="plot"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${points.join(' L')}"/></svg></div><h3>${label} <small>· ${items.length}</small></h3>`;
  $('#sky').append(cluster);
  items.forEach((task,i)=>{
    const btn=document.createElement('button');
    const [x,y]=points[i];
    btn.className='star';
    btn.classList.toggle('seen',seen.has(task.id));
    btn.style.cssText=`left:${x}%;top:${y}%;--size:${10+Math.min(8,Math.sqrt(task.hours)*2)}px;--delay:-${i*.61}s`;
    btn.setAttribute('aria-label',label+' · '+task.name);
    const tip=document.createElement('span');
    tip.textContent=task.name;
    if(x<40) tip.style.left='0';
    if(x>70) tip.style.right='0';
    btn.append(tip);
    btn.onclick=()=>choose(task);
    buttons.set(task,btn);
    cluster.firstChild.append(btn);
  });
}
const search=$('#search'), results=$('#results');
function closeSearch(){results.hidden=true;}
function find(){
  const query=search.value.trim().toLowerCase();
  results.replaceChildren();
  const matches=tasks.filter(t=>[t.id,t.name,t.group,groups[t.group][0],t.field].join(' ').toLowerCase().includes(query));
  for(const t of matches){
    const btn=document.createElement('button');
    btn.textContent=t.name;
    const sub=document.createElement('small');
    sub.textContent=groups[t.group][0]+' / '+t.field+' · '+t.hours+' h';
    btn.append(sub);
    btn.onclick=()=>{closeSearch();search.value='';choose(t);buttons.get(t).focus({preventScroll:true});};
    results.append(btn);
  }
  if(!matches.length) results.innerHTML='<p>没有匹配项，试试“软件”或 Music</p>';
  results.hidden=false;
}
search.onfocus=search.oninput=search.onclick=find;
document.addEventListener('click',e=>{if(!e.target.closest('.finder')) closeSearch();});
document.addEventListener('focusin',e=>{if(!e.target.closest('.finder')) closeSearch();});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='Escape'){closeSearch();search.blur();return;}
  if(e.key==='/' && e.target!==search){e.preventDefault();search.focus();return;}
  if(e.target.closest('.finder')){
    if(e.key==='Enter' && e.target===search){results.querySelector('button')?.click();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(e.target===search) results.querySelector('button')?.focus();
      else (e.key==='ArrowDown'?e.target.nextElementSibling:(e.target.previousElementSibling||search))?.focus();
    }
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    step(e.key==='ArrowLeft'?-1:1);
    buttons.get(selected).focus({preventScroll:true});
  }
});
function step(dir){choose(tasks[(tasks.indexOf(selected)+dir+tasks.length)%tasks.length]);}
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#random').onclick=()=>{
  const pool=tasks.filter(t=>seen.size===66?t!==selected:!seen.has(t.id));
  choose(pool[Math.floor(Math.random()*pool.length)]);
};
function fromURL(){choose(tasks.find(t=>t.id===location.hash.slice(1))||tasks.find(t=>t.id==='music-harmony'),false);}
window.addEventListener('hashchange',fromURL);
fromURL();
