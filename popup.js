const $=id=>document.getElementById(id);
let tab,info={time:0,title:"",url:""};
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
async function load(){
  const tabs=await chrome.tabs.query({active:true,currentWindow:true}); tab=tabs[0];
  try{ info=await chrome.tabs.sendMessage(tab.id,{type:"GET_TIME"}); }catch(e){}
  $("video").textContent=info.title||"Open a YouTube video";
  render();
}
async function all(){ return (await chrome.storage.local.get("notes")).notes||[]; }
async function render(){
  const notes=(await all()).filter(n=>n.url===info.url);
  $("notes").innerHTML=notes.map(n=>'<div class="note"><span class="time" data-t="'+n.time+'">'+fmt(n.time)+'</span><div>'+n.text.replace(/</g,"&lt;")+'</div></div>').join("")||"<small>No notes yet.</small>";
  document.querySelectorAll(".time").forEach(el=>el.onclick=()=>chrome.tabs.sendMessage(tab.id,{type:"SEEK",time:+el.dataset.t}));
}
$("add").onclick=async()=>{
  const text=$("text").value.trim(); if(!text)return;
  try{ info=await chrome.tabs.sendMessage(tab.id,{type:"GET_TIME"}); }catch(e){}
  const notes=await all(); notes.push(Object.assign({},info,{text:text,created:Date.now()}));
  await chrome.storage.local.set({notes:notes}); $("text").value=""; render();
};
$("export").onclick=async()=>{
  const notes=await all();
  const text=notes.map(n=>"["+fmt(n.time)+"] "+n.title+"\n"+n.text+"\n"+n.url+"&t="+n.time+"s\n").join("\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"})); a.download="youtube-smart-notes.txt"; a.click();
};
load();
