/* Shared, deterministic transport for the three-part rehearsal. */
(()=>{'use strict';
window.lifeRehearsal=value=>{
 const v=value||{};
 return{version:1,step:Number.isInteger(v.step)?Math.max(0,Math.min(2,v.step)):0,round:Number.isInteger(v.round)?Math.max(0,Math.min(4,v.round)):0,pattern:v.pattern===0?0:1,chordVoice:v.chordVoice===3?3:0,soft:!!v.soft,slow:!!v.slow,space:!!v.space,ready:!!v.ready};
};
window.lifeCowSettings=p=>{const v=lifeRehearsal(p?.rehearsal);return{pattern:v.pattern,chordVoice:v.chordVoice,bpm:v.slow?52:p?.bpm||60,melody:v.soft?52:70,chords:v.soft?34:48,bass:v.soft?22:35}};
window.lifeCowCall=(p,round=0)=>{
 const t=lifeBase(p),[bass,notes]=t.bars[round%Math.min(4,t.bars.length)];
 return notes.map((midi,i)=>({midi,beats:t.step,...(i===0?{bass,chord:lifeHarmonyFor(t.id,bass),harmonyBeats:notes.length*t.step}:{}),part:'cow'}));
};
window.lifeCowReply=(p,round=0)=>p.notes.slice(round*16,round*16+16).map(n=>({...n,part:'you',...(n.chord?{harmonyBeats:4}:{})}));
window.lifeCowSequence=p=>{
 const v=lifeRehearsal(p?.rehearsal),sequence=[];
 for(let i=0;i<4;i++){sequence.push(...lifeCowCall(p,i),{midi:null,beats:v.space?2:.5,part:'breath'},...lifeCowReply(p,i));if(v.space)sequence.push({midi:null,beats:2,part:'breath'})}
 return sequence;
};
window.lifeCowBrief=p=>{const v=lifeRehearsal(p?.rehearsal);return[v.pattern?'流动的分解和弦':'铺开的长和弦',v.chordVoice===3?'弦乐伴奏':'钢琴伴奏',v.soft?'轻一点':'',v.slow?'慢一点':'',v.space?'多留一点空白':''].filter(Boolean).join(' · ')};
})();
