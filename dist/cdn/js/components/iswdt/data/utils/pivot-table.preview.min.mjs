async function c(o){let n=o.main,t=document.getElementById("log");document.querySelectorAll("iswc-pivot-table").forEach(i=>{i.addEventListener("iswc-cell-click",l=>{let e=l.detail;t&&(t.textContent=`${e.row} \xB7 ${e.col} = ${e.value}
${t.textContent}`)})})}function s(){}export{c as mount,s as unmount};
