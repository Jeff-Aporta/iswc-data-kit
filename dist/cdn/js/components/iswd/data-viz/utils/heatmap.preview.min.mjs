async function c(o){let i=o.main,t=document.getElementById("log");if(!t)return;let s=e=>{t.textContent=e+`
`+t.textContent,t.scrollTop=0};document.querySelectorAll("iswc-heatmap").forEach(e=>{e.addEventListener("iswc-cell-hover",r=>{let n=r.detail;s(`${n.x} \xB7 ${n.y} = ${n.value}`)})})}function a(){}export{c as mount,a as unmount};
