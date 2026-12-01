"use strict";
const Art=(()=>{
  const lines={
    radar:["     xxx     ","   xxxxxxx   ","  xxxxxxx    "," xxxxxxx   b ","  xxxxx   bb ","   xxx   bb  ","    x   bb   ","     xxb     ","      bb     ","     bbbb    ","   bbbbbbbb  "],
    crystal:["      x      ","    xxox     ","   xxxoox    ","  xxxxooox   "," xxxxxoooox  "," xxxxxxxxox  ","  bxxxxxbb   ","   bxxxbb    ","    bxbb     ","     bb      "],
    chip:["  x  x  x  x ","  x  x  x  x "," xxxxxxxxxxxx"," xbbbbbbbbbbx","xxbxxxxxxxbbx"," xbxoooooxbxx","xxbxoooooxbbx"," xbxoooooxbxx","xxbxxxxxxxbbx"," xbbbbbbbbbbx"," xxxxxxxxxxxx","  x  x  x  x "],
    antenna:[" x    x    x ","  x   x   x  ","   x  o  x   ","      o      ","     xox     ","    xxbxx    ","   xxb bbx   ","     xbx     ","    x b x    ","   x  b  x   ","  xxxxxxxbx  "],
    orb:["     xxx     ","  xxxoooxxx  "," xoooooooobx "," xooxooooobx ","xxoooooobbbxx","xbbbbxxxxbbbx"," xxxxxxxxxbx ","  xbbbbbxxx  ","     xxx     "],
    graph:[" xx      xxx ","xxxx    xooox"," xx x  x xxx ","    xxx      ","    xox      ","   xxxxx     ","  x   x x xx "," xx   x  xxxx","xxxx xx   xx "," xx xxxx     ","     xx      "],
    rocket:["        xxxxx","      xxoooxx","    bxxoobxxx","   bbxoooxxx ","  bbxxoooxx  ","  xxxooxxb   ","    xxxbb    ","   bxxbb     ","  ox  b      "," xo          ","o            "],
    planet:["      xxx    ","   xxxoooxx  ","  xooxxooobx ","  xxooxxxxbx ","  xxooxxxbbxx","  xxxxbbbxxx ","xxxxxbxxx bb "," xxxbbbxx    ","   xxxxx     "],
    beacon:["      o      ","     xxx     "," x   xox   x ","  x   x   x  ","      x      ","    xxxxx    ","    xbbbx    ","   xxxxxxx   ","  xbbbxbbbx  "," xxxxxxxxxxx "]
  };
  const paths={home:"M3 10 12 3l9 7v11h-6v-7H9v7H3z",map:"m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15",vault:"M4 8h16v12H4z M3 4h18v4H3z M9 12h6",chart:"M3 3v18h18 M7 16v-4m5 4V8m5 8v-6",sound:"m3 9 4 0 5-5v16l-5-5H3z M16 8q5 4 0 8",mute:"m3 9 4 0 5-5v16l-5-5H3z m13 0 5 6m0-6-5 6",bolt:"m13 2-9 12h6l-1 8 11-14h-7z",fire:"M13 2q2 6-2 10 4 0 5-5 9 12-3 15Q1 21 5 13l4-7q-1 6 2 6",play:"m7 4 13 8-13 8z",book:"M3 4h5q3 0 4 3 1-3 4-3h5v15h-5q-3 0-4 2-1-2-4-2H3z M12 7v14",clock:"M12 3a9 9 0 1 0 .1 0M12 7v6l4 2",flag:"M5 22V3h13l-3 4 3 4H5",review:"M3 10a9 9 0 1 1 1 8M3 4v6h6",target:"M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0",star:"m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",grid:"M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",check:"m4 12 5 5L20 6",pause:"M7 4v16m10-16v16",close:"m5 5 14 14m0-14L5 19",info:"M12 3a9 9 0 1 0 .1 0M12 11v6m0-10v1",wave:"M2 14h4V8h4v11h4V4h4v7h4",download:"M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"};
  function icon(key,size=20){return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[key]||paths.star)+'"/></svg>';}
  function sprite(id,color){const rows=lines[id]||lines.beacon;let dots="";rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!==" ")dots+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+({o:"#f6edce",b:"#617382",x:color}[c])+'"/>'}));return '<svg class="sprite" viewBox="-1 -1 16 15" shape-rendering="crispEdges" aria-hidden="true">'+dots+'</svg>';}
  return {icon,sprite};
})();
