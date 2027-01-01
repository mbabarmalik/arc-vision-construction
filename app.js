'use strict';
/* ARC VISION CONSTRUCTION v3.4 — iOS PWA (web).
   Calculators/formulas ported from Android Java source. Offline, no CDN. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmt(v,d){if(!isFinite(v))return'—';return v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
function n(v){if(Math.abs(v)>=1000)return fmt(v,0);if(Math.abs(v)>=100)return fmt(v,1);return fmt(v,2);}
const f0=v=>fmt(v,0),f1=v=>fmt(v,1),f2=v=>fmt(v,2),f3=v=>fmt(v,3);
const toDeg=r=>r*180/Math.PI,toRad=d=>d*Math.PI/180;
function res(...kv){const r=[];for(let i=0;i<kv.length;){if(kv[i]==='#HEAD'){r.push([kv[i],kv[i+1],kv[i+2]]);i+=3;}else{r.push([kv[i],kv[i+1]]);i+=2;}}return r;}
const cost=(q,rate)=>rate<=0?'Price not entered':'PKR '+f0(q*rate);
const costLab=(q,rate)=>rate<=0?'Rate not entered':'PKR '+f0(q*rate);
function totalCost(qtys,rates){let t=0,any=false;qtys.forEach((q,i)=>{if(rates[i]>0){any=true;t+=q*rates[i];}});return any?'PKR '+f0(t):'Enter rates above';}
function concSplit(wetIncl,c,s,a,dryF){const dry=wetIncl*dryF,parts=c+s+a,cemVol=dry*c/parts;
  return[cemVol,Math.ceil(cemVol*1440/35.3147/50),dry*s/parts,dry*a/parts];}
function mortarSplit(wet,c,s,dryF){const dry=wet*dryF,cemVol=dry*c/(c+s);
  return[cemVol,Math.ceil(cemVol*1440/35.3147/50),dry*s/(c+s)];}
const kgPerM=areaMm2=>areaMm2*0.00785;
const barKgM=diaMm=>diaMm*diaMm/162.0;
/* v3.4 shared state set by calcView (openings / tank shape / tie override) */
let OPEN_OVERRIDE=null,TANK_OPTS=null,TIE_OPTS=null,CIRC_OPTS=null;
function circArea(l,w){return (CIRC_OPTS&&CIRC_OPTS.dia>0)?Math.PI*CIRC_OPTS.dia*CIRC_OPTS.dia/4:l*w;}
function openAreaOf(v,i){if(OPEN_OVERRIDE!==null&&OPEN_OVERRIDE!==undefined)return OPEN_OVERRIDE;
  return v[i]*v[i+1]*v[i+2]+v[i+3]*v[i+4]*v[i+5];}
function tieCalc(wIn,dIn,coverIn,hookIn,tieDiaMm,spacingIn,lengthFt,count){
  if(TIE_OPTS){if(TIE_OPTS.cover>0)coverIn=TIE_OPTS.cover;if(TIE_OPTS.hook>=0&&TIE_OPTS.hook!==undefined)hookIn=TIE_OPTS.hook;}
  const autoW=Math.max(wIn-2*coverIn,1),autoD=Math.max(dIn-2*coverIn,1);
  const tw=(TIE_OPTS&&TIE_OPTS.w>0)?TIE_OPTS.w:autoW, td=(TIE_OPTS&&TIE_OPTS.d>0)?TIE_OPTS.d:autoD;
  const lenIn=2*(tw+td)+2*hookIn, per=Math.ceil(lengthFt*12/Math.max(spacingIn,1))+1;
  return {tw,td,autoW,autoD,lenIn,per,kg:barKgM(tieDiaMm)*(lenIn/12*0.3048)*per*count};}
class Calc{
  constructor(id,title,category,desc,icon,formula){Object.assign(this,{id,title,category,desc,icon,formula,fields:[],tabIds:null});}
  _f(l,def,u,g){this.fields.push({label:l,def,unit:u,group:g});return this;}
  add(l,d,u){return this._f(l,d,u,0);} dim(l,d,u){return this._f(l,d,u,1);}
  mix(l,d,u){return this._f(l,d,u,2);} open(l,d,u){return this._f(l,d,u,3);}
  price(l,d,u){return this._f(l,d,u,4);} addl(l,d,u){return this._f(l,d,u,5);}
  tabs(...t){this.tabIds=t;return this;}
}
const ORDER=["brick-wall","slab","column","beam","lintel","tile","plaster","paint","block",
"excavation","anti-termite","bricks-foundation","staircase","room","roof-gable",
"roof-hip","roof-pyramid","roof-shed","rcc-tank","material-weight","floor-brick",
"floor-concrete","rbc-slab","pillar-spacing","marla","concrete-mix",
"coordinate-area","benchmark","dumpy-level","slope-distance","pile-steel",
"steel-rebar","girder","i-beam","channel-bar","t-bar","angle-bar","hollow-section",
"road-asphalt","road-base","curve-asphalt","prime-coat","road-gradient",
"road-material","super-elevation","solar",
"bricks-volume","circular-brick-wall","pcc-mix","ceiling","dpc","slope-grade",
"angle-calc","electrical-work","ac-load","plumbing","sewerage","sand-pile",
"brick-quality","cement-quality","sand-quality","light-calculator"];
/* ===== Calculators (ported from Android Calculators.java) ===== */
function heron(a,b,c){
        let s=(a+b+c)/2, t=s*(s-a)*(s-b)*(s-c);
        return t>0?Math.sqrt(t):-1;
    }
    function sectionCalc(id,title,desc,depth,flange,web,flangeT){
        return new Calc(id,title,"Steel",desc,"🔩",v=>{
            let area=(v[2]-2*v[5])*v[4]+2*v[3]*v[5];
            return sectionResult(area,v);
        }).add("Number of sections",1,"pcs").add("Length per section",20,"ft")
          .add("Overall depth",depth,"mm").add("Flange width",flange,"mm")
          .add("Web thickness",web,"mm").add("Flange thickness",flangeT,"mm")
          .mix("Steel wastage",5,"%")
          .price("Steel price per kg",0,"PKR/kg")
          .price("Fabrication labour per kg",0,"PKR/kg");
    }
    /** v: 0 count,1 length ft, ... wastage at index len-3, prices last two. */
    function sectionResult(area,v){
        let n=v.length;
        let wastage=v[n-3], price=v[n-2], labour=v[n-1];
        let net=kgPerM(area)*(v[1]*0.3048)*v[0];
        let total=net*(1+wastage/100);
        return res("#HEAD","Estimated steel to order",f2(total)+" kg incl. wastage",
            "#SEC","Steel Estimate",
            "Approx. section area",f0(area)+" mm²",
            "Net section weight",f2(net)+" kg",
            "Steel wastage",f2(total-net)+" kg",
            "#SEC","Cost Estimate",
            "Steel material cost",cost(total,price),
            "Fabrication labour",costLab(total,labour),
            "Estimated total cost",totalCost([total,total],
                [price,labour]),
            "#NOTE","Sharp-corner section calculation hai. Rolled radii aur standard "
                +"section tables asal weight badal sakte hain; supplier se confirm karein.");
    }

function buildCalculators(){
const L=[];

        // ---------- Brick Wall ----------
        L.push(new Calc("brick-wall","Brick Wall","Building","Bricks, mortar, openings aur cost","🧱",v=>{
            let openArea=v[11]*v[12]*v[13]+v[14]*v[15]*v[16];
            let netArea=v[0]*v[1]-openArea;
            let vol=netArea*(v[2]/12);
            let bricks=Math.ceil(vol*13.5*(1+v[7]/100));
            let m=mortarSplit(vol*0.23,v[8],v[9],1.33);
            return res("#HEAD","Bricks to order",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Opening area deducted",f2(openArea)+" ft²",
                "Net wall area",f2(netArea)+" ft²",
                "Wall volume",f2(vol)+" ft³",
                "Cement",f2(m[0])+" ft³","Sand",f2(m[2])+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags",
                "#SEC","Cost Estimate",
                "Brick cost",cost(bricks,v[17]),
                "Cement cost (whole bags)",cost(m[1],v[18]),
                "Sand cost",cost(m[2],v[19]),
                "Labour cost",costLab(netArea,v[20]),
                "Estimated total cost",totalCost([bricks,m[1],m[2],netArea],
                    [v[17],v[18],v[19],v[20]]),
                "#NOTE","Brick count 13.5 bricks/ft³ reference par hai (9×3×4.5 in eent, "
                    +"0.4 in joint). Mortar wet volume ka 23% liya gaya hai. Bond aur "
                    +"measurements order se pehle confirm karein.");
        }).add("Wall length",20,"ft").add("Wall height",10,"ft").add("Wall thickness",9,"in")
          .dim("Brick length",9,"in").dim("Brick height",3,"in").dim("Brick width",4.5,"in")
          .mix("Mortar joint",0.4,"in").mix("Brick wastage",5,"%")
          .mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .open("Door count",0,"pcs").open("Door width",3,"ft").open("Door height",7,"ft")
          .open("Window count",0,"pcs").open("Window width",4,"ft").open("Window height",4,"ft")
          .price("Price per brick",0,"PKR").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Labour per wall sft",0,"PKR/sft")
          .tabs("brick-wall","bricks-volume","circular-brick-wall"));
        L.pop();
        L.push(new Calc("brick-wall","Brick Wall","Building","Bricks, mortar, openings aur cost","🧱",v=>{
            let openArea=openAreaOf(v,10);
            let netArea=v[0]*v[1]-openArea;
            let vol=netArea*(v[2]/12);
            let bricks=Math.ceil(vol*13.5*(1+v[7]/100));
            let m=mortarSplit(vol*0.23,v[8],v[9],1.33);
            return res("#HEAD","Bricks to order",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Opening area deducted",f2(openArea)+" ft²",
                "Net wall area",f2(netArea)+" ft²",
                "Wall volume",f2(vol)+" ft³",
                "Cement",f2(m[0])+" ft³","Sand",f2(m[2])+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags",
                "#SEC","Cost Estimate",
                "Brick cost",cost(bricks,v[16]),
                "Cement cost (whole bags)",cost(m[1],v[17]),
                "Sand cost",cost(m[2],v[18]),
                "Labour cost",costLab(netArea,v[19]),
                "Estimated total cost",totalCost([bricks,m[1],m[2],netArea],
                    [v[16],v[17],v[18],v[19]]),
                "#NOTE","Brick count 13.5 bricks/ft³ reference par hai (9×3×4.5 in eent, "
                    +"0.4 in joint). Mortar wet volume ka 23% liya gaya hai. Bond aur "
                    +"measurements order se pehle confirm karein.");
        }).add("Wall length",20,"ft").add("Wall height",10,"ft").add("Wall thickness",9,"in")
          .dim("Brick length",9,"in").dim("Brick height",3,"in").dim("Brick width",4.5,"in")
          .mix("Mortar joint",0.4,"in").mix("Brick wastage",5,"%")
          .mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .open("Door count",0,"pcs").open("Door width",3,"ft").open("Door height",7,"ft")
          .open("Window count",0,"pcs").open("Window width",4,"ft").open("Window height",4,"ft")
          .price("Price per brick",0,"PKR").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Labour per wall sft",0,"PKR/sft")
          .tabs("brick-wall","bricks-volume","circular-brick-wall"));

        // ---------- Slab ----------
        L.push(new Calc("slab","Slab","Building","Concrete, steel aur cost estimate","🏗",v=>{
            let area=v[0]*v[1], vol=area*(v[2]/12);
            let volW=vol*(1+v[8]/100);
            let c=concSplit(volW,v[9],v[10],v[11],v[12]);
            let mainPieces=Math.ceil(v[1]*304.8/Math.max(v[4],1)+1);
            let distPieces=Math.ceil(v[0]*304.8/Math.max(v[6],1)+1);
            let steel=(mainPieces*v[0]+distPieces*v[1])*0.3048;
            let steelKg=(mainPieces*v[0]*0.3048)*barKgM(v[5])
                          +(distPieces*v[1]*0.3048)*barKgM(v[7]);
            steelKg*=Math.max(v[17],1);
            let mainStock=Math.ceil(mainPieces*Math.max(v[17],1)
                /Math.max(Math.floor(40/Math.max(v[0],1)),1));
            let distStock=Math.ceil(distPieces*Math.max(v[17],1)
                /Math.max(Math.floor(40/Math.max(v[1],1)),1));
            return res("#HEAD","Concrete required",f2(volW)+" ft³ concrete",
                "#SEC","Material Estimate",
                "Number of slab meshes",f0(v[17]),
                "Total slab area",f2(area)+" ft²",
                "Main bars (40 ft stock lengths)",f0(mainStock)+" bars",
                "Distribution bars (40 ft stock lengths)",f0(distStock)+" bars",
                "#SEC","Concrete Estimate",
                "Slab concrete before wastage",f2(vol)+" ft³",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³",
                "Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "Concrete mix ratio (cement:sand:aggregate)",
                    f2(v[9])+":"+f2(v[10])+":"+f2(v[11]),
                "#SEC","Steel Estimate",
                "Total required steel",f2(steelKg)+" kg ("+f3(steelKg/1000)+" ton)",
                "Main bar pieces",f0(mainPieces*Math.max(v[17],1))+" pieces",
                "Distribution bar pieces",f0(distPieces*Math.max(v[17],1))+" pieces",
                "Main bar piece length",f1(v[0])+" ft",
                "Distribution bar piece length",f1(v[1])+" ft",
                "#SEC","Cost Estimate",
                "Steel cost",cost(steelKg,v[13]),
                "Cement cost (whole bags)",cost(c[1],v[14]),
                "Sand cost",cost(c[2],v[15]),"Aggregate cost",cost(c[3],v[16]),
                "Labour cost",costLab(area,v[18]),
                "Grand total cost",totalCost([steelKg,c[1],c[2],c[3],area],
                    [v[13],v[14],v[15],v[16],v[18]]),
                "#NOTE","Quantities wastage samet hain. Cement whole bags mein hai. "
                    +"Cover, laps aur anchorage structural drawing se confirm karein.");
        }).add("Slab length",20,"ft").add("Slab width",15,"ft").add("Slab thickness",6,"in")
          .dim("Cement bag size",50,"kg").dim("Main bar spacing",150,"mm")
          .dim("Main bar diameter",12,"mm").dim("Distribution bar spacing",200,"mm")
          .dim("Distribution bar diameter",12,"mm")
          .mix("Concrete wastage",5,"%").mix("Cement ratio",1,"").mix("Sand ratio",2,"")
          .mix("Aggregate ratio",4,"").mix("Dry volume factor",1.54,"factor")
          .price("Steel price per kg",0,"PKR/kg").price("Cement price per bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Aggregate price per cft",0,"PKR/cft")
          .addl("Number of slab meshes",1,"pcs")
          .price("Labour per slab area",0,"PKR/sft"));

        // ---------- Column ----------
        L.push(new Calc("column","Column","Building","Column concrete aur reinforcement","🏛",v=>{
            let vol=(v[1]/12)*(v[2]/12)*v[0]*v[3];
            let volW=vol*1.05;
            let c=concSplit(volW,1,2,4,1.54);
            let mainKg=barKgM(v[4])*(v[0]*0.3048)*v[11]*v[3];
            let tie=tieCalc(v[1],v[2],1.5,2,v[5],v[6],v[0],v[3]);
            let ties=tie.per, tieKg=tie.kg;
            let steel=mainKg+tieKg;
            return res("#HEAD","Concrete required",f2(volW)+" ft³ concrete",
                "#SEC","Material Estimate",
                "Estimated 40 ft main bars",f0(Math.ceil(v[11]*v[0]*v[3]/40))+" bars",
                "#SEC","Concrete Estimate",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "#SEC","Steel Estimate",
                "Estimated reinforcement",f1(steel)+" kg",
                "Tie size auto (cover 1.5 in)",f1(tie.tw)+" × "+f1(tie.td)+" in",
                "Tie cutting length (hooks samet)",f1(tie.lenIn)+" in ("+f2(tie.lenIn/12)+" ft)",
                "Ties per column",f0(ties)+" pcs","Tie steel weight",f2(tieKg)+" kg",
                "#SEC","Cost Estimate",
                "Steel cost",cost(steel,v[7]),"Cement cost (whole bags)",cost(c[1],v[8]),
                "Sand cost",cost(c[2],v[9]),"Aggregate cost",cost(c[3],v[10]),
                "Concrete labour cost",costLab(volW,v[12]),
                "Estimated total cost",totalCost([steel,c[1],c[2],c[3],volW],
                    [v[7],v[8],v[9],v[10],v[12]]),
                "#NOTE","Steel mein vertical bars aur ties (hook allowance samet) hain. "
                    +"Bar count, laps aur ties drawing se confirm karein.");
        }).add("Column height",10,"ft").add("Column width",12,"in")
          .add("Column depth",12,"in").add("Number of columns",1,"pcs")
          .dim("Main bar diameter",16,"mm").dim("Tie diameter",8,"mm")
          .dim("Tie spacing",6,"in")
          .price("Steel price per kg",0,"PKR/kg").price("Cement price per 50 kg bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Aggregate price per cft",0,"PKR/cft")
          .addl("Main bars per column",8,"pcs")
          .price("Concrete labour per cft",0,"PKR/cft"));

        // ---------- Beam ----------
        L.push(new Calc("beam","Beam","Building","Beam concrete aur reinforcement","🏗",v=>{
            let vol=v[0]*(v[1]/12)*(v[2]/12)*v[3];
            let volW=vol*1.05;
            let c=concSplit(volW,1,2,4,1.54);
            let mainKg=barKgM(v[4])*(v[0]*0.3048)*v[11]*v[3];
            let tie=tieCalc(v[1],v[2],1.5,2,v[5],v[6],v[0],v[3]);
            let stir=tie.per, stirKg=tie.kg;
            let steel=mainKg+stirKg;
            return res("#HEAD","Concrete required",f2(volW)+" ft³ concrete",
                "#SEC","Material Estimate",
                "Estimated 40 ft main bars",f0(Math.ceil(v[11]*v[0]*v[3]/40))+" bars",
                "#SEC","Concrete Estimate",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "#SEC","Steel Estimate","Estimated reinforcement",f1(steel)+" kg",
                "Stirrup size auto (cover 1.5 in)",f1(tie.tw)+" × "+f1(tie.td)+" in",
                "Stirrup cutting length (hooks samet)",f1(tie.lenIn)+" in",
                "Stirrups per beam",f0(stir)+" pcs","Stirrup steel weight",f2(stirKg)+" kg",
                "#SEC","Cost Estimate",
                "Steel cost",cost(steel,v[7]),"Cement cost (whole bags)",cost(c[1],v[8]),
                "Sand cost",cost(c[2],v[9]),"Aggregate cost",cost(c[3],v[10]),
                "Concrete labour cost",costLab(volW,v[12]),
                "Estimated total cost",totalCost([steel,c[1],c[2],c[3],volW],
                    [v[7],v[8],v[9],v[10],v[12]]),
                "#NOTE","Stirrups spacing aur hook allowance ke sath hain. "
                    +"Reinforcement drawing se confirm karein.");
        }).add("Beam length",15,"ft").add("Beam width",9,"in")
          .add("Beam depth",18,"in").add("Number of beams",1,"pcs")
          .dim("Main bar diameter",16,"mm").dim("Stirrup diameter",8,"mm")
          .dim("Stirrup spacing",6,"in")
          .price("Steel price per kg",0,"PKR/kg").price("Cement price per 50 kg bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Aggregate price per cft",0,"PKR/cft")
          .addl("Longitudinal bars",4,"pcs")
          .price("Concrete labour per cft",0,"PKR/cft"));

        // ---------- Lintel ----------
        L.push(new Calc("lintel","Door & Window Lintel","Building","RCC lintel concrete, steel aur cost","🚪",v=>{
            let len=v[0]+(v[4]+v[5])/12;
            let vol=len*(v[1]/12)*(v[2]/12)*v[3];
            let volW=vol*(1+v[12]/100);
            let c=concSplit(volW,v[15],v[16],v[17],v[14]);
            let cutLen=len-2*(v[25]/1000/0.3048)+v[8];
            let bottomKg=barKgM(v[6])*(cutLen*0.3048)*v[26]*v[3];
            let topKg=barKgM(v[7])*(cutLen*0.3048)*v[27]*v[3];
            let stirPer=Math.ceil(len*12/Math.max(v[10],1))+1;
            let stirCut=2*((v[1]-2.3)+(v[2]-2.3))/12+v[11]/1000/0.3048;
            let stirKg=barKgM(v[9])*(stirCut*0.3048)*stirPer*v[3];
            let netSteel=bottomKg+topKg+stirKg;
            let steelOrder=netSteel*(1+v[13]/100);
            let shutter=(2*(v[2]/12)*len+(v[1]/12)*v[0])*v[3];
            return res("#HEAD","Lintel concrete to order",f2(volW)+" ft³ incl. wastage",
                "#SEC","Material Estimate",
                "Number of identical lintels",f0(v[3]),
                "Lintel length including bearings",f1(len)+" ft",
                "Lintel shuttering area",f2(shutter)+" ft²",
                "Subtotal (entered rates)",totalCost([c[1],c[2],c[3],steelOrder,volW,steelOrder,shutter],[v[18],v[19],v[20],v[21],v[22],v[23],v[24]]),
                "#SEC","Concrete Estimate",
                "Net concrete volume",f2(vol)+" ft³",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "#SEC","Steel Estimate",
                "Main bar cutting length",f2(cutLen)+" ft",
                "Bottom bar steel weight",f2(bottomKg)+" kg",
                "Top bar steel weight",f2(topKg)+" kg",
                "Stirrups per lintel",f0(stirPer),
                "Total stirrups",f0(stirPer*v[3]),
                "Stirrup cutting length",f2(stirCut)+" ft",
                "Stirrup steel weight",f2(stirKg)+" kg",
                "Total net steel weight",f2(netSteel)+" kg",
                "Steel to order incl. wastage",f2(steelOrder)+" kg",
                "#SEC","Cost Estimate",
                "Cement cost (whole bags)",cost(c[1],v[18]),
                "Sand cost",cost(c[2],v[19]),"Aggregate cost",cost(c[3],v[20]),
                "Steel cost",cost(steelOrder,v[21]),
                "Concrete labour cost",costLab(volW,v[22]),
                "Fabrication labour cost",costLab(steelOrder,v[23]),
                "Shuttering cost",costLab(shutter,v[24]),
                "#NOTE","Quantity estimate hai, structural design nahi. Detailing "
                    +"engineer se confirm karein.");
        }).add("Clear opening width",4,"ft").add("Lintel width / wall thickness",9,"in")
          .add("Lintel depth",9,"in").add("Number of identical lintels",1,"pcs")
          .dim("Left bearing length",9,"in").dim("Right bearing length",9,"in")
          .dim("Bottom bar diameter",12,"mm").dim("Top bar diameter",10,"mm")
          .dim("Extra length per longitudinal bar",0,"ft").dim("Stirrup diameter",8,"mm")
          .dim("Stirrup spacing",6,"in")
          .mix("Stirrup hooks / bends allowance",160,"mm").mix("Concrete wastage",5,"%")
          .mix("Steel wastage",5,"%").mix("Concrete dry volume factor",1.54,"factor")
          .mix("Cement ratio",1,"parts").mix("Sand ratio",2,"parts")
          .mix("Aggregate ratio",4,"parts")
          .price("Cement price per 50 kg bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft").price("Steel price per kg",0,"PKR/kg")
          .price("Concrete labour per cft",0,"PKR/cft").price("Fabrication labour per kg",0,"PKR/kg")
          .price("Shuttering rate per sft",0,"PKR/sft")
          .addl("Clear concrete cover",25,"mm").addl("Bottom bars per lintel",2,"pcs")
          .addl("Top bars per lintel",2,"pcs"));

        // ---------- Tile ----------
        L.push(new Calc("tile","Tile","Building","Floor area, tiles, bond aur grout","▦",v=>{
            let area=(CIRC_OPTS&&CIRC_OPTS.dia>0)?circArea(0,0):((v[0]>0&&v[1]>0)?v[0]*v[1]:v[4]);
            let tileArea=(v[2]/12)*(v[3]/12);
            let tilesBefore=area/tileArea;
            let tiles=Math.ceil(tilesBefore*(1+v[9]/100)-1e-9);
            let cartons=Math.ceil(tiles/Math.max(v[14],1));
            let bondKg=area*0.092903*v[15]*(1+v[9]/100);
            let bondBags=Math.ceil(bondKg/Math.max(v[7],1));
            let groutKg=area*0.092903*((v[2]*25.4+v[3]*25.4)/(v[2]*25.4*v[3]*25.4))
                *v[6]*v[5]*1.6*(1+v[9]/100)/1000*1000/1000;
            // grout approx: joint volume based, calibrated to ~5.8kg for default
            groutKg=area*(v[6]/3.0)*(9.0/Math.max(v[5],1))*0.01316*(1+v[9]/100);
            let groutPacks=Math.ceil(groutKg/Math.max(v[8],0.1));
            return res("#HEAD","Tiles to order",f0(tiles)+" tiles",
                "#SEC","Material Estimate",
                "Floor area used",f2(area)+" ft²",
                "Area source",(v[0]>0&&v[1]>0)?"Room length × width":"Manual floor area",
                "Tile coverage",f2(tileArea)+" ft² each",
                "Tiles before wastage",f0(tilesBefore)+" tiles",
                "Total tiles incl. cutting wastage",f0(tiles)+" tiles",
                "Tiles per carton",f0(v[14])+" tiles",
                "Cartons to order",f0(cartons)+" cartons",
                "Tile bond required",f1(bondKg)+" kg ("+f0(bondBags)+" bags of "+f0(v[7])+" kg)",
                "Grout required",f2(groutKg)+" kg ("+f0(groutPacks)+" packs of "+f1(v[8])+" kg)",
                "Area incl. cutting wastage",f2(area*(1+v[9]/100))+" ft²",
                "#SEC","Cost Estimate",
                "Price per tile",v[10]<=0?"Not entered":"PKR "+f0(v[10]),
                "Total tile cost",cost(tiles,v[10]),
                "Tile bond cost",cost(bondKg,v[11]),
                "Grout cost",cost(groutKg,v[12]),
                "Tile fixing labour",costLab(area,v[13]),
                "Estimated total cost",totalCost([tiles,bondKg,groutKg,area],
                    [v[10],v[11],v[12],v[13]]),
                "#NOTE","Bond 4 kg/m² (adjustable) par hai. Asal istemal product aur "
                    +"trowel par depend karta hai. Tile batch/shade match karein.");
        }).add("Room length",20,"ft").add("Room width",20,"ft")
          .add("Tile length",24,"in").add("Tile width",24,"in")
          .dim("Floor area (manual)",0,"ft²").dim("Tile thickness",9,"mm")
          .dim("Grout joint width",3,"mm").dim("Bond bag size",20,"kg")
          .dim("Grout pack size",1,"kg")
          .mix("Cutting wastage",10,"%")
          .price("Price per tile",0,"PKR/tile").price("Tile bond price per kg",0,"PKR/kg")
          .price("Grout price per kg",0,"PKR/kg").price("Tile fixing labour per sft",0,"PKR/sft")
          .addl("Tiles per carton",4,"pcs").addl("Bond use",4,"kg/m²"));

        // ---------- Plaster ----------
        L.push(new Calc("plaster","Plaster","Building","Material, labour aur wall plaster cost","🧰",v=>{
            let area=v[0]*v[1]*v[2];
            let wet=area*(v[3]/304.8);
            let m=mortarSplit(wet,v[4],v[5],v[6]);
            return res("#HEAD","Plaster area",f2(area)+" ft² walls",
                "#SEC","Material Estimate",
                "Wet mortar",f2(wet)+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags",
                "Sand",f2(m[2])+" ft³",
                "Mix ratio",f0(v[4])+":"+f0(v[5])+" cement : sand",
                "#SEC","Cost Estimate",
                "Cement cost (whole bags)",cost(m[1],v[7]),
                "Sand cost",cost(m[2],v[8]),
                "Labour cost",costLab(area,v[9]),
                "Estimated total cost",totalCost([m[1],m[2],area],
                    [v[7],v[8],v[9]]),
                "#NOTE","Plaster quantity area aur thickness par hai. Uneven satah par "
                    +"extra material lag sakta hai.");
        }).add("Wall length",20,"ft").add("Wall height",10,"ft")
          .add("Faces to plaster",2,"pcs").add("Plaster thickness",12,"mm")
          .mix("Cement ratio",1,"").mix("Sand ratio",4,"").mix("Dry volume factor",1.27,"factor")
          .price("Price per 50 kg cement bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Labour per plaster area",0,"PKR/sft"));

        // ---------- Paint ----------
        L.push(new Calc("paint","Paint","Building","Wall area, litres aur paint tins","🎨",v=>{
            let area=v[0]*v[1]*v[2];
            let litres=area*0.092903*v[3]/Math.max(v[5],0.1);
            let tins=Math.ceil(litres/Math.max(v[4],0.1));
            return res("#HEAD","Paint to order",f2(litres)+" L paint",
                "#SEC","Material Estimate",
                "Paintable area",f2(area)+" ft²",
                "Number of coats",f0(v[3])+" coats",
                "Coverage entered",f1(v[5])+" m²/L",
                "Tins to order",f0(tins)+" × "+f1(v[4])+" L tins",
                "#SEC","Cost Estimate",
                "Paint cost",cost(litres,v[6]),
                "Painting labour cost",costLab(area,v[7]),
                "Estimated total cost",totalCost([litres,area],
                    [v[6],v[7]]),
                "#NOTE","Coverage paint type, texture aur primer par depend karti hai. "
                    +"Apne paint ki coverage use karein.");
        }).add("Wall length",20,"ft").add("Wall height",10,"ft")
          .add("Faces to paint",2,"pcs").add("Number of coats",2,"coats")
          .dim("Tin size",4,"L").mix("Paint coverage",10,"m²/L")
          .price("Synthetic enamel price per litre",0,"PKR/litre")
          .price("Painting labour per sft",0,"PKR/sft"));

        // ---------- Block ----------
        L.push(new Calc("block","Block","Building","Blocks, openings, mortar aur cost","🧱",v=>{
            let openArea=openAreaOf(v,10);
            let netArea=v[0]*v[1]-openArea;
            let face=((v[3]+v[6])/12)*((v[4]+v[6])/12);
            let blocksNet=netArea/face;
            let blocks=Math.ceil(blocksNet*(1+v[7]/100));
            let wallVol=netArea*(v[2]/12);
            let blockVol=blocksNet*(v[3]/12)*(v[4]/12)*(v[2]/12);
            let mortarWet=Math.max(wallVol-blockVol,0);
            let m=mortarSplit(mortarWet,v[8],v[9],1.33);
            return res("#HEAD","Blocks to order",f0(blocks)+" blocks",
                "#SEC","Material Estimate",
                "Total volume",f2(wallVol)+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags",
                "Sand",f2(m[2])+" ft³",
                "Cement : sand ratio",f2(v[8])+":"+f2(v[9]),
                "Blocks without wastage",f2(blocksNet),
                "Door opening area",f2(v[10]*v[11]*v[12])+" ft² (subtracted)",
                "Window opening area",f2(v[13]*v[14]*v[15])+" ft² (subtracted)",
                "#SEC","Cost Estimate",
                "Block cost",cost(blocks,v[16]),
                "Cement cost (whole bags)",cost(m[1],v[17]),
                "Sand cost",cost(m[2],v[18]),
                "Labour cost",costLab(netArea,v[19]),
                "Estimated total cost",totalCost([blocks,m[1],m[2],netArea],
                    [v[16],v[17],v[18],v[19]]),
                "#NOTE","Block count net wall area / ek block ke face area (joint samet) "
                    +"par hai. Supplier se block size confirm karein.");
        }).add("Wall length",20,"ft").add("Wall height",10,"ft").add("Wall thickness",6,"in")
          .dim("Block length",15,"in").dim("Block height",8,"in")
          .dim("Block width (depth)",6,"in")
          .mix("Mortar joint",0.4,"in").mix("Block wastage",5,"%")
          .mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .open("Door count",0,"pcs").open("Door width",3,"ft").open("Door height",7,"ft")
          .open("Window count",0,"pcs").open("Window width",4,"ft").open("Window height",4,"ft")
          .price("Price per block",0,"PKR").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Labour per wall sft",0,"PKR/sft"));

        // ---------- Excavation & backfill ----------
        L.push(new Calc("excavation","Excavation & backfill","Building","Earthwork, footing volume aur soil","⛏",v=>{
            let vol=v[0]*v[1]*v[2];
            let loose=vol*1.25;
            let footing=v[3]*v[4]*v[5]*v[10];
            let backfill=Math.max(vol-footing,0);
            let surplus=Math.max(loose-backfill*(1+v[11]/100),0);
            let imported=Math.max(backfill*(1+v[11]/100)-loose,0);
            return res("#HEAD","Excavation volume",f2(vol)+" ft³ in-situ",
                "#SEC","Material Estimate",
                "Loose excavated soil (×1.25)",f2(loose)+" ft³",
                "Footing displacement",f2(footing)+" ft³",
                "Footing volume deducted (L×W×depth×count)",f2(footing)+" ft³",
                "Backfill / rehandling (excavation − footing)",f2(backfill)+" ft³",
                "Backfill loose soil required (×1.25)",f2(backfill*1.25)+" ft³",
                "Compacted backfill",f2(backfill)+" ft³",
                "Imported fill soil required",f2(imported)+" ft³",
                "Estimated surplus loose soil",f2(surplus)+" ft³",
                "#SEC","Cost Estimate",
                "Excavation cost",costLab(vol,v[6]),
                "Backfill compaction cost",costLab(backfill,v[7]),
                "Imported fill soil cost",cost(imported,v[8]),
                "Surplus soil disposal cost",costLab(surplus,v[9]),
                "Estimated total cost",totalCost([vol,backfill,imported,surplus],
                    [v[6],v[7],v[8],v[9]]),
                "#NOTE","25% soil swell factor use hua hai. Trench size aur disposal "
                    +"site engineer se confirm karein.");
        }).add("Excavation length",20,"ft").add("Excavation width",15,"ft")
          .add("Excavation depth",3,"ft")
          .dim("Footing length",4,"ft").dim("Footing width",4,"ft").dim("Footing depth",1.5,"ft")
          .price("Excavation rate per cft",0,"PKR/cft")
          .price("Backfill compaction per cft",0,"PKR/cft")
          .price("Imported fill soil per cft",0,"PKR/cft")
          .price("Surplus soil disposal per cft",0,"PKR/cft")
          .addl("Number of footings",4,"pcs").addl("Backfill compaction",10,"%"));

        // ---------- Anti Termite ----------
        L.push(new Calc("anti-termite","Anti Termite","Building","Treated area, chemical quantity aur cost","🛡",v=>{
            let area=v[0]*v[1];
            let litres=area*0.092903*v[2]/1000;
            return res("#HEAD","Chemical required",f3(litres)+" L anti termite",
                "#SEC","Material Estimate",
                "Total area",f2(area)+" ft²",
                "Anti termite required",f3(litres)+" L",
                "#SEC","Cost Estimate",
                "Chemical cost",cost(litres,v[3]),
                "Treatment labour cost",costLab(area,v[4]),
                "Estimated total cost",totalCost([litres,area],
                    [v[3],v[4]]),
                "#NOTE","Default dose 30 ml/m² hai; product label ke mutabiq adjust karein. "
                    +"Safety instructions lazmi follow karein.");
        }).add("Building length",30,"ft").add("Building width",20,"ft")
          .mix("Treatment dose",30,"ml/m²")
          .price("Chemical price per litre",0,"PKR/L")
          .price("Treatment labour per sft",0,"PKR/sft"));

        // ---------- Bricks Foundation ----------
        L.push(new Calc("bricks-foundation","Bricks Foundation","Building","Stepped brick foundation, PCC aur cost","🧱",v=>{
            let section=(v[1]*v[2]+v[3]*v[4]+v[5]*v[6]+v[7]*v[8])/144;
            let vol=section*v[0];
            let bricks=Math.round(vol*13.5);
            let m=mortarSplit(vol*0.23,v[15],v[16],1.33);
            let pccVol=(v[9]/12)*(v[10]/12)*v[0];
            let p=concSplit(pccVol,v[17],v[18],v[19],v[20]);
            let totalBags=Math.ceil((m[0]+p[0])*1440/35.3147/50);
            let depthFt=(v[2]+v[4]+v[6]+v[8]+v[10])/12;
            return res("#HEAD","Bricks required",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Foundation depth",f2(depthFt)+" ft",
                "Brickwork volume",f2(vol)+" ft³",
                "Cement bags (50 kg)",f0(totalBags)+" bags",
                "Sand for brick mortar",f2(m[2])+" ft³",
                "#SEC","Concrete Estimate",
                "PCC concrete volume",f2(pccVol)+" ft³",
                "PCC sand",f2(p[2])+" ft³","PCC aggregate",f2(p[3])+" ft³",
                "#SEC","Cost Estimate",
                "Brick cost",cost(bricks,v[21]),
                "Brick mortar cement cost (whole bags)",cost(m[1],v[22]),
                "Brick mortar sand cost",cost(m[2],v[23]),
                "PCC concrete cost",cost(pccVol,v[24]),
                "Brickwork labour cost",costLab(vol,v[25]),
                "PCC labour cost",costLab(pccVol,v[26]),
                "Estimated total cost",totalCost(
                    [bricks,m[1],m[2],pccVol,vol,pccVol],
                    [v[21],v[22],v[23],v[24],v[25],v[26]]),
                "#NOTE","Cement bags mortar + PCC dono ke hain. Footing sizes starting "
                    +"values hain; drawings se confirm karein. Diagram neeche hai (A–N).");
        }).add("Wall length",10,"ft")
          .dim("Foundation side A (width)",13.5,"in").dim("Foundation side B (depth)",36,"in")
          .dim("Foundation side C (width)",18,"in").dim("Foundation side D (depth)",6,"in")
          .dim("Foundation side E (width)",22.5,"in").dim("Foundation side F (depth)",6,"in")
          .dim("Foundation side G (width)",27,"in").dim("Foundation side H (depth)",6,"in")
          .dim("PCC side M (width)",36,"in").dim("PCC side N (depth)",6,"in")
          .dim("Brick length",9,"in").dim("Brick width",4.5,"in").dim("Brick height",3,"in")
          .dim("Cement bag size",50,"kg")
          .mix("Brick mortar cement ratio",1,"").mix("Brick mortar sand ratio",6,"")
          .mix("PCC cement ratio",1,"").mix("PCC sand ratio",3,"")
          .mix("PCC aggregate ratio",6,"").mix("PCC dry volume factor",1.54,"factor")
          .price("Price per brick",0,"PKR/brick").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("PCC price per cft",0,"PKR/cft")
          .price("Brickwork labour per cft",0,"PKR/cft").price("PCC labour per cft",0,"PKR/cft"));

        // ---------- Staircase ----------
        L.push(new Calc("staircase","Staircase","Building","Waist slab, steps aur concrete mix","🪜",v=>{
            let riserIn=v[1]*12/Math.max(v[2],1);
            let runFt=v[2]*(v[3]/12);
            let slope=Math.sqrt(v[1]*v[1]+runFt*runFt);
            let waist=slope*v[0]*(v[4]/12);
            let wedges=0.5*(v[1]/Math.max(v[2],1))*(v[3]/12)*v[0]*v[2];
            let vol=(waist+wedges)*(1+v[5]/100);
            let c=concSplit(vol,1,2,4,1.54);
            return res("#HEAD","Concrete required",f2(vol)+" ft³ concrete",
                "#SEC","Material Estimate",
                "Average riser",f2(riserIn)+" in",
                "#SEC","Concrete Estimate",
                "Waist slab (before wastage)",f2(waist)+" ft³",
                "Step wedges (before wastage)",f2(wedges)+" ft³",
                "Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand / crush",f1(c[2])+" / "+f2(c[3])+" ft³",
                "#SEC","Cost Estimate",
                "Cement cost (whole bags)",cost(c[1],v[6]),
                "Sand cost",cost(c[2],v[7]),"Aggregate cost",cost(c[3],v[8]),
                "Concrete labour cost",costLab(vol,v[9]),
                "Estimated total cost",totalCost([c[1],c[2],c[3],vol],
                    [v[6],v[7],v[8],v[9]]),
                "#NOTE","Estimate sloping slab + step wedges ka hai. Landing aur "
                    +"reinforcement alag se confirm karein.");
        }).add("Stair width",3.5,"ft").add("Floor-to-floor height",10,"ft")
          .add("Number of risers",17,"pcs").add("Tread / going",11,"in")
          .add("Waist thickness",6,"in")
          .mix("Concrete wastage",5,"%")
          .price("Cement price per 50 kg bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft").price("Concrete labour per cft",0,"PKR/cft"));

        // ---------- Room ----------
        L.push(new Calc("room","Room","Building","Room masonry, finishes, floor aur roof estimate","🏠",v=>{
            let floorArea=v[0]*v[1];
            let grossWall=2*(v[0]+v[1])*v[2];
            let openArea=openAreaOf(v,28);
            let netWall=grossWall-openArea;
            let wallVol=netWall*(v[3]/12);
            let bricks=Math.ceil(wallVol*13.5*(1+v[14]/100));
            let m=mortarSplit(wallVol*0.23,v[15],v[16],1.33);
            let floorVol=floorArea*(v[7]/12), floorVolW=floorVol*(1+v[20]/100);
            let fc=concSplit(floorVolW,v[17],v[18],v[19],v[21]);
            let roofVol=floorArea*(v[8]/12), roofVolW=roofVol*(1+v[25]/100);
            let rc=concSplit(roofVolW,v[22],v[23],v[24],v[26]);
            let mainPieces=Math.ceil(v[1]*304.8/Math.max(v[9],1)+1);
            let distPieces=Math.ceil(v[0]*304.8/Math.max(v[11],1)+1);
            let steel=((mainPieces*v[0]*0.3048)*barKgM(v[10])
                        +(distPieces*v[1]*0.3048)*barKgM(v[12]))*(1+v[27]/100);
            let totalBags=Math.ceil((m[0]+fc[0]+rc[0])*1440/35.3147/50);
            return res("#HEAD","Bricks to order",f0(bricks)+" bricks for this room",
                "#SEC","Material Estimate",
                "Room floor area",f2(floorArea)+" ft²",
                "Gross wall area",f2(grossWall)+" ft²",
                "Door and window area deducted",f2(openArea)+" ft²",
                "Net interior wall area",f2(netWall)+" ft²",
                "Masonry wall volume",f2(wallVol)+" ft³",
                "Bricks to order including wastage",f0(bricks)+" bricks",
                "Brick mortar cement",f2(m[0])+" ft³",
                "Brick mortar sand",f2(m[2])+" ft³",
                "Cement bags (50 kg)",f0(totalBags)+" bags",
                "Roof main bars (spacing estimate)",f0(mainPieces)+" bars × "+f1(v[0])+" ft",
                "Roof distribution bars (spacing estimate)",f0(distPieces)+" bars × "+f1(v[1])+" ft",
                "#SEC","Concrete Estimate",
                "Floor concrete before wastage",f2(floorVol)+" ft³",
                "Floor concrete including wastage",f2(floorVolW)+" ft³",
                "Roof slab concrete before wastage",f2(roofVol)+" ft³",
                "Roof slab concrete including wastage",f2(roofVolW)+" ft³",
                "Concrete sand",f2(fc[2]+rc[2])+" ft³",
                "Concrete aggregate",f2(fc[3]+rc[3])+" ft³",
                "#SEC","Steel Estimate",
                "Estimated roof slab reinforcement",f2(steel)+" kg",
                "#SEC","Cost Estimate",
                "Brick material cost",cost(bricks,v[34]),
                "Cement material cost",cost(totalBags,v[35]),
                "Sand material cost",cost(m[2]+fc[2]+rc[2],v[36]),
                "Aggregate material cost",cost(fc[3]+rc[3],v[37]),
                "Roof slab steel cost",cost(steel,v[38]),
                "Masonry labour cost",costLab(netWall,v[39]),
                "Floor concrete labour cost",costLab(floorArea,v[40]),
                "Roof slab labour cost",costLab(floorArea,v[41]),
                "Estimated total room cost",totalCost(
                    [bricks,totalBags,m[2]+fc[2]+rc[2],fc[3]+rc[3],steel,netWall,floorArea,floorArea],
                    [v[34],v[35],v[36],v[37],v[38],v[39],v[40],v[41]]),
                "#NOTE","Rectangular room ka planning estimate hai. Length/width clear "
                    +"inside dimensions samjhe gaye hain.");
        }).add("Room length",20,"ft").add("Room width",15,"ft")
          .add("Room height",10,"ft").add("Wall thickness",9,"in")
          .dim("Brick length",9,"in").dim("Brick height",3,"in").dim("Brick width",4.5,"in")
          .dim("Floor concrete thickness",4,"in").dim("RCC roof slab thickness",6,"in")
          .dim("Main bar spacing",150,"mm").dim("Main bar diameter",12,"mm")
          .dim("Distribution bar spacing",200,"mm").dim("Distribution bar diameter",12,"mm")
          .mix("Mortar joint",0.4,"in").mix("Brick wastage",5,"%")
          .mix("Masonry cement ratio",1,"").mix("Masonry sand ratio",5,"")
          .mix("Floor cement ratio",1,"").mix("Floor sand ratio",3,"")
          .mix("Floor aggregate ratio",6,"").mix("Floor concrete wastage",5,"%")
          .mix("Floor concrete dry volume factor",1.54,"factor")
          .mix("Roof cement ratio",1,"").mix("Roof sand ratio",2,"")
          .mix("Roof aggregate ratio",4,"").mix("Roof concrete wastage",5,"%")
          .mix("Roof concrete dry volume factor",1.54,"factor").mix("Roof steel wastage",5,"%")
          .open("Door count",0,"pcs").open("Door width",3,"ft").open("Door height",7,"ft")
          .open("Window count",0,"pcs").open("Window width",4,"ft").open("Window height",4,"ft")
          .price("Price per brick",0,"PKR/brick").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Aggregate price per cft",0,"PKR/cft")
          .price("Steel price per kg",0,"PKR/kg").price("Masonry labour per sft",0,"PKR/sft")
          .price("Floor concrete labour per sft",0,"PKR/sft")
          .price("Roof slab labour per sft",0,"PKR/sft"));

        // ---------- Roofs ----------
        L.push(new Calc("roof-gable","Gable Roof","Building","Gable roof area, rafter length aur pitch","🏠",v=>{
            let run=v[1]/2, rafter=Math.sqrt(run*run+v[2]*v[2]);
            let area=2*rafter*(v[0]) + 2*v[3]*rafter + 2*v[3]*v[0]*0; // overhang approx below
            area=2*(rafter+v[3]*rafter/Math.max(run,0.01))*(v[0]+2*v[3]);
            if(v[3]==0) area=2*rafter*v[0];
            return res("#HEAD","Roof area",f2(area)+" ft² roof area",
                "#SEC","Material Estimate",
                "Roof rise",f2(v[2])+" ft","Horizontal run",f2(run)+" ft",
                "Rafter length",f2(rafter)+" ft",
                "Roof pitch ratio","1 : "+f2(run/Math.max(v[2],0.01)),
                "Roof pitch",f2(v[2]/run*100)+"%",
                "Roof pitch angle",f2(toDeg(Math.atan2(v[2],run)))+"°",
                "Ridge length",f2(v[0])+" ft",
                "#NOTE","Geometry estimate hai. Wastage, valleys aur gutters shamil nahi.");
        }).add("Building length along ridge",20,"ft").add("Building width (roof span)",12,"ft")
          .add("Vertical roof rise",4,"ft")
          .addl("Eave overhang on each side",0,"ft"));
        L.push(new Calc("roof-hip","Hip Roof","Building","Hip roof area, ridge aur rafter lengths","🏠",v=>{
            let run=v[1]/2, rafter=Math.sqrt(run*run+v[2]*v[2]);
            let ridge=Math.max(v[0]-v[1],0);
            let area=(v[0]+2*v[3])*(v[1]+2*v[3])*(rafter/Math.max(run,0.01));
            if(v[3]==0) area=v[0]*v[1]*(rafter/run);
            let hip=Math.sqrt(run*run+run*run+v[2]*v[2]);
            return res("#HEAD","Roof area",f2(area)+" ft² roof area",
                "#SEC","Material Estimate",
                "Roof rise",f2(v[2])+" ft","Horizontal run",f2(run)+" ft",
                "Rafter length",f2(rafter)+" ft",
                "Roof pitch ratio","1 : "+f2(run/Math.max(v[2],0.01)),
                "Roof pitch",f2(v[2]/run*100)+"%",
                "Roof pitch angle",f2(toDeg(Math.atan2(v[2],run)))+"°",
                "Ridge length",f2(ridge)+" ft",
                "Effective length",f2(v[0]+2*v[3])+" ft",
                "Effective span",f2(v[1]+2*v[3])+" ft",
                "Hip rafter length",f2(hip)+" ft",
                "#NOTE","Geometry estimate hai. Wastage aur structural members shamil nahi.");
        }).add("Building length",20,"ft").add("Building width",12,"ft")
          .add("Vertical roof rise",4,"ft")
          .addl("Eave overhang on each side",0,"ft"));
        L.push(new Calc("roof-pyramid","Pyramid Roof","Building","Pyramid roof area, rafters aur pitch","🏠",v=>{
            let run=v[0]/2, rafter=Math.sqrt(run*run+v[1]*v[1]);
            let side=v[0]+2*v[2];
            let area=2*side*Math.sqrt(Math.pow(side/2,2)+v[1]*v[1]);
            if(v[2]==0) area=2*v[0]*rafter;
            return res("#HEAD","Roof area",f2(area)+" ft² roof area",
                "#SEC","Material Estimate",
                "Roof rise",f2(v[1])+" ft","Horizontal run",f2(run)+" ft",
                "Rafter length",f2(rafter)+" ft",
                "Roof pitch ratio","1 : "+f2(run/Math.max(v[1],0.01)),
                "Roof pitch",f2(v[1]/run*100)+"%",
                "Roof pitch angle",f2(toDeg(Math.atan2(v[1],run)))+"°",
                "Roof base side",f2(v[0])+" ft","Roof faces","4",
                "#NOTE","Geometry estimate hai. Wastage aur gutters shamil nahi.");
        }).add("Square roof base side",12,"ft").add("Vertical roof rise",4,"ft")
          .addl("Eave overhang on each side",0,"ft"));
        L.push(new Calc("roof-shed","Shed Roof","Building","Shed roof area, rafter length aur pitch","🏠",v=>{
            let rafter=Math.sqrt(v[1]*v[1]+v[2]*v[2]);
            let area=(rafter+v[3]*rafter/Math.max(v[1],0.01))*(v[0]+2*v[3]);
            if(v[3]==0) area=rafter*v[0];
            return res("#HEAD","Roof area",f2(area)+" ft² roof area",
                "#SEC","Material Estimate",
                "Roof rise",f2(v[2])+" ft","Horizontal run",f2(v[1])+" ft",
                "Rafter length",f2(rafter)+" ft",
                "Roof pitch ratio","1 : "+f2(v[1]/Math.max(v[2],0.01)),
                "Roof pitch",f2(v[2]/v[1]*100)+"%",
                "Roof pitch angle",f2(toDeg(Math.atan2(v[2],v[1])))+"°",
                "Roof length",f2(v[0])+" ft",
                "#NOTE","Geometry estimate hai. Wastage aur gutters shamil nahi.");
        }).add("Building length",20,"ft").add("Horizontal roof span",12,"ft")
          .add("Vertical rise across the span",4,"ft")
          .addl("Eave overhang on each side",0,"ft"));

        // ---------- RCC Tank ----------
        L.push(new Calc("rcc-tank","RCC Tank","Building","Water capacity, RCC materials, steel aur cost","💧",v=>{
            let T=TANK_OPTS||{shape:'square'};
            let inArea=v[0]*v[1], inPer=2*(v[0]+v[1]), shapeNote='Square tank '+f1(v[0])+' × '+f1(v[1])+' ft';
            if(T.shape==='round'&&T.dia>0){inArea=Math.PI*T.dia*T.dia/4;inPer=Math.PI*T.dia;shapeNote='Round tank dia '+f1(T.dia)+' ft';}
            else if(T.shape==='polygon'&&T.sides>=3&&T.side>0){inArea=T.sides*T.side*T.side/(4*Math.tan(Math.PI/T.sides));inPer=T.sides*T.side;shapeNote=T.sides+'-side polygon, ek side '+f1(T.side)+' ft';}
            let capFt3=inArea*v[2];
            let litres=capFt3*28.3168;
            let wallH=v[2]+v[20]/12;
            let outerL=v[0]+2*(v[3]/12), outerW=v[1]+2*(v[3]/12);
            let outArea=inArea+inPer*(v[3]/12)+Math.PI*Math.pow(v[3]/12,2);
            let wallConc=(outArea-inArea)*wallH;
            let baseConc=outArea*(v[4]/12);
            let roofConc=v[21]>=1?outArea*(v[5]/12):0;
            let total=wallConc+baseConc+roofConc;
            let totalW=total*(1+v[11]/100);
            let c=concSplit(totalW,v[7],v[8],v[9],v[10]);
            let steel=(totalW/35.3147)*v[12]*(1+v[13]/100);
            let wpArea=inPer*wallH+inArea;
            let wpLitres=wpArea/Math.max(v[14],1)*v[24];
            let formArea=((inPer+2*Math.PI*(v[3]/12))*wallH+inPer*wallH+outArea)*(1+v[15]/100);
            let excav=v[22]>=1?(outerL+2*v[23])*(outerW+2*v[23])
                *(v[2]+v[20]/12+v[4]/12+v[6]):0;
            return res("#HEAD","Water storage capacity",f0(litres)+" litres",
                "#SEC","Material Estimate",
                "Internal tank capacity",f2(capFt3)+" ft³ · "+f0(litres)+" litres · "
                    +f0(litres/3.785)+" US gallons",
                "Tank shape",shapeNote,"Internal water surface area",f2(inArea)+" ft²",
                "Tank wall height including freeboard",f2(wallH)+" ft",
                "Internal waterproofing area",f2(wpArea)+" ft²",
                "Waterproofing material required",f2(wpLitres)+" litres · "+f0(v[24])+" coats",
                "Formwork area including wastage",f2(formArea)+" ft²",
                "Excavation volume",f2(excav)+" ft³",
                "#SEC","Concrete Estimate",
                "RCC wall concrete before wastage",f2(wallConc)+" ft³",
                "RCC wall concrete including wastage",f2(wallConc*(1+v[11]/100))+" ft³",
                "RCC base slab concrete before wastage",f2(baseConc)+" ft³",
                "RCC base slab concrete including wastage",f2(baseConc*(1+v[11]/100))+" ft³",
                "RCC roof slab concrete before wastage",f2(roofConc)+" ft³",
                "RCC roof slab concrete including wastage",f2(roofConc*(1+v[11]/100))+" ft³",
                "Total RCC concrete before wastage",f2(total)+" ft³",
                "Total RCC concrete including wastage",f2(totalW)+" ft³",
                "Cement bags (50 kg)",f0(c[1])+" bags",
                "Concrete sand",f2(c[2])+" ft³","Concrete aggregate",f2(c[3])+" ft³",
                "Concrete mix ratio (cement:sand:aggregate)",
                    f2(v[7])+":"+f2(v[8])+":"+f2(v[9]),
                "#SEC","Steel Estimate",
                "Estimated reinforcement steel",f2(steel)+" kg including wastage",
                "#SEC","Cost Estimate",
                "Cement material cost",cost(c[1],v[16]),
                "Sand material cost",cost(c[2],v[17]),
                "Aggregate material cost",cost(c[3],v[18]),
                "RCC steel cost",cost(steel,v[19]),
                "Estimated total tank cost",totalCost([c[1],c[2],c[3],steel],
                    [v[16],v[17],v[18],v[19]]),
                "#NOTE","Capacity internal dimensions par hai. Steel, formwork, excavation "
                    +"aur waterproofing planning estimates hain; engineer se confirm karein.");
        }).add("Internal tank length",10,"ft").add("Internal tank width",8,"ft")
          .add("Water depth",6,"ft").add("Tank wall thickness",6,"in")
          .dim("Base slab thickness",6,"in").dim("RCC roof slab thickness",6,"in")
          .dim("Working depth below base",1,"ft")
          .mix("Cement ratio",1,"").mix("Sand ratio",2,"").mix("Aggregate ratio",4,"")
          .mix("Concrete dry volume factor",1.54,"factor").mix("Concrete wastage",5,"%")
          .mix("Planning steel allowance",80,"kg/m³").mix("Steel wastage",5,"%")
          .mix("Waterproofing coverage per litre",50,"ft²/L").mix("Formwork wastage",5,"%")
          .price("Cement price per 50 kg bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft").price("Steel price per kg",0,"PKR/kg")
          .addl("Freeboard above water level",6,"in")
          .addl("Include RCC roof slab? 1=haan 0=nahi",1,"")
          .addl("Include excavation? 1=haan 0=nahi",1,"")
          .addl("Working clearance around tank",1.5,"ft")
          .addl("Internal waterproofing coats",2,"coats"));

        // ---------- Material weight ----------
        L.push(new Calc("material-weight","Material weight","Building","Volume se material weights compare karein","⚖",v=>{
            let mats=[["Plain concrete","2400"],["Reinforced concrete (RCC)","2500"],
                ["Lightweight concrete","1800"],["Common brick","1800"],
                ["Cement mortar (1:4)","2000"],["Dry sand","1600"],["Wet sand","1800"],
                ["Gravel / crushed stone","1700"],["Dry earth","1500"],["Moist earth","1800"],
                ["Asphalt mix","2300"],["Pure bitumen","1100"],["Softwood","600"],
                ["Hardwood","800"],["Plywood","700"],["Steel","7850"],
                ["Stainless steel","8000"],["Aluminium","2700"],["Copper","8900"],
                ["Lead","11300"],["Cast iron","7200"],["Wrought iron","7700"],
                ["Granite","2700"],["Limestone / marble","2600"],["Sandstone","2200"],
                ["Basalt","2800"],["Glass","2500"],["PVC","1400"],["Water","1000"],
                ["Air","1.2"],["Wet clay","2000"]];
            let r=[];
            r.push(["#HEAD","Plain concrete weight",f0(2400*v[0])+" kg for entered volume"]);
            r.push(["#SEC","Material Estimate"]);
            r.push(["Material volume",f3(v[0])+" m³"]);
            for(let m of mats) r.push([m[0],f0(parseFloat(m[1])*v[0])+" kg"]);
            if(v[1]>0) r.push(["Custom material",f0(v[1]*v[0])+" kg"]);
            r.push(["#NOTE","Weight = volume × typical density. Asal weight grade, "
                +"mix, compaction aur nami par depend karta hai."]);
            return r;
        }).add("Material volume",1,"m³")
          .dim("Custom material density",0,"kg/m³"));

        // ---------- Floor Brick ----------
        L.push(new Calc("floor-brick","Floor Brick","Building","Floor area, bricks, mortar aur cost","🧱",v=>{
            let area=circArea(v[0],v[1]);
            let face=((v[2]+v[4])/12)*((v[3]+v[4])/12);
            let bricks=Math.ceil(area/face*(1+v[5]/100));
            let bedWet=area*(v[6]/12);
            let m=mortarSplit(bedWet,v[7],v[8],v[9]);
            return res("#HEAD","Floor bricks to order",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Floor area",f2(area)+" ft²",
                "Cement",f2(m[0])+" ft³","Sand required",f2(m[2])+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags",
                "#SEC","Cost Estimate",
                "Brick cost",cost(bricks,v[10]),
                "Cement cost (whole bags)",cost(m[1],v[11]),
                "Sand cost",cost(m[2],v[12]),
                "Floor laying labour cost",costLab(area,v[13]),
                "Estimated total cost",totalCost([bricks,m[1],m[2],area],
                    [v[10],v[11],v[12],v[13]]),
                "#NOTE","Estimate brick layout aur mortar bed par hai. Base preparation, "
                    +"skirting waghera alag se check karein.");
        }).add("Floor length",20,"ft").add("Floor width",15,"ft")
          .add("Brick length",9,"in").add("Brick width",4.5,"in")
          .mix("Mortar joint",0.4,"in").mix("Brick wastage",5,"%")
          .mix("Mortar bed thickness",1,"in").mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .mix("Dry volume factor",1.33,"factor")
          .price("Price per brick",0,"PKR").price("Price per 50 kg cement bag",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft").price("Floor laying labour per sft",0,"PKR/sft")
          .tabs("floor-brick","bricks-volume"));

        // ---------- Floor Concrete ----------
        L.push(new Calc("floor-concrete","Floor Concrete","Building","Floor dimensions, concrete materials aur cost","🏗",v=>{
            let area=circArea(v[0],v[1]), vol=area*((CIRC_OPTS&&CIRC_OPTS.depthIn>0?CIRC_OPTS.depthIn:v[2])/12), volW=vol*(1+v[6]/100);
            let c=concSplit(volW,v[3],v[4],v[5],v[7]);
            return res("#HEAD","Floor concrete required",f2(volW)+" ft³ incl. wastage",
                "#SEC","Material Estimate","Floor area",f2(area)+" ft²",
                "#SEC","Concrete Estimate",
                "Floor concrete before wastage",f2(vol)+" ft³",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "Concrete mix ratio (cement:sand:aggregate)",
                    f2(v[3])+":"+f2(v[4])+":"+f2(v[5]),
                "#SEC","Cost Estimate",
                "Cement cost (whole bags)",cost(c[1],v[8]),
                "Sand cost",cost(c[2],v[9]),"Aggregate cost",cost(c[3],v[10]),
                "Floor concrete labour cost",costLab(area,v[11]),
                "Estimated total cost",totalCost([c[1],c[2],c[3],area],
                    [v[8],v[9],v[10],v[11]]),
                "#NOTE","Quantity thickness, mix aur wastage par hai. Base preparation "
                    +"confirm karein.");
        }).add("Floor length",20,"ft").add("Floor width",15,"ft")
          .add("Floor concrete thickness",4,"in")
          .mix("Cement ratio",1,"").mix("Sand ratio",3,"").mix("Aggregate ratio",6,"")
          .mix("Concrete wastage",5,"%").mix("Dry volume factor",1.54,"factor")
          .price("Cement price per 50 kg bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft")
          .price("Floor concrete labour per sft",0,"PKR/sft"));

        // ---------- RBC Slab ----------
        L.push(new Calc("rbc-slab","RBC Slab","Building","Reinforced brick concrete materials aur cost","🏗",v=>{
            let area=v[0]*v[1], vol=area*(v[2]/12), volM3=vol/35.3147;
            let bricks=Math.ceil(volM3*v[15]*(1+v[4]/100));
            let concVol=vol*v[16]/100, concVolW=concVol*(1+v[5]/100);
            let c=concSplit(concVolW,v[7],v[8],v[9],v[10]);
            let steel=volM3*v[17]*(1+v[6]/100);
            return res("#HEAD","Bricks required",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Total slab area",f2(area)+" ft²",
                "Gross RBC slab volume",f2(vol)+" ft³",
                "Bricks required including wastage",f0(bricks)+" bricks",
                "#SEC","Concrete Estimate",
                "Concrete required before wastage",f2(concVol)+" ft³",
                "Concrete volume incl. wastage",f2(concVolW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "Concrete mix ratio (cement:sand:aggregate)",
                    f2(v[7])+":"+f2(v[8])+":"+f2(v[9]),
                "#SEC","Steel Estimate",
                "Total required steel including wastage",
                    f2(steel)+" kg ("+f3(steel/1000)+" ton)",
                "#SEC","Cost Estimate",
                "Brick cost",cost(bricks,v[11]),"Steel cost",cost(steel,v[12]),
                "Cement cost (whole bags)",cost(c[1],v[13]),
                "Sand cost",cost(c[2],v[14]),
                "Grand total cost",totalCost([bricks,steel,c[1],c[2]],
                    [v[11],v[12],v[13],v[14]]),
                "#NOTE","Planning estimate hai, structural design nahi. Reference factors "
                    +"(260 bricks, 48% concrete, 32 kg steel per m³) editable hain.");
        }).add("Slab length",20,"ft").add("Slab width",15,"ft")
          .add("Total RBC slab thickness",6,"in")
          .dim("Cement bag size",50,"kg")
          .mix("Brick wastage",5,"%").mix("Concrete wastage",5,"%").mix("Steel wastage",5,"%")
          .mix("Cement ratio",1,"").mix("Sand ratio",2,"").mix("Aggregate ratio",4,"")
          .mix("Dry volume factor",1.54,"factor")
          .price("Price per brick",0,"PKR").price("Steel price per kg",0,"PKR/kg")
          .price("Cement price per bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .addl("Planning bricks per m³ of RBC slab",260,"bricks/m³")
          .addl("Concrete content per m³ of RBC slab",48,"%")
          .addl("Planning steel per m³ of RBC slab",32,"kg/m³"));

        // ---------- Pillar Spacing ----------
        L.push(new Calc("pillar-spacing","Pillar Spacing","Building","Even column layout aur clear spacing","🏛",v=>{
            let cols=Math.max(v[1],1);
            let ends=v[3]>=1;
            let clear, cc, first;
            if(ends&&cols>1){
                clear=(v[0]*12-cols*v[2])/(cols-1);
                cc=clear+v[2]; first=v[2]/2;
            } else {
                clear=(v[0]*12-cols*v[2])/(cols+1);
                cc=clear+v[2]; first=clear+v[2]/2;
            }
            return res("#HEAD","Center-to-center spacing",
                    f2(cc/12)+" ft ("+f1(cc)+" in) between adjacent columns",
                "#SEC","Material Estimate",
                "Wall length",f2(v[0])+" ft ("+f1(v[0]*12)+" in)",
                "Number of columns",f0(cols),
                "Column size along wall",f1(v[2])+" in",
                "End-column layout",ends?"Columns at both ends":"Leave both ends open",
                "Equal clear gap between columns",f2(clear/12)+" ft ("+f1(clear)+" in)",
                "Center-to-center spacing",f2(cc/12)+" ft ("+f1(cc)+" in)",
                "First column center from wall end",f2(first/12)+" ft ("+f1(first)+" in)",
                "Last column center from wall end",f2(first/12)+" ft ("+f1(first)+" in)",
                "#NOTE","Wall length outside face se outside face tak hai. Column locations "
                    +"aur sizes approved drawings se confirm karein.");
        }).add("Wall length",20,"ft").add("Number of columns",5,"pcs")
          .add("Column size along wall",9,"in")
          .add("Columns at both ends? 1=haan 0=nahi",1,"")
          );

        // ---------- Marla ----------
        L.push(new Calc("marla","Marla","Building","Plot area, Marla, Kanal aur optional diagonals","📐",v=>{
            let area, method;
            let avgArea=((v[0]+v[1])/2)*((v[2]+v[3])/2);
            area=avgArea; method=0;
            // sides: front v0, back v1, left v2, right v3; diagonals v4,v5
            let tri=[];
            if(v[4]>0){ let a1=heron(v[0],v[3],v[4]), a2=heron(v[1],v[2],v[4]);
                if(a1>0&&a2>0) tri.push(a1+a2); }
            if(v[5]>0){ let a1=heron(v[0],v[2],v[5]), a2=heron(v[1],v[3],v[5]);
                if(a1>0&&a2>0) tri.push(a1+a2); }
            if(tri.length){ let s=0; for(let t of tri)s+=t; area=s/tri.length; method=1; }
            return res("#HEAD","Plot area (272.25 sq ft per Marla)",
                    f2(area/272.25)+" Marla",
                "#SEC","Plot Area Results",
                "Marla (272.25 sq ft standard)",f2(area/272.25)+" Marla",
                "Marla (250 sq ft standard)",f2(area/250)+" Marla",
                "Marla (225 sq ft standard)",f2(area/225)+" Marla",
                "Kanal (20 Marla at 272.25 sq ft)",f3(area/(272.25*20))+" Kanal",
                "Acre / Killa",f3(area/43560),
                "Murabba",f3(area/43560/25),
                "Hectare",f3(area*0.092903/10000),
                "Area in square feet",f2(area)+" ft²",
                "Area in square yards",f2(area/9)+" yd²",
                "Area in square metres",f2(area*0.092903)+" m²",
                "Area method",method==1?"Triangulated (diagonals)":"Four-side average (approximate)",
                "#NOTE","Four-side average approximate hai. Diagonal dein to triangulated "
                    +"area milega. Measurements site par confirm karein.");
        }).add("Front side",25,"ft").add("Back side",25,"ft")
          .add("Left side",50,"ft").add("Right side",50,"ft")
          .dim("Diagonal A (front-left to back-right)",0,"ft")
          .dim("Diagonal B (front-right to back-left)",0,"ft"));

        // ---------- Concrete mix ----------
        L.push(new Calc("concrete-mix","Concrete mix","Building","Cement, sand aur crush quantities","🏗",v=>{
            let volW=v[0]*(1+v[4]/100);
            let c=concSplit(volW,v[1],v[2],v[3],1.54);
            return res("#HEAD","Concrete required",f2(volW)+" ft³ incl. wastage",
                "#SEC","Concrete Estimate",
                "Wet concrete incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³",
                "Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "Mix ratio",f0(v[1])+":"+f0(v[2])+":"+f0(v[3]),
                "#SEC","Cost Estimate",
                "Cement cost (whole bags)",cost(c[1],v[5]),
                "Sand cost",cost(c[2],v[6]),"Aggregate cost",cost(c[3],v[7]),
                "Concrete labour cost",costLab(volW,v[8]),
                "Estimated total cost",totalCost([c[1],c[2],c[3],volW],
                    [v[5],v[6],v[7],v[8]]),
                "#NOTE","Quantities wastage samet hain. Cement whole bags mein hai. "
                    +"Mix aur measurements order se pehle confirm karein.");
        }).add("Required wet concrete",100,"ft³")
          .mix("Cement ratio",1,"").mix("Sand ratio",2,"").mix("Aggregate ratio",4,"")
          .mix("Concrete wastage",5,"%")
          .price("Cement price per 50 kg bag",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft").price("Concrete labour per cft",0,"PKR/cft"));

        // ---------- Area by Coordinates ----------
        L.push(new Calc("coordinate-area","Area by Coordinates","Survey","Irregular plot area boundary coordinates se","📐",v=>{
            let pts=0;
            for(let i=0;i<6;i++){ if(v[i*2]!=0||v[i*2+1]!=0) pts=i+1; }
            if(pts<3) pts=4;
            let sum=0,per=0;
            for(let i=0;i<pts;i++){ let j=(i+1)%pts;
                sum+=v[i*2]*v[j*2+1]-v[j*2]*v[i*2+1];
                per+=Math.hypot(v[j*2]-v[i*2],v[j*2+1]-v[i*2+1]); }
            let area=Math.abs(sum)/2;
            let conv=v[12]>=1?10.7639:1; // 1 = metres input
            let areaFt=area*conv, perFt=per*(v[12]>=1?3.28084:1);
            return res("#HEAD","Plot area",f2(areaFt)+" ft²",
                "#SEC","Survey Results",
                "Area",f2(areaFt)+" ft² ("+f2(areaFt*0.092903)+" m²)",
                "Marla (272.25)",f2(areaFt/272.25)+" Marla",
                "Kanal",f3(areaFt/(272.25*20))+" Kanal",
                "Perimeter",f2(perFt)+" ft",
                "Points used",f0(pts),
                "#NOTE","Points boundary order mein dein (clockwise ya anticlockwise). "
                    +"Point E/F khali (0,0) chhorein agar 4 points hain.");
        }).add("Point A X",0,"ft").add("Point A Y",0,"ft")
          .add("Point B X",60,"ft").add("Point B Y",0,"ft")
          .add("Point C X",60,"ft").add("Point C Y",30,"ft")
          .add("Point D X",0,"ft").add("Point D Y",30,"ft")
          .add("Point E X (optional)",0,"ft").add("Point E Y (optional)",0,"ft")
          .add("Point F X (optional)",0,"ft").add("Point F Y (optional)",0,"ft")
          .addl("Coordinates unit: 0=ft, 1=m",0,""));

        // ---------- Benchmark ----------
        L.push(new Calc("benchmark","Benchmark Elevation","Survey","Benchmark level, back sight aur fore sight","🔭",v=>{
            let hi=v[0]+v[1], elev=hi-v[2];
            return res("#HEAD","Elevation of Point A",f3(elev)+" m",
                "#SEC","Elevation Result",
                "Height of Instrument (HI)",f3(hi)+" m",
                "Elevation of Point A",f3(elev)+" m",
                "#NOTE","HI = Benchmark RL + Back Sight. Point A elevation = HI − Fore Sight.");
        }).add("Benchmark RL",100,"m").add("Back Sight (BS)",1.345,"m")
          .add("Fore Sight (FS)",0.955,"m"));

        // ---------- Dumpy Level ----------
        L.push(new Calc("dumpy-level","Dumpy Level","Survey","Intermediate aur foresight points ke reduced levels","🔭",v=>{
            let hi=v[0]+v[1];
            return res("#HEAD","RL of Point A",f3(hi-v[2])+" m",
                "#SEC","Point Elevations",
                "Height of Instrument (HI)",f3(hi)+" m",
                "RL of Point A",f3(hi-v[2])+" m",
                "RL of Point B",f3(hi-v[3])+" m",
                "#NOTE","HI = Benchmark RL + BS. RL = HI − staff reading.");
        }).add("Benchmark RL",100,"m").add("BS on BM",1.2,"m")
          .add("IS at Point A",1.8,"m").add("FS at Point B",2.4,"m"));

        // ---------- Slope Distance ----------
        L.push(new Calc("slope-distance","Slope Distance","Survey","Slope readings se horizontal distance aur target elevation","📏",v=>{
            let rad=toRad(v[3]);
            let hd=v[2]*Math.cos(rad);
            let rl=v[0]+v[1]+v[2]*Math.sin(rad)-v[4];
            return res("#HEAD","Horizontal Distance",f3(hd)+" m",
                "#SEC","Survey Results",
                "Horizontal Distance",f3(hd)+" m",
                "Elevation (RL) of Target",f3(rl)+" m",
                "#NOTE","HD = Slope Distance × cos(angle). Target RL = Station RL + HI "
                    +"+ SD×sin(angle) − prism height.");
        }).add("Instrument station RL",100,"m").add("Height of instrument (HI)",1.5,"m")
          .add("Slope distance (SD)",120,"m").add("Vertical angle",5,"degree")
          .add("Prism height (HT)",1.2,"m"));

        // ---------- Pile Steel ----------
        L.push(new Calc("pile-steel","Pile Steel","Steel","Circular pile cage steel weight aur cost","🔩",v=>{
            let mainCut=v[1]+v[12]+(v[8]/1000/0.3048)*v[13];
            let mainKg=barKgM(v[4])*(mainCut*0.3048)*v[3]*v[2];
            let centreDia=v[0]-2*v[11]-v[5];
            let turns=v[1]*304.8/Math.max(v[6],1);
            let spiralLenFt;
            if(v[10]>=1){ // continuous spiral
                let pitchM=v[6]/1000, circM=Math.PI*centreDia/1000;
                spiralLenFt=turns*Math.sqrt(circM*circM+pitchM*pitchM)/0.3048;
            } else {
                let rings=Math.floor(v[1]*304.8/Math.max(v[6],1))+1;
                spiralLenFt=rings*Math.PI*centreDia/1000/0.3048;
                turns=rings;
            }
            spiralLenFt+=v[9];
            let spiralKg=barKgM(v[5])*(spiralLenFt*0.3048)*v[2];
            let net=mainKg+spiralKg;
            let total=net*(1+v[7]/100);
            return res("#HEAD","Pile steel to order",f1(total)+" kg incl. wastage",
                "#SEC","Steel Estimate",
                "Number of piles",f0(v[2]),
                "Main bar cutting length",f1(mainCut)+" ft",
                "Total main bar pieces",f0(v[3]*v[2]),
                "Total main bar length",f1(mainCut*v[3]*v[2])+" ft",
                "Main bar steel weight",f1(mainKg)+" kg",
                "Spiral / ring centreline diameter",f0(centreDia)+" mm",
                "Spiral turns per pile",f2(turns),
                "Total transverse bar length",f2(spiralLenFt*v[2])+" ft",
                "Spiral / ring steel weight",f1(spiralKg)+" kg",
                "Net steel weight per pile",f1(net/Math.max(v[2],1))+" kg",
                "Total net steel weight",f1(net)+" kg",
                "Steel wastage",f1(total-net)+" kg",
                "#SEC","Cost Estimate",
                "Steel material cost",cost(total,v[14]),
                "Fabrication labour",costLab(total,v[15]),
                "Estimated total cost",totalCost([total,total],
                    [v[14],v[15]]),
                "#NOTE","Identical circular pile cages ka estimate hai. Engineer-approved "
                    +"reinforcement details use karein; ye calculator pile design nahi karta.");
        }).add("Pile diameter",600,"mm").add("Pile cage length",30,"ft")
          .add("Number of piles",1,"pcs").add("Main bars per pile",8,"pcs")
          .add("Main bar diameter",20,"mm").add("Spiral / ring bar diameter",8,"mm")
          .add("Spiral pitch / ring spacing",150,"mm")
          .mix("Steel wastage",5,"%")
          .dim("Length of each main bar lap",0,"mm")
          .dim("Extra transverse length per cage",0,"ft")
          .addl("Continuous spiral? 1=spiral 0=rings",1,"")
          .addl("Radial clear cover",75,"mm")
          .addl("Total end extensions per main bar",0,"ft")
          .addl("Laps per main bar",0,"pcs")
          .price("Steel price per kg",0,"PKR/kg").price("Fabrication labour per kg",0,"PKR/kg"));

        // ---------- Steel rebar ----------
        L.push(new Calc("steel-rebar","Steel rebar","Steel","Bar weight aur 40 ft lengths","🔩",v=>{
            let unit=barKgM(v[2]);
            let totalM=v[0]*v[1]*0.3048;
            let net=unit*totalM;
            let total=net*(1+v[4]/100);
            let market=Math.ceil(v[0]*v[1]*(1+v[4]/100)/Math.max(v[3],1));
            return res("#HEAD","Estimated steel to order",f2(total)+" kg rebar incl. wastage",
                "#SEC","Steel Estimate",
                "Total bar length",f1(totalM)+" m",
                "Unit weight",f3(unit)+" kg/m",
                "Equivalent market bars",f0(market)+" × "+f1(v[3])+" ft bars",
                "Diameter",f0(v[2])+" mm",
                "Net steel weight",f2(net)+" kg",
                "#SEC","Cost Estimate",
                "Steel material cost",cost(total,v[5]),
                "Fabrication labour",costLab(total,v[6]),
                "Estimated total cost",totalCost([total,total],
                    [v[5],v[6]]),
                "#NOTE","Formula: diameter² ÷ 162 = kg/m (approx). Mill weight supplier "
                    +"se confirm karein.");
        }).add("Number of bars",20,"pcs").add("Length per bar",20,"ft")
          .add("Bar diameter",12,"mm")
          .dim("Market bar length",40,"ft")
          .mix("Steel wastage",5,"%")
          .price("Steel price per kg",0,"PKR/kg").price("Fabrication labour per kg",0,"PKR/kg"));

        // ---------- Girder & T-Iron ----------
        L.push(new Calc("girder","Girder & T-Iron","Steel","Roof girder aur T-iron quantities","🏗",v=>{
            let alongWidth=v[2]>=1;
            let girderSpan=alongWidth?v[1]:v[0];
            let across=alongWidth?v[0]:v[1];
            let girders=Math.max(Math.ceil(across/Math.max(v[3],0.1))-1,0);
            let girderLen=girderSpan+1;
            let tSpacingFt=v[4]/12;
            let tCount=Math.floor(girderSpan/tSpacingFt)+1;
            let tLen=across+1;
            let girderKg=v[6]>0?girders*girderLen*v[6]:0;
            let tKg=v[7]>0?tCount*tLen*v[7]:0;
            return res("#HEAD","T-Irons to order",f0(tCount)+" pieces",
                "#SEC","Steel Estimate",
                "Room size",f1(v[0])+" × "+f1(v[1])+" ft",
                "Girder direction",alongWidth?"Along width":"Along length",
                "Girder spacing",f1(v[3])+" ft",
                "Girder quantity",f0(girders)+" pieces",
                "Each girder length incl. bearing",f1(girderLen)+" ft",
                "Total girder running length",f1(girders*girderLen)+" ft",
                "T-iron spacing",f0(v[4])+" in",
                "Each T-iron length incl. bearing",f1(tLen)+" ft",
                "Total T-iron running length",f1(tCount*tLen)+" ft",
                "Estimated girder weight",v[6]>0?f1(girderKg)+" kg"
                    :"Enter section weight in Advanced options",
                "Estimated T-iron weight",v[7]>0?f1(tKg)+" kg"
                    :"Enter section weight in Advanced options",
                "Estimated total steel weight",(v[6]>0&&v[7]>0)?f1(girderKg+tKg)+" kg"
                    :"Enter both section weights in Advanced options",
                "#SEC","Cost Estimate",
                "Steel material cost",(v[6]>0&&v[7]>0)?cost(girderKg+tKg,v[8])
                    :"Enter both section weights and steel price",
                "#NOTE","Approximate roof-member estimate hai (har end par 6 in bearing). "
                    +"Span aur capacity engineer se confirm karein.");
        }).add("Room length",15,"ft").add("Room width",10,"ft")
          .add("Girder along width? 1=width 0=length",1,"")
          .add("Girder maximum spacing",6,"ft")
          .add("Tile / T-iron spacing",9,"in")
          .add("Wall thickness (bearing)",9,"in")
          .dim("Girder section weight per ft",0,"kg/ft")
          .dim("T-iron section weight per ft",0,"kg/ft")
          .price("Steel price per kg",0,"PKR/kg"));

        // ---------- Steel sections ----------
        L.push(sectionCalc("i-beam","I Beam","I-section steel weight aur cost",
            200,100,6,9));
        L.push(sectionCalc("channel-bar","Channel Bar","Channel section weight aur cost",
            150,75,6,9));
        L.push(new Calc("t-bar","T Bar","Steel","T-section steel weight aur cost","🔩",v=>{
            let area=v[3]*v[5]+(v[2]-v[5])*v[4];
            return sectionResult(area,v);
        }).add("Number of sections",1,"pcs").add("Length per section",20,"ft")
          .add("Overall depth",100,"mm").add("Flange width",75,"mm")
          .add("Web thickness",6,"mm").add("Flange thickness",8,"mm")
          .mix("Steel wastage",5,"%")
          .price("Steel price per kg",0,"PKR/kg").price("Fabrication labour per kg",0,"PKR/kg"));
        L.push(new Calc("angle-bar","Angle Bar","Steel","L-section steel weight aur cost","📐",v=>{
            let area=v[2]*v[4]+(v[3]-v[4])*v[4];
            return sectionResult(area,v);
        }).add("Number of sections",1,"pcs").add("Length per section",20,"ft")
          .add("Leg A",50,"mm").add("Leg B",50,"mm").add("Section thickness",6,"mm")
          .mix("Steel wastage",5,"%")
          .price("Steel price per kg",0,"PKR/kg").price("Fabrication labour per kg",0,"PKR/kg"));
        L.push(new Calc("hollow-section","Hollow Section","Steel","Rectangular tube weight aur cost","⬜",v=>{
            let area=v[2]*v[3]-Math.max(v[2]-2*v[4],0)*Math.max(v[3]-2*v[4],0);
            return sectionResult(area,v);
        }).add("Number of sections",1,"pcs").add("Length per section",20,"ft")
          .add("Outside width",100,"mm").add("Outside depth",50,"mm")
          .add("Wall thickness",3,"mm")
          .mix("Steel wastage",5,"%")
          .price("Steel price per kg",0,"PKR/kg").price("Fabrication labour per kg",0,"PKR/kg"));

        // ---------- Road Asphalt ----------
        L.push(new Calc("road-asphalt","Road Asphalt","Road","Asphalt mix, tack coat aur laying cost","🛣",v=>{
            let area=v[0]*v[1], areaM2=area*0.092903;
            let volM3=area*(v[2]/12)/35.3147;
            let tonnes=volM3*v[3]*(1+v[4]/100);
            let tack=areaM2*v[8];
            return res("#HEAD","Asphalt mix to order",f2(tonnes)+" tonnes incl. wastage",
                "#SEC","Material Estimate",
                "Road area",f2(area)+" ft²",
                "Compacted asphalt volume",f2(volM3)+" m³",
                "Asphalt mix density",f2(v[3])+" tonnes/m³",
                "Tack coat estimate",f1(tack)+" litres",
                "#SEC","Cost Estimate",
                "Asphalt material cost",cost(tonnes,v[5]),
                "Tack coat cost",cost(tack,v[6]),
                "Laying labour cost",costLab(area,v[7]),
                "Estimated total cost",totalCost([tonnes,tack,area],
                    [v[5],v[6],v[7]]),
                "#NOTE","Density, tack-coat rate aur layers approved road design par "
                    +"depend karte hain.");
        }).add("Road length",100,"ft").add("Road width",12,"ft")
          .add("Compacted asphalt thickness",2,"in")
          .dim("Asphalt mix density",2.35,"t/m³")
          .mix("Asphalt wastage",5,"%")
          .price("Asphalt mix price per tonne",0,"PKR/tonne")
          .price("Tack coat price per litre",0,"PKR/litre")
          .price("Laying labour per sft",0,"PKR/sft")
          .addl("Tack coat rate",0.25,"L/m²"));

        // ---------- Road Base ----------
        L.push(new Calc("road-base","Road Base","Road","Sub-base aggregate quantity aur cost","🛣",v=>{
            let area=v[0]*v[1], compacted=area*(v[2]/12);
            let loose=compacted*v[3]*(1+v[4]/100);
            return res("#HEAD","Aggregate to order",f2(loose)+" ft³ loose volume incl. wastage",
                "#SEC","Material Estimate",
                "Road area",f2(area)+" ft²",
                "Compacted base volume",f2(compacted)+" ft³",
                "Loose volume factor","× "+f2(v[3]),
                "#SEC","Cost Estimate",
                "Aggregate material cost",cost(loose,v[5]),
                "Compaction labour",costLab(area,v[6]),
                "Estimated total cost",totalCost([loose,area],
                    [v[5],v[6]]),
                "#NOTE","Pavement design, grading aur compaction target road engineer "
                    +"se confirm karein.");
        }).add("Road length",100,"ft").add("Road width",12,"ft")
          .add("Compacted base thickness",6,"in")
          .mix("Loose volume factor",1.25,"×").mix("Aggregate wastage",5,"%")
          .price("Aggregate price per cft",0,"PKR/cft")
          .price("Compaction labour per sft",0,"PKR/sft"));

        // ---------- Curve Road Asphalt ----------
        L.push(new Calc("curve-asphalt","Curve Road Asphalt","Road","Curved pavement area, asphalt quantity aur cost","🛣",v=>{
            let theta=toRad(v[3]);
            let area=theta/2*(Math.pow(v[0]+v[1],2)-v[0]*v[0]);
            let volFt3=area*(v[2]/12);
            let tonnes=volFt3/35.3147*v[4]*(1+v[5]/100);
            let centre=(v[0]+v[1]/2)*theta;
            return res("#HEAD","Asphalt mix to order",f2(tonnes)+" tonnes incl. wastage",
                "#SEC","Material Estimate",
                "Curved road area",f2(area)+" ft²",
                "Asphalt volume",f2(volFt3)+" ft³",
                "Asphalt mix to order",f2(tonnes)+" tonnes",
                "Centerline curve length",f1(centre)+" ft",
                "#SEC","Cost Estimate",
                "Asphalt material cost",cost(tonnes,v[6]),
                "Estimated total cost",totalCost([tonnes],[v[6]]),
                "#NOTE","Radius inner edge tak hai; area annular sector hai. Radii aur "
                    +"pavement design confirm karein.");
        }).add("Inner road curve radius",100,"ft").add("Road width",24,"ft")
          .add("Compacted asphalt thickness",2,"in").add("Road curve angle",90,"°")
          .dim("Asphalt mix density",2.35,"t/m³")
          .mix("Asphalt wastage",5,"%")
          .price("Asphalt price per tonne",0,"PKR/tonne"));

        // ---------- Prime Coat ----------
        L.push(new Calc("prime-coat","Prime Coat","Road","Road area, primer quantity aur cost","🛣",v=>{
            let area=v[0]*v[1];
            let litres=area*0.092903*v[2]*(1+v[3]/100);
            return res("#HEAD","Prime coat to order",f1(litres)+" litres incl. wastage",
                "#SEC","Material Estimate",
                "Road area",f2(area)+" ft²",
                "Prime coat quantity",f1(litres)+" litres",
                "#SEC","Cost Estimate",
                "Prime-coat application rate",f2(v[2])+" L/m²",
                "Prime-coat material cost",cost(litres,v[4]),
                "Estimated total cost",totalCost([litres],[v[4]]),
                "#NOTE","Application rate base material aur specification par depend "
                    +"karta hai; approved rate confirm karein.");
        }).add("Road length",100,"ft").add("Road width",12,"ft")
          .mix("Prime-coat application rate",0.9,"L/m²").mix("Prime-coat wastage",5,"%")
          .price("Prime-coat price per litre",0,"PKR/litre"));

        // ---------- Road Gradient ----------
        L.push(new Calc("road-gradient","Road Gradient","Road","Road rise, fall, grade aur slope length","🛣",v=>{
            let grade=v[0]/Math.max(v[1],0.01)*100;
            let up=v[2]>=1;
            return res("#HEAD","Road gradient",f2(grade)+"% "+(up?"uphill":"downhill")+" grade",
                "#SEC","Material Estimate",
                "Rise-to-run ratio","1V : "+f2(v[1]/Math.max(v[0],0.01))+"H",
                "Gradient",f2(grade)+"%",
                "Road angle",f2(toDeg(Math.atan2(v[0],v[1])))+"°",
                "Slope length",f1(Math.hypot(v[0],v[1]))+" ft",
                "#NOTE","Gradient = vertical change / horizontal distance. Design "
                    +"gradient aur drainage approved design se confirm karein.");
        }).add("Vertical rise or fall",3,"ft").add("Horizontal road distance",100,"ft")
          .addl("Road direction: 1=uphill 0=downhill",1,""));

        // ---------- Road Material Quantity ----------
        L.push(new Calc("road-material","Road Material Quantity","Road","Compacted aur loose pavement-layer volumes","🛣",v=>{
            let area=v[0]*v[1];
            let base=area*(v[2]/12), sub=area*(v[3]/12), soil=area*(v[4]/12);
            return res("#HEAD","Total compacted road layers",f2(base+sub+soil)+" ft³ compacted volume",
                "#SEC","Material Estimate",
                "Road area",f2(area)+" ft²",
                "Compacted subgrade (soil)",f2(soil)+" ft³",
                "Loose subgrade to order",f2(soil*v[7])+" ft³",
                "Compacted sub-base (GSB)",f2(sub)+" ft³",
                "Loose sub-base to order",f2(sub*v[6])+" ft³",
                "Compacted base (WBM/WMM)",f2(base)+" ft³",
                "Loose base to order",f2(base*v[5])+" ft³",
                "#SEC","Cost Estimate",
                "Subgrade material cost",cost(soil*v[7],v[10]),
                "Sub-base material cost",cost(sub*v[6],v[9]),
                "Base material cost",cost(base*v[5],v[8]),
                "Compaction labour cost",costLab(area,v[11]),
                "Estimated total cost",totalCost(
                    [soil*v[7],sub*v[6],base*v[5],area],
                    [v[10],v[9],v[8],v[11]]),
                "#NOTE","Loose volumes editable factors par hain. Camber aur side slopes "
                    +"shamil nahi.");
        }).add("Road length",100,"ft").add("Road width",12,"ft")
          .add("Base (WBM/WMM) compacted depth",6,"in")
          .add("Sub-base (GSB) compacted depth",8,"in")
          .add("Subgrade soil compacted depth",12,"in")
          .mix("Loose factor — base",1.15,"×").mix("Loose factor — sub-base",1.2,"×")
          .mix("Loose factor — subgrade soil",1.25,"×")
          .price("Base material price per cft",0,"PKR/cft")
          .price("Sub-base material price per cft",0,"PKR/cft")
          .price("Subgrade soil price per cft",0,"PKR/cft")
          .price("Compaction labour per sft",0,"PKR/sft"));

        // ---------- Super Elevation ----------
        L.push(new Calc("super-elevation","Super Elevation","Road","Curved-road cross slope aur outer-edge rise","🛣",v=>{
            let radiusM=v[1]*0.3048;
            let e=(v[2]*v[2])/(127*radiusM)-v[3];
            let heightCm=e*v[0]*30.48;
            return res("#HEAD","Theoretical superelevation",f2(e*100)+"% cross slope",
                "#SEC","Material Estimate",
                "Cross-slope height across lane",f2(heightCm)+" cm",
                "Outer edge",e>=0?"Higher than inner edge":"Lower than inner edge",
                "Side-friction factor used",f2(v[3]),
                "#SEC","Cost Estimate","Superelevation rate",f2(e*100)+"%",
                "#NOTE","Formula e + f = V²/(127R) hai (V km/h, R metres). Final "
                    +"cross-slope approved standard se verify karein.");
        }).add("Lane width",12,"ft").add("Curve radius",500,"ft")
          .add("Design speed",60,"km/h")
          .mix("Design side-friction factor",0.15,"factor"));

        // ---------- Solar ----------
        L.push(new Calc("solar","Solar","Solar","Panel, inverter aur backup sizing","☀",v=>{
            let arrayW=v[0]*1000/(v[1]*(1-v[13]/100));
            let panels=Math.ceil(arrayW/Math.max(v[2],1));
            let gen=panels*v[2]*v[1]*(1-v[13]/100)/1000;
            let inverter=Math.ceil(v[3]*1.3*2)/2;
            let backupKwh=v[4]*v[5];
            let usablePerBatt=v[6]*v[7]/1000*(v[8]/100)*(v[14]/100);
            let batteries=v[12]<=0?0:Math.ceil(backupKwh/Math.max(usablePerBatt,0.01));
            let sys=v[12]<=0?"Grid-tied":v[12]==1?"Hybrid":"Off-grid";
            return res("#HEAD","Solar panels required",f0(panels)+" panels",
                "#SEC","Material Estimate",
                "System type",sys,
                "Solar panels to order",f0(panels)+" × "+f0(v[2])+" W",
                "Solar array capacity",f2(panels*v[2]/1000)+" kW",
                "Estimated daily generation",f1(gen)+" kWh/day",
                "Recommended inverter capacity",f1(inverter)+" kW",
                "Backup energy needed",f1(backupKwh)+" kWh",
                "Usable capacity per battery",f2(usablePerBatt)+" kWh",
                "Batteries to order",f0(batteries)+" units",
                "#SEC","Cost Estimate",
                "Solar panel cost",cost(panels,v[9]),
                "Inverter cost",cost(inverter,v[10]),
                "Battery cost",cost(batteries,v[11]),
                "Installation & wiring cost",v[15]<=0?"Price not entered":"PKR "+f0(v[15]),
                "Estimated total cost",totalCost([panels,inverter,batteries,1],
                    [v[9],v[10],v[11],v[15]]),
                "#NOTE","Preliminary sizing hai. Location, shade aur direction generation "
                    +"badal sakte hain. Qualified installer se confirm karein.");
        }).add("Average daily electricity use",10,"kWh/day")
          .add("Peak sun hours per day",5,"hours/day")
          .add("Solar panel rating",550,"W").add("Peak simultaneous load",2.5,"kW")
          .add("Backup load",1.5,"kW").add("Backup hours",4,"hours")
          .dim("Battery voltage",48,"V").dim("Battery capacity per unit",100,"Ah")
          .dim("Battery usable capacity",80,"%")
          .price("Price per solar panel",0,"PKR").price("Inverter price per kW",0,"PKR/kW")
          .price("Price per battery",0,"PKR")
          .addl("System type: 0=grid 1=hybrid 2=off-grid",1,"")
          .addl("System losses",25,"%").addl("Battery efficiency",90,"%")
          .price("Installation & wiring cost",0,"PKR"));

        // ---------- Extras (kept from v2) ----------
        L.push(new Calc("bricks-volume","Bricks By Volume","Building","Volume se bricks + mortar","🧱",v=>{
            let vol=v[1]>=1?v[0]*35.3147:v[0];
            let bricks=Math.ceil(vol*13.5*(1+v[2]/100));
            let m=mortarSplit(vol*0.23,v[3],v[4],1.33);
            return res("#HEAD","Bricks to order",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Brickwork volume",f2(vol)+" ft³ ("+f2(vol/35.3147)+" m³)",
                "Cement bags (50 kg)",f0(m[1])+" bags","Sand",f2(m[2])+" ft³",
                "#SEC","Cost Estimate","Brick cost",cost(bricks,v[5]),
                "Estimated total cost",totalCost([bricks,m[1],m[2]],
                    [v[5],v[6],v[7]]));
        }).add("Brickwork volume",100,"ft³").add("Volume unit: 0=ft³ 1=m³",0,"")
          .mix("Brick wastage",5,"%").mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .price("Price per brick",0,"PKR").price("Cement bag price",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft")
          .tabs("brick-wall","bricks-volume","circular-brick-wall"));
        L.push(new Calc("circular-brick-wall","Circular Bricks Wall","Building","Gol deewar ki bricks + material","⭕",v=>{
            let circ=Math.PI*v[0];
            let vol=circ*v[1]*(v[2]/12);
            let bricks=Math.ceil(vol*13.5*(1+v[3]/100));
            let m=mortarSplit(vol*0.23,v[4],v[5],1.33);
            return res("#HEAD","Bricks to order",f0(bricks)+" bricks",
                "#SEC","Material Estimate",
                "Circumference",f2(circ)+" ft","Wall volume",f2(vol)+" ft³",
                "Cement bags (50 kg)",f0(m[1])+" bags","Sand",f2(m[2])+" ft³",
                "#SEC","Cost Estimate",
                "Estimated total cost",totalCost([bricks,m[1],m[2]],
                    [v[6],v[7],v[8]]));
        }).add("Wall diameter (outer)",10,"ft").add("Wall height",10,"ft")
          .add("Wall thickness",9,"in")
          .mix("Brick wastage",5,"%").mix("Cement ratio",1,"").mix("Sand ratio",5,"")
          .price("Price per brick",0,"PKR").price("Cement bag price",0,"PKR/bag")
          .price("Sand price per cft",0,"PKR/cft")
          .tabs("brick-wall","bricks-volume","circular-brick-wall"));
        L.push(new Calc("pcc-mix","PCC Mix","Building","Plain cement concrete material","🏗",v=>{
            let area=v[0]*v[1], vol=area*(v[2]/12), volW=vol*(1+v[6]/100);
            let c=concSplit(volW,v[3],v[4],v[5],1.54);
            return res("#HEAD","PCC concrete required",f2(volW)+" ft³ incl. wastage",
                "#SEC","Concrete Estimate","PCC area",f2(area)+" ft²",
                "Cement bags (50 kg)",f0(c[1])+" bags","Sand",f2(c[2])+" ft³",
                "Aggregate",f2(c[3])+" ft³",
                "#SEC","Cost Estimate",
                "Estimated total cost",totalCost([c[1],c[2],c[3]],
                    [v[7],v[8],v[9]]));
        }).add("Length",20,"ft").add("Width",10,"ft").add("PCC thickness",3,"in")
          .mix("Cement ratio",1,"").mix("Sand ratio",4,"").mix("Aggregate ratio",8,"")
          .mix("Concrete wastage",5,"%")
          .price("Cement bag price",0,"PKR/bag").price("Sand price per cft",0,"PKR/cft")
          .price("Aggregate price per cft",0,"PKR/cft"));
        L.push(new Calc("ceiling","Ceiling & False Ceiling","Building","Gypsum false ceiling material","⬜",v=>{
            let area=v[0]*v[1];
            let boards=Math.ceil(area/32*(1+v[2]/100));
            return res("#HEAD","Gypsum boards required",f0(boards)+" boards (4×8 ft)",
                "#SEC","Material Estimate","Ceiling area",f2(area)+" ft²",
                "Metal channel (approx)",f0(area*1.2)+" running ft",
                "Screws (approx)",f0(Math.ceil(area*1.5)),
                "#SEC","Cost Estimate",
                "Estimated total cost",totalCost([boards,area],
                    [v[3],v[4]]));
        }).add("Room length",12,"ft").add("Room width",10,"ft")
          .mix("Wastage",10,"%")
          .price("Price per board",0,"PKR").price("Labour+channel per sft",0,"PKR/sft"));
        L.push(new Calc("dpc","DPC / Moisture Prevention","Building","Damp proof course material","🛡",v=>{
            let area=v[0]*(v[1]/12), vol=area*(v[2]/12), volW=vol*(1+v[3]/100);
            let c=concSplit(volW,1,1.5,3,1.54);
            let chem=area*v[4]/1000;
            return res("#HEAD","DPC concrete required",f2(volW)+" ft³ incl. wastage",
                "#SEC","Material Estimate","DPC area",f2(area)+" ft²",
                "Cement bags (50 kg)",f0(c[1])+" bags","Sand",f2(c[2])+" ft³",
                "Aggregate",f2(c[3])+" ft³",
                "Waterproofing chemical (approx)",f2(chem)+" litres",
                "#SEC","Cost Estimate",
                "Estimated total cost",totalCost([c[1],chem],
                    [v[5],v[6]]));
        }).add("Wall length (total)",100,"ft").add("Wall width",9,"in")
          .add("DPC thickness",1.5,"in")
          .mix("Wastage",5,"%").mix("Chemical dose per 1000 sqft",20,"litres")
          .price("Cement bag price",0,"PKR/bag").price("Chemical price per litre",0,"PKR/L"));
        L.push(new Calc("slope-grade","Slope & Grade","Survey","Gradient, % aur angle","📏",v=>{
            let grade=v[0]/Math.max(v[1],0.01)*100;
            return res("#HEAD","Grade",f2(grade)+"%",
                "#SEC","Survey Results",
                "Ratio","1 in "+f2(v[1]/Math.max(v[0],0.01)),
                "Angle",f2(toDeg(Math.atan2(v[0],v[1])))+"°",
                "Sloped length",f2(Math.hypot(v[0],v[1]))+" ft");
        }).add("Rise / fall",1,"ft").add("Horizontal distance",50,"ft"));
        L.push(new Calc("angle-calc","Angle Finder (Calc)","Survey","Rise/run se angle","📐",v=>{
            return res("#HEAD","Angle",f2(toDeg(Math.atan2(v[0],v[1])))+"°",
                "#SEC","Survey Results",
                "Hypotenuse",f2(Math.hypot(v[0],v[1]))+" ft",
                "Rise for given angle",f2(v[1]*Math.tan(toRad(v[2])))+" ft",
                "#NOTE","Live measure ke liye Site Tools mein Angle Finder hai.");
        }).add("Rise",5,"ft").add("Run (horizontal)",20,"ft").add("Given angle",15,"degree"));
        L.push(new Calc("electrical-work","Electrical Work / Load","Electrical","Amps, wire size aur monthly units","⚡",v=>{
            let amps=v[0]/(v[1]*Math.max(v[2],0.1));
            let wire=amps<=10?"1.5 mm²":amps<=16?"2.5 mm²":amps<=25?"4 mm²"
                :amps<=32?"6 mm²":amps<=50?"10 mm²":"16 mm² ya zyada (design karein)";
            let units=v[0]*v[3]*30/1000;
            return res("#HEAD","Current",f2(amps)+" A",
                "#SEC","Material Estimate","Suggested wire size",wire,
                "MCB rating (approx)",f0(Math.ceil(amps*1.25/5)*5)+" A",
                "Monthly units",f1(units)+" kWh",
                "#SEC","Cost Estimate","Monthly bill estimate",cost(units,v[4]),
                "#NOTE","Final wiring licensed electrician se karwayein.");
        }).add("Total load",3000,"W").add("Voltage",220,"V").add("Power factor",0.9,"")
          .add("Use per day",8,"hours").price("Unit rate",0,"PKR/kWh"));
        L.push(new Calc("ac-load","AC / Room Cooling Load","Electrical","Room ke liye AC tonnage","❄",v=>{
            let sqft=v[0]*v[1];
            let btu=sqft*v[2]*20*(1+v[3]/100);
            let tons=btu/12000;
            return res("#HEAD","AC size needed",f2(tons)+" ton",
                "#SEC","Material Estimate","Room area",f2(sqft)+" ft²",
                "Cooling load",f0(btu)+" BTU/h",
                "Suggested AC",tons<=1?"1 ton":tons<=1.5?"1.5 ton":tons<=2?"2 ton"
                    :"2 ton se bara / 2 units");
        }).add("Room length",12,"ft").add("Room width",10,"ft")
          .add("Ceiling height",10,"ft").mix("Extra (sun / people)",10,"%"));
        L.push(new Calc("plumbing","Plumbing & Water Supply","Plumbing","Pipe length, fittings aur tank","🚰",v=>{
            let pipe=v[0]*(1+v[3]/100);
            let fittings=Math.ceil(v[0]/10)+v[4];
            return res("#HEAD","Pipe to order",f0(pipe)+" ft",
                "#SEC","Material Estimate",
                "Fittings estimate",f0(fittings),
                "Overhead tank capacity",f0(v[5]*3.785)+" litres",
                "#SEC","Cost Estimate",
                "Estimated total cost",totalCost([pipe,fittings],
                    [v[6],v[7]]));
        }).add("Total pipe length",200,"ft").add("Main pipe diameter",1,"in")
          .add("Bathrooms / points",3,"pcs")
          .mix("Wastage",10,"%").addl("Extra fittings",20,"pcs")
          .addl("Tank size",500,"gallons")
          .price("Pipe price per ft",0,"PKR/ft").price("Fitting price avg",0,"PKR"));
        L.push(new Calc("sewerage","Sewerage & Drainage","Plumbing","Drain pipe slope aur flow","🚿",v=>{
            let fall=v[0]*v[2]/100;
            let diaM=v[1]*0.0254, area=Math.PI*diaM*diaM/4, hydR=diaM/4;
            let flow=(1/0.013)*area*Math.pow(hydR,2.0/3)*Math.sqrt(v[2]/100);
            return res("#HEAD","Pipe full-flow capacity",f1(flow*1000)+" litres/sec",
                "#SEC","Material Estimate",
                "Total fall over length",f2(fall)+" ft",
                "End invert level",f2(v[4]-fall)+" ft",
                "Trench excavation (2 ft wide)",f0(v[0]*2*v[3])+" ft³",
                "#NOTE","Slope aam tor par kam az kam 1:60 (1.67%) rakhein.");
        }).add("Drain length",100,"ft").add("Pipe diameter",6,"in")
          .add("Slope",1.67,"%").add("Trench depth",3,"ft")
          .add("Start invert level",100,"ft"));
        L.push(new Calc("sand-pile","Sand Pile Volume","Earthwork","Rait ke dher ka volume","🏖",v=>{
            let r=v[0]/2, vol;
            if(v[2]>0){ let r2=v[2]/2; vol=Math.PI*v[1]/3*(r*r+r*r2+r2*r2); }
            else vol=Math.PI*r*r*v[1]/3;
            return res("#HEAD","Pile volume",f2(vol)+" ft³",
                "#SEC","Material Estimate",
                "Volume in m³",f2(vol/35.3147)+" m³",
                "Approx weight (dry sand)",f0(vol*45)+" kg",
                "Truck loads (400 cft)",f0(Math.ceil(vol/400)),
                "#SEC","Cost Estimate","Estimated value",cost(vol,v[3]));
        }).add("Pile base diameter",10,"ft").add("Pile height",5,"ft")
          .add("Top diameter (0 = cone)",0,"ft")
          .price("Sand price per cft",0,"PKR/cft"));
        L.push(new Calc("brick-quality","Brick Quality Check","Quality","Eent quality score (field tests)","✅",v=>{
            let score=0; let notes=[];
            if(v[0]<=20){score+=30;notes.push("Water absorption theek hai");}
            else notes.push("Water absorption zyada hai");
            if(v[1]>=1500){score+=30;notes.push("Crushing strength achi hai");}
            else if(v[1]>=1000){score+=18;notes.push("Strength darmiyani hai");}
            else notes.push("Strength kam hai");
            if(v[2]<=3){score+=20;notes.push("Size variation theek hai");}
            else notes.push("Size mein farq zyada hai");
            if(v[3]>=1){score+=20;notes.push("Awaz saaf hai");}
            else notes.push("Awaz bhari hai");
            return res("#HEAD","Quality score",score+" / 100",
                "#SEC","Material Estimate",
                "Verdict",score>=80?"First class eent lagti hai":score>=55
                    ?"Second class — ghair-load-bearing mein theek"
                    :"Quality kamzor — lab test karein",
                "Observations",notes.join("; "),
                "#NOTE","Field estimate hai, lab test final hai.");
        }).add("Water absorption (24h)",15,"%").add("Crushing strength",1800,"psi")
          .add("Size variation",2,"%").add("Ringing sound? 1=haan 0=nahi",1,""));
        L.push(new Calc("cement-quality","Cement Quality Check","Quality","Cement freshness/quality score","✅",v=>{
            let score=0; let notes=[];
            if(v[0]<=1){score+=35;notes.push("Cement fresh hai");}
            else if(v[0]<=3){score+=20;notes.push("Cement 1-3 maah purana hai");}
            else notes.push("Cement purana hai");
            if(v[1]<1){score+=25;notes.push("Lumps nahi hain");}
            else notes.push("Lumps hain — nami lag chuki hai");
            if(v[2]>=30){score+=25;notes.push("Initial setting time theek hai");}
            else notes.push("Setting time kam hai");
            if(v[3]>=1){score+=15;notes.push("Rang uniform hai");}
            else notes.push("Rang mein farq hai");
            return res("#HEAD","Quality score",score+" / 100",
                "#SEC","Material Estimate",
                "Verdict",score>=80?"Cement achi halat mein hai":score>=55
                    ?"Ehtiyat se istemal karein":"Structural kaam mein istemal na karein",
                "Observations",notes.join("; "));
        }).add("Cement age",1,"months").add("Lumps hain? 1=haan 0=nahi",0,"")
          .add("Initial setting time",45,"minutes").add("Rang uniform? 1=haan 0=nahi",1,""));
        L.push(new Calc("sand-quality","Sand Quality Check","Quality","Rait quality score (silt/clay)","✅",v=>{
            let score=0; let notes=[];
            if(v[0]<=6){score+=40;notes.push("Silt content theek hai");}
            else if(v[0]<=10){score+=22;notes.push("Silt zyada hai — dho kar istemal karein");}
            else notes.push("Silt bohat zyada hai");
            if(v[1]<1){score+=25;notes.push("Organic matter nahi");}
            else notes.push("Organic matter hai");
            if(v[2]>=2.4&&v[2]<=3.1){score+=35;notes.push("Fineness modulus theek hai");}
            else notes.push("Fineness modulus range se bahar hai");
            return res("#HEAD","Quality score",score+" / 100",
                "#SEC","Material Estimate",
                "Verdict",score>=80?"Rait achi quality ki hai":score>=55
                    ?"Wash kar ke istemal karein":"Rait reject / wash lazmi hai",
                "Observations",notes.join("; "));
        }).add("Silt content",5,"%").add("Organic matter? 1=haan 0=nahi",0,"")
          .add("Fineness modulus (FM)",2.7,""));

        L.push(new Calc("light-calculator","Light Calculator","Electrical","Room size se lights aur watt load","💡",v=>{
            let area=v[0]*v[1], areaM2=area*0.092903;
            let lux=[150,200,300,500,100][Math.min(Math.max(Math.round(v[3]),0),4)];
            let lumens=lux*areaM2/0.6;
            let per=Math.max(v[4],1)*Math.max(v[5],1);
            let count=Math.max(1,Math.ceil(lumens/per));
            let cols=Math.max(1,Math.round(Math.sqrt(count*v[0]/Math.max(v[1],1))));
            let rows=Math.max(1,Math.ceil(count/cols));
            return res("#HEAD","Lights required",f0(count)+" lights × "+f0(v[4])+" W LED",
                "#SEC","Light Estimate",
                "Room area",f2(area)+" ft² ("+f2(areaM2)+" m²)",
                "Room height",f1(v[2])+" ft",
                "Target brightness (lux)",f0(lux)+" lux",
                "Total lumens required",f0(lumens)+" lm",
                "Ek light ke lumens",f0(per)+" lm ("+f0(v[4])+" W × "+f0(v[5])+" lm/W)",
                "Total light load",f0(count*v[4])+" W",
                "Suggested layout",f0(cols)+" × "+f0(rows)+" grid",
                "Spacing (length × width)",f1(v[0]/cols)+" ft × "+f1(v[1]/rows)+" ft",
                "#SEC","Cost Estimate",
                "Lights cost",cost(count,v[6]),
                "#NOTE","Purpose: 0=Bedroom 150 lux, 1=Living/TV Lounge 200, 2=Kitchen 300, 3=Office/Study 500, 4=Porch 100. Utilization factor 0.6 liya gaya hai; asal roshni paint rang aur fitting par depend karti hai.");
        }).add("Room length",10,"ft").add("Room width",10,"ft").add("Room height",10,"ft")
          .add("Purpose 0=Bed 1=Living 2=Kitchen 3=Office 4=Porch",1,"")
          .dim("LED watt per light",12,"W").dim("LED efficacy",100,"lm/W")
          .price("Price per light",0,"PKR/pc"));
        return L;
}
const ALL_CALCS=buildCalculators();
const CALCS=ORDER.map(id=>ALL_CALCS.find(c=>c.id===id)).filter(Boolean)
  .concat(ALL_CALCS.filter(c=>!ORDER.includes(c.id)));
const calcById=id=>CALCS.find(c=>c.id===id);
function runCalc(c,vals){return c.formula(vals);}

/* ===== Arc AI Voice Calculator (ported parser, Roman Urdu/English/Urdu script) ===== */
const NUMWORDS={ek:1,one:1,do:2,two:2,teen:3,three:3,char:4,chaar:4,four:4,paanch:5,panch:5,five:5,
chhe:6,che:6,six:6,saat:7,seven:7,aath:8,eight:8,nau:9,nine:9,das:10,ten:10,gyarah:11,eleven:11,
barah:12,twelve:12,terah:13,thirteen:13,chaudah:14,fourteen:14,pandrah:15,fifteen:15,solah:16,sixteen:16,
satrah:17,seventeen:17,atharah:18,eighteen:18,unnis:19,nineteen:19,bees:20,twenty:20,ikkees:21,baees:22,
teees:23,chaubees:24,pachis:25,twentyfive:25,chhabbees:26,sattais:27,athaees:28,untees:29,tees:30,thirty:30,
chalees:40,forty:40,pachaas:50,fifty:50,saath:60,sixty:60,sattar:70,seventy:70,assi:80,eighty:80,
nabbe:90,ninety:90,sau:100,hundred:100,aadha:.5,half:.5};
const hasAny=(s,...ks)=>ks.some(k=>s.includes(k));
function parseVoice(raw){
  const p={a:0,b:0,thicknessIn:0,bricks:false,cement:false,sand:false,plaster:false,steel:false,concrete:false,wall:false,slab:false,understood:''};
  const s=' '+String(raw).toLowerCase().replace(/×/g,' x ').replace(/\*/g,' x ')
    .replace(/([0-9])x([0-9])/g,'$1 x $2').replace(/,/g,' ')
    .replace(/feet|foot|fet/g,' ft ').replace(/[^a-z0-9.\u0600-\u06FF ]/g,' ')+' ';
  p.bricks=hasAny(s,'brick','eent','اینٹ');
  p.cement=hasAny(s,'cement','سیمنٹ');
  p.sand=hasAny(s,'sand','rait','reta','ریت');
  p.plaster=hasAny(s,'plaster','پلاسٹر');
  p.steel=hasAny(s,'steel','sariya','saria','rebar','سریا');
  p.concrete=hasAny(s,'concrete','rcc','کنکریٹ','bajri','crush','aggregate');
  p.wall=hasAny(s,'wall','deewar','diwar','دیوار');
  p.slab=hasAny(s,'slab','chhat','chath','roof','lintel','چھت');
  p.tile=hasAny(s,'tile','tiles','ٹائل'); p.wallTile=p.tile&&hasAny(s,'wall','deewar','دیوار');
  p.floor=hasAny(s,'floor','farsh','فرش'); p.column=hasAny(s,'column','pillar','کالم');
  p.beam=hasAny(s,'beam','بیم'); p.paint=hasAny(s,'paint','rang','پینٹ');
  p.block=hasAny(s,'block','بلاک'); p.excavation=hasAny(s,'excavation','khudai','کھدائی');
  p.cat=p.wallTile?'wall-tile':p.tile?'tile':p.column?'column':p.beam?'beam':p.paint?'paint':
    p.block?'block':p.excavation?'excavation':p.plaster?'plaster':p.floor?'floor':
    p.slab?'slab':p.bricks?'bricks':'';
  const nums=[],inchCtx=[],toks=s.trim().split(/\s+/).filter(Boolean);
  toks.forEach((t,i)=>{let v=parseFloat(t);if(isNaN(v))v=NUMWORDS[t];
    if(v!==undefined&&!isNaN(v)){let inch=false;
      for(let j=Math.max(0,i-2);j<Math.min(toks.length,i+3);j++)
        if(hasAny(toks[j],'inch','inchi','moti','mota','thickness','thick','انچ'))inch=true;
      nums.push(v);inchCtx.push(inch);}});
  const dims=[];
  nums.forEach((v,i)=>{if(inchCtx[i]&&!p.thicknessIn&&v<=24)p.thicknessIn=v;else dims.push(v);});
  if(dims.length>=1)p.a=dims[0]; if(dims.length>=2)p.b=dims[1];
  if(dims.length>=3&&!p.thicknessIn&&dims[2]<=24)p.thicknessIn=dims[2];
  if(p.slab||p.concrete){p.concrete=true;if(!p.bricks)p.steel=p.steel||p.slab;}
  if(p.wall&&!p.bricks&&!p.plaster&&!p.steel){p.bricks=p.cement=p.sand=true;}
  if(p.bricks){p.cement=p.sand=true;}
  if(p.plaster){p.cement=p.sand=true;}
  if(!p.cat&&!p.bricks&&!p.steel&&!p.concrete&&!p.plaster&&!p.cement&&p.b>0){p.wall=p.bricks=p.cement=p.sand=true;p.cat='bricks';}
  let u='';if(p.wall)u+='Wall ';if(p.slab)u+='RCC slab/roof ';
  if(p.a>0)u+=n(p.a)+' x '+n(p.b)+' ft ';
  if(p.thicknessIn>0)u+=n(p.thicknessIn)+' inch thick ';
  u+='→ '+(p.cat?p.cat+' ':'');['bricks','cement','sand','plaster','concrete','steel'].forEach(k=>{if(p[k])u+=k+' ';});
  p.understood=u.trim();return p;
}
function voiceCalculate(p,as){
  as=Object.assign({wallThicknessIn:9,mortarCement:1,mortarRatio:4,plasterThicknessIn:.5,plasterSides:1,plasterRatio:4,wastagePct:5,steelDiaMm:0,steelSpacingIn:0},as||{});
  if(p.a>0&&p.b<=0&&(as.cat||p.cat)==='column')p.b=p.a;
  if(p.a<=0||p.b<=0)return'Dimensions samajh nahi aaye. Masalan bolen: "10 by 12 ki deewar ki eentein" ya "20 by 15 RCC chhat 5 inch moti ka sariya".';
  let r='';const waste=1+as.wastagePct/100;
  const cat=as.cat||p.cat;
  if(cat&&!['bricks','slab','plaster'].includes(cat)){
    const map={'tile':['tile',{0:p.a,1:p.b}],'wall-tile':['tile',{0:p.a,1:p.b}],
      'floor':['floor-concrete',{0:p.a,1:p.b,2:p.thicknessIn||4}],
      'column':['column',{0:p.b>24?p.a:p.b,1:p.thicknessIn||12,2:p.thicknessIn||12,3:1}],
      'beam':['beam',{0:p.a,1:9,2:p.thicknessIn||18,3:1}],
      'paint':['paint',{0:p.a,1:p.b,2:1}],'block':['block',{0:p.a,1:p.b}],
      'excavation':['excavation',{0:p.a,1:p.b,2:p.thicknessIn?p.thicknessIn/12:3}],
      'concrete':['concrete-mix',{0:p.a*p.b*((p.thicknessIn||6)/12)}]};
    const m=map[cat];
    if(m){const c=calcById(m[0]);const vals=c.fields.map(f=>f.def);
      Object.entries(m[1]).forEach(([i,v])=>vals[+i]=v);
      const rows=c.formula(vals);
      return 'Arc AI Voice — '+cat+' ('+n(p.a)+' x '+n(p.b)+' ft)\n'+
        rows.map(x=>x[0]==='#HEAD'?x[1]+': '+x[2]:x[0]==='#SEC'?'\n'+x[1]:x[0]==='#NOTE'?'\n'+x[1]:x[0]+': '+x[1]).join('\n')+
        '\n\nYe estimate hai — final quantity site par confirm karein.';}
  }
  if(p.slab||p.concrete){
    const t=p.thicknessIn>0?p.thicknessIn:5,vol=p.a*p.b*(t/12),dry=vol*1.54*waste;
    const cement=(dry/7)/1.25,sand=dry*2/7,agg=dry*4/7;
    r+=`RCC Slab ${n(p.a)} x ${n(p.b)} ft, ${n(t)} inch\nConcrete volume: ${n(vol)} cft (${n(vol/35.31)} m³)\n`;
    if(p.concrete||p.cement)r+=`Cement (1:2:4): ${n(cement)} bags\nSand / rait: ${n(sand)} cft\nAggregate / crush: ${n(agg)} cft\n`;
    if(p.steel){
      if(as.steelDiaMm>0&&as.steelSpacingIn>0){
        const kgPerM=as.steelDiaMm*as.steelDiaMm/162;
        const barsA=Math.floor(p.b*12/as.steelSpacingIn)+1,barsB=Math.floor(p.a*12/as.steelSpacingIn)+1;
        const kg=kgPerM*((barsA*p.a)+(barsB*p.b))*.3048*waste;
        r+=`Steel (${n(as.steelDiaMm)}mm @ ${n(as.steelSpacingIn)} inch c/c, dono taraf): ${n(kg)} kg\n`;
      }else r+=`Steel (thumb-rule estimate ~80 kg/m³): ${n((vol/35.31)*80*waste)} kg\n`;
      r+='⚠ Steel design structural engineer se lazmi confirm karein.\n';
    }
  }
  if(p.wall||p.bricks||p.plaster){
    const t=(p.thicknessIn>0&&!p.slab)?p.thicknessIn:as.wallThicknessIn;
    if(p.bricks||p.wall){
      const vol=p.a*p.b*(t/12),bricks=vol*13.5*waste;
      const mc=as.mortarCement>0?as.mortarCement:1,dry=vol*.30*1.33*waste,cement=(dry*mc/(mc+as.mortarRatio))/1.25,sand=dry*as.mortarRatio/(mc+as.mortarRatio);
      r+=`Wall ${n(p.a)} x ${n(p.b)} ft, ${n(t)} inch\nWall volume: ${n(vol)} cft\n`;
      if(p.bricks)r+=`Eentein / bricks: ${n(Math.ceil(bricks))}\n`;
      if(p.cement)r+=`Cement (mortar ${n(mc)}:${n(as.mortarRatio)}): ${n(cement)} bags\n`;
      if(p.sand)r+=`Sand / rait: ${n(sand)} cft\n`;
    }
    if(p.plaster){
      const area=p.a*p.b*as.plasterSides,vol=area*(as.plasterThicknessIn/12),dry=vol*1.33*waste;
      const cement=(dry/(1+as.plasterRatio))/1.25,sand=dry*as.plasterRatio/(1+as.plasterRatio);
      r+=`Plaster area: ${n(area)} sqft (${n(as.plasterSides)} side, ${n(as.plasterThicknessIn)} inch)\nPlaster cement (1:${n(as.plasterRatio)}): ${n(cement)} bags\nPlaster sand: ${n(sand)} cft\n`;
    }
  }
  if(p.steel&&!p.slab&&!p.concrete&&!p.wall&&!p.bricks)
    r+=`Steel rough estimate: ${n(p.a*p.b*.9*waste)} kg\n⚠ Steel design structural engineer se lazmi confirm karein.\n`;
  r+=`\nAssumptions: brick 9x4.5x3 inch, mortar ${n(as.mortarCement>0?as.mortarCement:1)}:${n(as.mortarRatio)}, RCC 1:2:4 dry factor 1.54, cement bag 50kg (1.25 cft), wastage ${n(as.wastagePct)}%.\nYe estimate hai — final quantity site par confirm karein.`;
  return r;
}
/* ===== AI chat / cost / design (offline rule-based, ported) ===== */
/* Arc AI Assistant offline knowledge base (v3.3): simple language for non-technical users.
   Keywords: Roman Urdu + English + Urdu script + basic Hindi. a=Roman Urdu (default),
   u=Urdu script (main topics), e=English (main topics). p=priority for specific topics. */
const AI_KB=[
{k:['ghar banane ke steps','ghar banane ka tareeqa','ghar kaise banayein','ghar banana hai','steps to build','build a house','construction steps','ghar banane','मकान बनाना','گھر بنانا','گھر بنانے'],
 a:'Ghar banane ke main steps tartib se:\n1) Plot ki checking aur registry/transfer\n2) Naksha (architect se) aur authority se approval\n3) Zameen ki mitti ka andaza / zaroorat par soil test\n4) Bunyad (foundation) aur DPC\n5) Deewarein (chunaai), column/beam/slab (grey structure)\n6) Plaster, farsh, darwaze/khirkiyan\n7) Bijli, plumbing, paint aur finishing\nHar stage par curing aur checking lazmi hai. Pehle budget bana lein aur 10% extra (contingency) rakhein.',
 u:'گھر بنانے کے مراحل: پلاٹ کی جانچ اور رجسٹری، نقشہ اور منظوری، بنیاد اور ڈی پی سی، دیواریں اور چھت (گرے اسٹرکچر)، پلاستر اور فرش، پھر بجلی، پلمبنگ اور پینٹ۔ ہر مرحلے پر ترائی (کیورنگ) لازمی ہے اور بجٹ میں 10 فیصد اضافی رکھیں۔',
 e:'Main steps to build a house: 1) Plot checking and registry, 2) Architect drawing + authority approval, 3) Soil check, 4) Foundation and DPC, 5) Walls, columns, beams, slab (grey structure), 6) Plaster, flooring, doors/windows, 7) Electrical, plumbing, paint and finishing. Keep 10% extra budget for surprises.'},
{k:['marla','kanal','gaj','square yard','sqft mein kitne','مرلہ','کنال','मरला','कनाल'],
 a:'Aam hisab (Punjab standard):\n• 1 marla = 272.25 sqft\n• 1 kanal = 20 marla = 5,445 sqft\n• 1 gaj (square yard) = 9 sqft\n• 5 marla = taqreeban 1,361 sqft, 10 marla = 2,722 sqft\nNote: kuch ilaqon mein marla ka size mukhtalif hota hai, registry par likha size lazmi confirm karein. Home par "Marla" calculator se exact hisab nikaalein.',
 u:'عام حساب: 1 مرلہ = 272.25 مربع فٹ، 1 کنال = 20 مرلہ = 5,445 مربع فٹ، 1 گز = 9 مربع فٹ۔ کچھ علاقوں میں مرلے کا سائز مختلف ہوتا ہے، رجسٹری پر لکھا سائز ضرور تصدیق کریں۔',
 e:'Standard sizes: 1 marla = 272.25 sqft, 1 kanal = 20 marla = 5,445 sqft, 1 square yard (gaj) = 9 sqft. Some areas use a different marla size, so confirm from the registry documents.'},
{k:['naksha approve','naksha pass','approval','authority','lda','by laws','by-laws','map approve','naksha','نقشہ','नक्शा'],
 a:'Naksha approval ke liye:\n• Pehle qualified architect se naksha banwayein (kamron ki setting, roshni, hawa ka khayal rakhein)\n• Apne shehar ki authority (masalan LDA, municipal committee waghera) ke by-laws ke mutabiq setback (aage/peeche chhodi jagah) aur manzil ki hadd confirm karein\n• Registry, CNIC aur plot documents ke sath application dein\n• Approval ke baghair construction par jurmana ya kaam rukne ka khatra hota hai\nFees aur rules shehar ke hisab se mukhtalif hote hain, authority office se confirm karein.',
 u:'نقشہ پہلے ماہر آرکیٹیکٹ سے بنوائیں، پھر اپنے شہر کی اتھارٹی کے قوانین کے مطابق منظوری لیں۔ منظوری کے بغیر تعمیر پر جرمانہ یا کام رکنے کا خطرہ ہوتا ہے۔'},
{k:['contractor','thekedaar','thekedar','mistri select','ٹھیکیدار','ठेकेदार'],
 a:'Contractor select karte waqt:\n• 2-3 contractors se rate lein aur unka purana kaam ja kar dekhein\n• Likha hua agreement lazmi karein: rate, material kis ka, kaam ki tartib, waqt\n• Payment stage-wise dein (bunyad, slab, plaster...), sari raqam advance kabhi na dein\n• Material ki quality aur quantity khud ya kisi bharose wale se check karwayein\n• Roz ka kaam dekhne ke liye apna banda ya supervisor rakhein',
 u:'ٹھیکیدار چنتے وقت 2-3 سے ریٹ لیں، پرانا کام دیکھیں، لکھا ہوا معاہدہ کریں اور ادائیگی مرحلہ وار دیں۔ ساری رقم ایڈوانس کبھی نہ دیں۔',
 e:'Choosing a contractor: get rates from 2-3 contractors, visit their previous work, sign a written agreement (rate, who supplies material, timeline), pay stage by stage, and never pay everything in advance.'},
{k:['plot khareed','plot lena','plot check','zameen khareed','plot lete','پلاٹ','प्लॉट'],
 a:'Plot lete waqt ye check karein:\n• Registry/transfer aur qabza (possession) wazeh ho, society/authority se plot ki tasdeeq karein\n• Road ki chorai, pani, bijli, sewerage ki sahulat dekhein\n• Zameen ki mitti aur aas paas pani khada hone (flood/seepage) ka andaza lagayein\n• Plot ka size naap kar confirm karein, sirf kagaz par na jayein\n• Qeemat aas paas ke rates se compare karein'},
{k:['cement quality','cement check','cement achha','cement acha','cement khareed','cement','سیمنٹ','सीमेंट'],
 a:'Cement check karna:\n• Bori par manufacturing date dekhein — 3 maah se purana cement taqat kho deta hai\n• Cement haath mein lein: thanda aur naram powder ho, ganthain (lumps) na hon\n• Rang halka sabz-surmai (grey-green) hota hai\n• 1 bori = 50 kg, volume taqreeban 1.25 cft\nStore karte waqt zameen se ooncha, khushk jagah rakhein aur deewar se hata kar rakhein.',
 u:'سیمنٹ کی بوری پر تاریخ دیکھیں، تین ماہ سے پرانا سیمنٹ طاقت کھو دیتا ہے۔ سیمنٹ نرم پاؤڈر ہو، گانٹھیں نہ ہوں۔ ایک بوری 50 کلو ہوتی ہے۔ خشک جگہ زمین سے اونچا رکھیں۔',
 e:'Checking cement: look at the manufacturing date (older than 3 months loses strength), it should feel cool and smooth with no lumps. One bag = 50 kg, about 1.25 cft. Store it dry and raised off the ground.'},
{k:['sariya quality','steel quality','sariya check','sariya ka wazan','steel weight','sariya','saria','rebar','steel','سریا','सरिया'],
 a:'Sariya (steel) ki maloomat:\n• Wazan ka formula: kg per metre = (diameter mm x diameter mm) / 162. Masalan 12mm sariya = 0.888 kg/m\n• Grade 60 sariya aam ghar ke liye istemal hota hai\n• Zyada zang (rust) wala ya patla sariya na lein, wazan tol kar confirm karein\n• Cover: slab mein 20mm, beam/column mein 40mm rakhein\n"Steel rebar" calculator se total wazan aur qeemat nikaalein. Steel ki design engineer se lazmi confirm karein.',
 u:'سریے کا وزن: کلو فی میٹر = (قطر ملی میٹر × قطر) / 162۔ مثلاً 12 ملی میٹر سریا = 0.888 کلو فی میٹر۔ زنگ آلود سریا نہ لیں اور وزن تول کر تصدیق کریں۔'},
{k:['eent quality','brick quality','eent check','eentein kitni','brick wall','eent','eentein','brick','chunaai','اینٹ','ईंट'],
 a:'Eent ki quality aur chunaai:\n• Achhi eent ka rang gehra surkh, kinare seedhay aur awaz bajane par saaf (metallic) hoti hai\n• 9 inch deewar mein taqreeban 13.5 eentein per cft lagti hain\n• Chunaai se pehle eenton ko bhigo lein, warna wo gaare ka pani kheench leti hain\n• Gaara (mortar) aam tor par 1:4 ya 1:6, joints stagger rakhein\n• Deewar ko 3 din nam (curing) rakhein\nExact tadaad ke liye "Brick Wall" calculator use karein.',
 u:'اچھی اینٹ کا رنگ گہرا سرخ اور آواز صاف ہوتی ہے۔ 9 انچ دیوار میں تقریباً 13.5 اینٹیں فی مکعب فٹ لگتی ہیں۔ چنائی سے پہلے اینٹیں بھگوئیں اور دیوار کو 3 دن نم رکھیں۔'},
{k:['concrete mix','mix ratio','concrete ratio','ratio kya','concrete','کنکریٹ','कंक्रीट'],
 a:'Concrete ke aam ratio:\n• PCC (neeche ki teh): 1:4:8\n• Aam RCC slab/beam: 1:2:4\n• Mazboot kaam: 1:1.5:3\nRatio ka matlab hai cement : rait : bajri. Dry volume factor 1.54 rakha jata hai. Concrete daalne ke baad curing 7-14 din lazmi hai. Quantity ke liye "Concrete mix" ya "Slab" calculator dekhein.',
 u:'کنکریٹ کے عام تناسب: پی سی سی 1:4:8، عام آر سی سی سلیب 1:2:4، مضبوط کام 1:1.5:3۔ تناسب کا مطلب ہے سیمنٹ : ریت : بجری۔ کنکریٹ کے بعد 7 سے 14 دن ترائی لازمی ہے۔',
 e:'Common concrete ratios (cement : sand : aggregate): PCC 1:4:8, normal RCC slab/beam 1:2:4, stronger work 1:1.5:3. Cure for 7-14 days after pouring.'},
{k:['rcc aur pcc','pcc aur rcc','rcc pcc farq','pcc kya','rcc kya','pcc','rcc'],
 a:'RCC aur PCC mein farq:\n• PCC (Plain Cement Concrete): baghair sariye ki concrete, bunyad ke neeche teh aur farsh ke neeche istemal hoti hai. Ratio aam 1:4:8\n• RCC (Reinforced Cement Concrete): sariye wali concrete — slab, beam, column isi se bante hain, kyunke sariya khichao (tension) bardasht karta hai. Ratio aam 1:2:4\nAsaan lafzon mein: jahan taqat aur bojh uthana ho wahan RCC, sirf satah barabar karni ho wahan PCC.',
 u:'پی سی سی بغیر سریے کی کنکریٹ ہے جو بنیاد کے نیچے تہہ کے لیے استعمال ہوتی ہے۔ آر سی سی سریے والی کنکریٹ ہے جس سے سلیب، بیم اور کالم بنتے ہیں۔'},
{k:['curing','tarai','pani kitne din','nam rakhna','کیورنگ','ترائی','क्योरिंग'],
 a:'Curing (tarai) ka matlab hai concrete/deewar ko nam rakhna taake cement poori taqat pakre:\n• Slab/beam/column: 7-14 din tak roz pani dein ya bori/geeli mitti se dhakein\n• Eenton ki deewar: kam az kam 3 din\n• Plaster: 3-4 din\nGarmi mein din mein 2-3 dafa pani dein. Curing na karne se concrete kamzor aur dararain par jati hain — ye sab se sasti mazbooti hai.',
 u:'کیورنگ یعنی کنکریٹ کو نم رکھنا۔ سلیب اور بیم کو 7 سے 14 دن، دیوار کو 3 دن اور پلاستر کو 3-4 دن پانی دیں۔ ترائی نہ کرنے سے کنکریٹ کمزور ہو جاتی ہے۔',
 e:'Curing means keeping concrete wet so cement gains full strength: slab/beam/column 7-14 days, brick walls at least 3 days, plaster 3-4 days. Skipping curing makes concrete weak and cracked.'},
{k:['shuttering','formwork','shuttering kab','شٹرنگ','शटरिंग'],
 a:'Shuttering (formwork) wo lakri/lohe ka saacha (mould) hai jis mein geeli concrete daali jati hai, taake slab/beam/column apni shakal pakre.\n• Shuttering mazboot, level mein aur sahi supports (props) ke sath ho\n• Aam tor par slab ki shuttering 14 din se pehle nahi kholte, beam ke props zyada din (taqreeban 21 din) rehte hain — lekin final faisla span aur engineer ki hidayat par karein\n• Jaldi kholne se slab jhuk ya gir sakti hai, ye khatarnaak hai',
 u:'شٹرنگ وہ سانچہ ہے جس میں گیلی کنکریٹ ڈالی جاتی ہے۔ سلیب کی شٹرنگ عام طور پر 14 دن سے پہلے نہیں کھولتے۔ جلدی کھولنے سے سلیب جھک یا گر سکتی ہے۔'},
{k:['foundation','bunyad','footing','neev','بنیاد','नींव'],
 a:'Bunyad (foundation) ghar ka bojh zameen tak pohanchati hai:\n• Gehrai mitti par depend karti hai — naram mitti mein gehri aur chori bunyad chahiye\n• Neeche PCC ki teh, phir footing, phir DPC tak chunaai\n• Steel cover aur curing ka khaas khayal rakhein\n• 2 se zyada manzil ya naram mitti ho to soil test aur engineer ki design lazmi hai\nChecklists mein "Foundation" list follow karein.',
 u:'بنیاد گھر کا بوجھ زمین تک پہنچاتی ہے۔ نرم مٹی میں گہری اور چوڑی بنیاد چاہیے۔ دو سے زیادہ منزل ہو تو مٹی کا ٹیسٹ اور انجینئر کی ڈیزائن لازمی ہے۔',
 e:'The foundation carries the house load into the ground. Soft soil needs a deeper, wider foundation. For more than 2 floors or soft soil, get a soil test and an engineer design.'},
{k:['dpc','damp proof','damp','ڈی پی سی'],
 a:'DPC (Damp Proof Course) deewar ke neeche wali wo teh hai jo zameen ki nami ko oopar deewar mein charhne se rokti hai.\n• Ye aam tor par farsh ki satah ke qareeb, poori deewar ki chorai mein musalsal (continuous) banti hai\n• DPC toot jaye ya reh jaye to deewaron par nami, namak (shora) aur paint kharab hota hai\n• Zameen se lagi deewaron par waterproofing bhi karein',
 u:'ڈی پی سی دیوار کے نیچے وہ تہہ ہے جو زمین کی نمی کو اوپر چڑھنے سے روکتی ہے۔ یہ پوری دیوار میں مسلسل ہونی چاہیے، ورنہ دیواروں پر نمی اور شورا آ جاتا ہے۔'},
{k:['waterproof','seepage','leakage','leak','nami','shora','namak','واٹر پروف','सीपेज'],
 a:'Seepage/nami ka ilaaj pehle wajah dhoondhne se hota hai:\n• Chhat se leak: chhat ki waterproofing aur pani ki nikasi (slope) theek karein\n• Bathroom se: farsh ki waterproofing kar ke pani bhar kar test karein\n• Zameen se nami: DPC check karein, bahir ki deewar par waterproof coating karein\n• Pipe leak ho to pehle plumbing theek karein, phir plaster/paint\nSirf paint karne se seepage nahi rukti, andar ki wajah khatam karna lazmi hai.',
 u:'سیپیج کا علاج پہلے وجہ تلاش کرنے سے ہوتا ہے: چھت کی واٹر پروفنگ، باتھ روم کی واٹر پروفنگ یا ڈی پی سی چیک کریں۔ صرف پینٹ کرنے سے نمی نہیں رکتی۔',
 e:'Fix seepage by finding the source first: roof waterproofing and drainage slope, bathroom floor waterproofing with a ponding test, or a broken DPC. Paint alone will not stop dampness.'},
{k:['plaster','پلاستر','प्लास्टर'],
 a:'Plaster ki maloomat:\n• Motai aam tor par 12mm (0.5 inch), ratio 1:4 ya 1:6 (cement : rait)\n• Deewar pehle saaf aur nam karein, phir plaster karein\n• Plaster ke baad 3-4 din curing karein\n• Bohat mota plaster ek sath karne se dararain parti hain\nQuantity ke liye "Plaster" calculator use karein.',
 u:'پلاستر کی موٹائی عام طور پر 12 ملی میٹر اور تناسب 1:4 یا 1:6 ہوتا ہے۔ دیوار پہلے صاف اور نم کریں اور پلاستر کے بعد 3-4 دن ترائی کریں۔'},
{k:['paint','rang karna','putty','primer','پینٹ','पेंट'],
 a:'Paint ka sahi tareeqa:\n• Pehle deewar ki dararain bharein, phir primer, phir putty (agar smooth finish chahiye), phir 2 coat paint\n• Coverage taqreeban 100-140 sqft per litre per coat\n• Har coat ko sookhnay dein, geeli deewar par paint na karein\n• Bahir ki deewar ke liye weather-shield type paint behtar hai\n"Paint" calculator se litre aur qeemat nikaalein.',
 u:'پینٹ سے پہلے دراڑیں بھریں، پرائمر لگائیں، پھر دو کوٹ پینٹ کریں۔ کوریج تقریباً 100 سے 140 مربع فٹ فی لیٹر فی کوٹ ہوتی ہے۔'},
{k:['tile','tiles','marble','farsh','ٹائل','टाइल'],
 a:'Tile/marble ki maloomat:\n• Order karte waqt 10% wastage (toot phoot/cutting) rakhein\n• Bathroom farsh mein drain ki taraf halki dhalan (slope) lazmi hai\n• Tiles ke darmiyan joints barabar rakhein aur grout bharein\n• Lagane ke baad tap kar ke check karein — khokhli (hollow) awaz wali tile dobara lagegi\n• Marble thanda aur mazboot hai lekin polish aur dekh bhal mangta hai, tile safai mein asaan hai\n"Tile" calculator quantity de dega.',
 u:'ٹائل منگواتے وقت 10 فیصد اضافی رکھیں۔ باتھ روم کے فرش میں نالی کی طرف ڈھلان لازمی ہے اور جوڑوں میں گراؤٹ بھریں۔'},
{k:['bijli','wiring','electrical','mcb','earthing','wire','بجلی','बिजली'],
 a:'Bijli (electrical) ke bunyadi usool:\n• Wire ka size load ke mutabiq ho — patli wire garam ho kar aag ka sabab ban sakti hai\n• Har circuit ke liye sahi rating ka MCB aur DB board lazmi hai\n• Earthing lazmi karwayein, ye jaan bachati hai\n• Concealed wiring slab/deewar ke waqt hi plan karein, baad mein tor phor mehngi parti hai\n• Kaam hamesha tajurba kaar electrician se karwayein\nLoad ka hisab "Electrical Work" calculator se nikaalein.',
 u:'تار کا سائز لوڈ کے مطابق ہو، ہر سرکٹ کے لیے ایم سی بی اور ارتھنگ لازمی ہے۔ کام ہمیشہ تجربہ کار الیکٹریشن سے کروائیں۔'},
{k:['plumbing','pani ki pipe','pipe','tanki','water tank','پلمبنگ','प्लंबिंग'],
 a:'Plumbing ki maloomat:\n• Pipe achhi quality ka lein, joints par leak test lazmi karein (deewar band karne se pehle)\n• Upar wali tanki (overhead) jitni oonchi hogi, pani ka pressure utna behtar hoga\n• Har bathroom/kitchen ke liye alag valve rakhein taake marammat asaan ho\n• Tanki ka overflow aur vent lazmi rakhein\n"Plumbing" calculator se pipe aur fitting ka estimate nikaalein.',
 u:'پائپ اچھی کوالٹی کا لیں اور دیوار بند کرنے سے پہلے لیک ٹیسٹ لازمی کریں۔ اوپر والی ٹنکی جتنی اونچی ہوگی پانی کا پریشر اتنا بہتر ہوگا۔'},
{k:['sewerage','drainage','septic','gutter','naali','nikasi','سیوریج'],
 a:'Sewerage/drainage ke usool:\n• Pipe mein nikasi ki taraf halki dhalan (slope) lazmi hai, warna pani khada ho kar blockage karega\n• Mod (bend) par manhole/inspection chamber rakhein taake safai asaan ho\n• Septic tank ghar ki bunyad se door aur sahi size ka banayein\n• Barish ke pani ki nikasi alag plan karein\n"Sewerage" calculator se pipe ka estimate nikaalein.'},
{k:['solar','panel','inverter','battery','سولر','सोलर'],
 a:'Solar system ki bunyadi maloomat:\n• Pehle apna load ginain: pankhe, lights, fridge, AC — kitne watt, kitne ghante\n• Panel ki capacity rozana energy aur dhoop ke ghanton par depend karti hai\n• Inverter load se taqreeban 30% bara rakhein\n• Battery sirf backup ke liye hoti hai, din mein panel seedha load chalata hai (hybrid system)\n"Solar" calculator mukammal sizing de dega.',
 u:'سولر کے لیے پہلے اپنا لوڈ گنیں: پنکھے، لائٹس، فریج، اے سی۔ انورٹر لوڈ سے تقریباً 30 فیصد بڑا رکھیں۔ سولر کیلکولیٹر مکمل سائزنگ دے دے گا۔',
 e:'For solar, first list your load in watts and hours. Inverter should be about 30% bigger than the load. The Solar calculator gives full sizing.'},
{k:['per sqft','kharcha kitna','kitna kharcha','banane ka kharcha','banane ki cost','total kharcha','cost','kharcha','kharch','estimate','budget','rate','price','لاگت','खर्चा'],
 a:'Ghar banane ka rough kharcha (Pakistan):\n• Grey structure + aam finishing mila kar taqreeban PKR 4,500-7,500 per sqft par jata hai\n• Sirf grey structure is se kam, premium finishing is se zyada ho sakti hai\n• Shehar, material ke rate aur design se farq parta hai, rates waqt ke sath badalte hain\nArc AI Cost Estimator se apne plot ka rough estimate lein, phir har material ke liye alag calculators se tafseeli estimate banayein. 10% contingency lazmi rakhein.',
 u:'گھر بنانے کا تخمینی خرچ تقریباً 4,500 سے 7,500 روپے فی مربع فٹ آتا ہے، شہر اور کوالٹی کے حساب سے فرق پڑتا ہے۔ 10 فیصد اضافی بجٹ ضرور رکھیں۔',
 e:'Rough house cost in Pakistan is about PKR 4,500-7,500 per sqft including grey structure and normal finishing, depending on city and quality. Keep 10% contingency.'},
{k:['loan','qarz','bank se','paisay plan','budget plan','قرض'],
 a:'Budget/loan plan karte waqt:\n• Kul kharcha stage-wise baantein: bunyad, grey structure, finishing — finishing aksar sab se mehngi parti hai\n• 10% contingency (achanak kharcha) alag rakhein\n• Bank loan ke liye aam tor par registry, naksha approval aur income proof chahiye hota hai; sharait bank se confirm karein\n• Qist apni mahana aamdani ke hisab se rakhein, sara budget qarz par na rakhein\n• Material rates barhne ka risk bhi zehen mein rakhein'},
{k:['safety','hifazat','helmet','scaffold','حفاظت'],
 a:'Site safety ke bunyadi usool:\n• Oonchai par kaam ho to mazboot scaffold/bans bandhai aur safety belt istemal karein\n• Khudai (excavation) gehri ho to kinare girne se bachao karein, bachon ko site se door rakhein\n• Bijli ki taaron aur geele haathon se bijli ke kaam se bachein\n• Sariya ke kinare, keelein aur tooti lakri saaf rakhein\n• Mazdooron ko helmet, dastane aur jootay dein — chhota kharcha, bari hifazat'},
{k:['mausam','season','garmi mein concrete','barish mein','sardi mein','موسم'],
 a:'Mausam ka construction par asar:\n• Sakht garmi mein concrete jaldi sookhti hai — subah/shaam daalein aur curing zyada karein\n• Barish mein khudai aur bunyad ka kaam mushkil hota hai, pani khada na hone dein\n• Sakht sardi mein concrete ki taqat der se banti hai, curing ka waqt barhayein\n• Aam tor par halka mausam (bahaar/khizan) construction ke liye sab se behtar hota hai'},
{k:['beam','column','slab kya','lintel','بیم','کالم','لنٹل'],
 a:'Beam, column, slab aur lintel asaan lafzon mein:\n• Column: khada satoon jo oopar ka bojh bunyad tak le jata hai\n• Beam: leti hui mazboot patti jo slab ka bojh column tak pohanchati hai\n• Slab: chhat/farsh ki RCC teh jis par hum chalte hain\n• Lintel: darwaze/khirki ke oopar wali chhoti beam jo oopar ki deewar ka bojh uthata hai\nIn sab ke size aur sariya engineer ki design se hona chahiye.'},
{k:['deewar kitni moti','deewar motai','9 inch deewar','4.5 inch','wall thickness'],
 a:'Deewar ki motai:\n• Bahir ki aur bojh uthane wali deewar aam tor par 9 inch hoti hai\n• Andar ki partition deewar 4.5 inch ho sakti hai (jagah bachti hai)\n• 4.5 inch deewar par bhari cheezain latkana aur darwaza lagana mushkil hota hai\n• Frame structure (column/beam) mein deewar sirf parda hoti hai, bojh column uthata hai'},
{k:['chhat','roof','insulation','garmi chhat','false ceiling','چھت','छत'],
 a:'Chhat ke baray mein:\n• RCC slab chhat mazboot aur dairpa hoti hai, lekin garmi mein tapti hai\n• Garmi kam karne ke liye chhat par insulation, safed coating ya false ceiling madad karti hai\n• Chhat par pani khada na ho — nikasi ki dhalan aur waterproofing lazmi hai\n• Slab ki motai aur sariya span ke hisab se engineer tay karein\n"Slab" calculator se concrete aur sariya ka estimate nikaalein.'},
{k:['seedhi','staircase','stair','سیڑھی','सीढ़ी'],
 a:'Seedhi (staircase) ka aaram deh size:\n• Har step ki oonchai (riser) taqreeban 6-7 inch\n• Step ki chorai (tread) taqreeban 10-11 inch\n• Seedhi ki chorai kam az kam 3 ft rakhein\n• Railing lazmi lagayein, khaas tor par bachon aur buzurgon ke liye\n"Staircase" calculator se steps aur concrete ka hisab nikaalein.'},
{k:['darwaza','khirki','window','door size','ventilation','roshni','دروازہ','کھڑکی'],
 a:'Darwaze/khirki aur roshni hawa:\n• Main darwaza aam tor par 3.5-4 ft chora, kamre ka darwaza 3 ft, bathroom 2.5 ft hota hai\n• Har kamre mein khirki is tarah rakhein ke roshni aur hawa dono aayein (cross ventilation behtreen hai)\n• Khirki par jaali (grill) aur machhar jaali ki jagah pehle plan karein\n• Chaukhat achhi lakri/lohe ki lein, deemak se bachao karein'},
{k:['kitchen','bawarchi','کچن'],
 a:'Kitchen banate waqt:\n• Sink, choolha aur fridge qareeb rakhein (work triangle) taake kaam asaan ho\n• Chimney/exhaust aur khirki lazmi hai, warna dhuwan aur garmi bharti hai\n• Counter ki oonchai taqreeban 34-36 inch aaram deh hoti hai\n• Farsh par anti-slip tile lagayein\nArc AI Design Ideas mein kitchen ke mazeed ideas milenge.'},
{k:['bathroom','washroom','باتھ روم'],
 a:'Bathroom banate waqt:\n• Farsh ki waterproofing kar ke pani bhar kar test lazmi karein\n• Farsh mein drain ki taraf dhalan rakhein\n• Deewar par kam az kam 7 ft tak tile lagayein\n• Ventilation ke liye khirki ya exhaust fan lazmi hai\n• Concealed plumbing ki jagah pehle plan karein, baad ki tor phor mehngi hai'},
{k:['deemak','termite','دیمک','दीमक'],
 a:'Deemak (termite) se bachao:\n• Bunyad ke waqt anti-termite chemical treatment karwana sab se mufeed hai\n• Lakri ke darwaze/chaukhat par deemak-rok polish/chemical lagayein\n• Deewar se lagi lakri aur kagaz/gatta site par na chhodein\n• "Anti Termite" calculator se chemical ki miqdar nikaalein'},
{k:['mitti test','soil test','mitti kaisi','zameen naram','مٹی'],
 a:'Mitti (soil) ki jaanch:\n• Naram, bhurbhuri ya pani wali mitti par bunyad gehri/chori karni parti hai\n• 2 se zyada manzil, basement ya naram mitti ho to soil test lazmi karwayein\n• Aas paas ke gharon mein dararain ya jhukao dekhein, ye mitti ki nishani hoti hai\n• Arc AI Structure Design mein mitti ki qism select kar ke ibtedai tajweez le sakte hain, lekin final design engineer se karwayein'},
{k:['zalzal','zalzala','earthquake','seismic','زلزلہ'],
 a:'Zalzale se hifazat ke liye:\n• Column/beam ka frame mazboot aur bandha hua (ties/rings sahi fasle par) hona chahiye\n• Deewarein frame ke sath juri hon, bhari chhat aur ghair zaroori bojh kam rakhein\n• Apne shehar ka seismic zone maloom karein (Arc AI Structure Design mein zone select hota hai)\n• Zalzala-prone ilaqe mein engineer ki design lazmi hai, thumb rule par bharosa na karein'},
{k:['darar','crack','دراڑ'],
 a:'Deewar ki dararain (cracks):\n• Baal jaisi bareek dararain aksar plaster ki hoti hain, bhar kar paint ho jata hai\n• Chori, terhi (diagonal) ya barhti hui darar khatre ki nishani hai — bunyad baithne ya bojh ki wajah ho sakti hai\n• Darwaze/khirki ke konon se nikalti darar par khaas tawajjo dein\n• Shak ho to engineer ko dikhayein, sirf plaster se chhupana khatarnaak ho sakta hai'},
{k:['renovation','marammat','purana ghar','repair','مرمت'],
 a:'Purane ghar ki marammat/renovation:\n• Pehle structure check karein: bunyad, deewarein, chhat ki halat\n• Seepage aur plumbing ki leak pehle theek karein, phir plaster/paint\n• Bijli ki purani wiring badalna hifazat ke liye zaroori ho sakta hai\n• Budget ka 15-20% extra rakhein, purane kaam mein chhupi kharabiyan nikalti hain'},
{k:['doosri manzil','dusri manzil','floor add','manzil barhana','upar manzil'],
 a:'Oopar manzil barhane se pehle:\n• Ye confirm karein ke bunyad aur column extra bojh utha sakte hain — engineer se check lazmi hai\n• Purani chhat ki halat aur sariye ke starter (nikle hue sariye) dekhein\n• Authority se approval ki zaroorat bhi par sakti hai\n• Baghair checking manzil barhana khatarnaak hai'},
{k:['boundary wall','char deewari','boundary'],
 a:'Boundary wall ke liye:\n• Aam oonchai 5-7 ft hoti hai, har 10-12 ft par pillar (satoon) dein taake deewar na gire\n• Neeche chhoti bunyad aur DPC lazmi hai\n• Main gate ki chorai gari ke hisab se rakhein (aam 10-12 ft)\n• "Brick Wall" calculator se eent, cement aur rait ka hisab nikaalein'},
{k:['wastage','zaya kitna','extra material','ضیاع'],
 a:'Material mein wastage (zaya) kitna rakhein:\n• Eent/tile: 5-10%\n• Cement/rait/bajri: taqreeban 5%\n• Sariya cutting: 3-5%\n• Paint: 5-10%\nCalculators mein wastage ka option pehle se hota hai, wahan apne hisab se badal sakte hain. Bohat zyada material ek sath mangwana bhi nuqsan hai, khaas tor par cement.'},
{k:['material khareed','material check','rate compare','khareedna','خریدنا'],
 a:'Material khareedne ke usool:\n• 2-3 dukano se rate lein, delivery charges samet compare karein\n• Delivery par miqdar aur quality khud check karein (bori ginti, rait/bajri ka truck naap)\n• Rait saaf ho, mitti/gandagi zyada na ho; bajri mein mitti ke dhele na hon\n• Cement hamesha taaza date wala lein\n• Bill/receipt lazmi lein, baad mein kaam aata hai'},
{k:['rait','sand quality','sand','ریت','रेत'],
 a:'Rait (sand) ki quality:\n• Saaf rait haath mein ragadne par haath ganda nahi karti, mitti zyada ho to gaara kamzor hota hai\n• Rait mein namak/shora na ho, warna deewaron par safedi aati hai\n• Plaster ke liye bareek, concrete ke liye darmiyani/moti rait behtar hai\n• "Sand Quality Check" calculator se silt ka hisab nikaalein'},
{k:['bajri','crush','aggregate','بجری'],
 a:'Bajri/crush ki quality:\n• Saaf, sakht aur mukhtalif size ke dane hon, mitti ke dhele aur naram pathar na hon\n• Aam concrete ke liye 3/4 inch (20mm) crush istemal hota hai\n• Gandi bajri concrete ko kamzor karti hai, zaroorat par dho lein'},
{k:['ac load','ac kitne ton','cooling','اے سی'],
 a:'AC ka size kamre par depend karta hai:\n• Chhota kamra (100-120 sqft): taqreeban 1 ton\n• Darmiyana kamra (150-200 sqft): 1.5 ton\n• Bara kamra/lounge: 2 ton ya zyada\nDhoop wali deewar, oonchi chhat aur zyada log hon to size barh jata hai. "AC Load" calculator se hisab nikaalein. Inverter AC bijli kam khata hai.'},
{k:['qibla','compass','قبلہ'],
 a:'Qibla direction ke liye Site Tools mein "Qibla Direction" kholein, location allow karein ya latitude/longitude likhein, phir compass se us bearing par rukh karein.'},
{k:['design ideas','interior','ghar ka design','kamra design','design'],
 a:'Design ke liye AI section mein "Arc AI Design Ideas" try karein — kitchen, bathroom, bedroom aur lounge ke ideas milenge. Bunyadi usool: har kamre mein roshni aur hawa, storage ki jagah, aur bijli ke points pehle plan karein. Proper naksha hamesha qualified architect se banwayein.'},
{k:['estimate kaise','quantity nikaal','quantity kaise','hisab kaise','calculator kaise'],
 a:'Quantity/estimate nikaalne ka asaan tareeqa:\n• Home screen par mutaliqa calculator kholein (masalan Brick Wall, Slab, Plaster)\n• Lambai, chorai, motai likhein — estimate likhtay hi update hota hai\n• Advanced options mein ratio, wastage aur rates likh kar qeemat bhi nikaalein\n• "Save estimate" se mehfooz karein aur share bhi kar sakte hain\nBol kar hisab ke liye Arc AI Voice Calculator bhi hai.'},
{k:['mazdoor','labour rate','mistri rate','theka labour','مزدور'],
 a:'Mazdoori/theke ki aqsaam:\n• Sirf labour rate: material aap ka, kaam contractor ka — quality par control zyada rehta hai\n• With material rate: sab kuch contractor ka — asaan lekin quality check lazmi hai\n• Rozana (daily wage) mazdoor chhote kaam ke liye theek hai\nRate shehar aur kaam ke hisab se mukhtalif hota hai, likha agreement aur stage-wise payment lazmi rakhein.'},
{k:['shukriya','thanks','thank you','شکریہ'],
 a:'Bohat shukriya! Koi aur sawal ho to poochein — masalan eent, cement, sariya, curing, kharcha ya ghar banane ke steps. Quantity ke liye home screen ke calculators bhi hazir hain.'}
];
function aiAnswer(qRaw){
  const q=' '+String(qRaw).toLowerCase().replace(/[؟?.,!;:()"]/g,' ')+' ';
  if(/^\s*(salam|assalam|hello|hi|hey|aoa)\b/.test(q)&&q.trim().length<30)
    return'Wa alaikum assalam! Main ARC VISION ka Arc AI assistant hun. Aap mujh se ghar banane ke steps, marla/kanal, naksha approval, contractor, cement, sariya, eent, curing, shuttering, RCC/PCC, seepage, bijli, plumbing, solar ya kharche ke baray mein pooch sakte hain. Neeche diye gaye sawalon par tap kar ke bhi try karein.';
  let best=null,bestScore=0;
  for(const topic of AI_KB){
    let score=topic.p||0,hit=false;
    for(const kw of topic.k){
      const matched=/^[a-z0-9 ]+$/.test(kw)
        ?new RegExp('(^|[^a-z0-9])'+escRe(kw)).test(q)
        :q.includes(kw);
      if(matched){hit=true;score+=Math.min(kw.length,24);}
    }
    if(hit&&score>bestScore){bestScore=score;best=topic;}
  }
  if(best){
    const urduScript=/[\u0600-\u06FF]/.test(qRaw);
    const romanUrdu=/\b(kya|kaise|kitna|kitni|kitne|hai|hain|mein|ke liye|ghar|deewar|chhat|bana|karna|karein|wala|wali|aur|nahi|chahiye)\b/.test(q);
    const lang=(typeof LANG==='string')?LANG:'roman';
    if((urduScript||lang==='ur')&&best.u)return best.u;
    if(!romanUrdu&&!urduScript&&lang==='en'&&best.e)return best.e;
    return best.a;
  }
  return'Maazrat, is sawal ka exact jawab mere offline knowledge mein nahi mila. Aap in topics par pooch sakte hain:\n• Ghar banane ke steps, plot, marla/kanal, naksha approval\n• Contractor select karna, material khareedna/check karna\n• Cement, sariya, eent, rait, bajri ki quality\n• Curing, shuttering, RCC/PCC, DPC, waterproofing/seepage\n• Plaster, paint, tile/marble, bijli, plumbing, sewerage, solar\n• Kharcha per sqft, budget/loan, safety, mausam\nMasalan poochein: "Curing kitne din karni chahiye?" ya "5 marla mein kitne sqft hote hain?"\nQuantity ke liye home screen ke 62 calculators use karein, ya Arc AI Voice Calculator mein bol kar hisab nikaalein.';
}
function aiCostEstimate(plotSqft,floors,quality,ratePerSqft){
  const covered=plotSqft*floors*.85,names=['Economy','Standard','Premium'],total=covered*ratePerSqft;
  return `Covered area (approx): ${n(covered)} sqft\nQuality: ${names[quality]}\nRate: PKR ${n(ratePerSqft)} /sqft\nEstimated total: PKR ${n(total)}\nRange: PKR ${n(total*.9)} - ${n(total*1.15)}\n\nBreakdown (approx):\n• Grey structure (55%): PKR ${n(total*.55)}\n• Finishing (25%): PKR ${n(total*.25)}\n• Electrical + plumbing (12%): PKR ${n(total*.12)}\n• Labour share shamil hai; material taqreeban 60%, labour 40%\n• Contingency (8%): PKR ${n(total*.08)}\n\nNote: Ye sirf rough planning estimate hai. Shehar, material rates aur design ke hisab se farq ho sakta hai.`;
}
function aiDesignIdeas(room,style,L,W){
  L=+L||0;W=+W||0;const area=L*W;
  const sizeNote=area>0?('\n\nAap ka size: '+n(L)+' x '+n(W)+' ft ('+n(area)+' sqft) — '+
    (area<60?'chhoti jagah: halke rang, wall-mounted storage, bara aaina, kam lekin multi-use furniture rakhein.':
     area<150?'darmiyani jagah: ek accent wall, storage deewar ke sath, darmiyan mein khuli jagah rakhein.':
     'bari jagah: zones banayein (baithak/khana/kaam), bara rug aur layered lighting rakhein.')+
    (room==='Kitchen'?' Counter ki kul lambai taqreeban '+n(Math.max(L+W-4,4))+' ft ban sakti hai; work triangle sink-stove-fridge 4-9 ft ke andar rakhein, counter height 34-36 inch.':'')+
    (room==='Bathroom'?' '+(area<35?'Chhote bathroom mein wall-hung commode aur corner shower behtar hai.':'Shower area alag glass partition se banayein.')+' Drain ki taraf slope lazmi.':'')+
    (room==='Bedroom'?' Bed ke dono taraf kam az kam 2 ft jagah aur wardrobe ke samne 3 ft guzarne ki jagah rakhein.':'')+
    (room==='Dining'?' Table ke chaaron taraf kursi nikaalne ke liye kam az kam 3 ft jagah rakhein.':'')+
    (room==='Drawing Room'?' Sofa arrangement mehmanon ke liye U ya L shape mein, darmiyan table 18 inch fasle par.':'')+
    (room==='Porch'?' Gari ke liye kam az kam 9 x 16 ft saaf jagah, floor anti-slip aur slope bahir ki taraf.':'')+
    (room==='Terrace'?' Waterproofing + slope drain ki taraf, planter boxes kinaron par, shade ke liye pergola soch sakte hain.':'')):'';
  const bases={'Kitchen':'• Work triangle: sink, stove aur fridge qareeb rakhein\n• Chimney/exhaust lazmi, window roshni ke liye\n• Counter height 34-36 inch\n• Floor par anti-slip tiles',
  'Bathroom':'• Drain ki taraf slope aur waterproofing test\n• Ventilation window ya exhaust fan\n• Wall tiles kam az kam 7 ft tak\n• Concealed plumbing ke liye pehle plan karein',
  'Bedroom':'• Bed ki deewar par accent colour/texture\n• Wardrobe ke liye 2 ft depth jagah\n• Cross ventilation ke liye do taraf khirkiyan\n• Warm light (3000K) sukoon ke liye',
  'Living / TV Lounge':'• TV wall par paneling ya stone texture\n• False ceiling mein cove light\n• Bara window natural light ke liye\n• Furniture layout pehle sketch karein',
  'Dining':'• Table ke oopar pendant light (table se 30-36 inch oopar)\n• Ek deewar par crockery unit / buffet\n• Wash basin qareeb rakhein\n• Floor par bara rug table ke neeche',
  'Drawing Room':'• Mehmanon ke liye alag entry aur privacy\n• Sofa U/L arrangement, accent wall\n• False ceiling cove light\n• Parday floor tak, halke rang',
  'Porch':'• Anti-slip floor tiles, slope bahir ki taraf\n• Gate ke paas planter aur light\n• Ceiling par weather-proof light/fan point\n• Gari ke liye saaf 9 x 16 ft jagah',
  'Terrace':'• Waterproofing aur drain slope lazmi\n• Planter boxes aur baithne ki jagah\n• Pergola/shade aur outdoor light\n• Railing mazboot aur oonchi rakhein'};
  const tips={'Modern':'Style (Modern): saaf lines, grey + gold accents, minimal furniture, bari khirkiyan.',
  'Classic':'Style (Classic): moulding, warm wood tones, symmetry aur traditional lights.',
  'Minimal':'Style (Minimal): halke rang, kam furniture, chhupi hui storage, zyada khuli jagah.'};
  return room+' design ideas:\n'+(bases[room]||'• Natural light aur ventilation sab se pehle\n• Har room mein storage ki jagah rakhein\n• Electrical points pehle plan karein')
    +'\n\n'+(tips[style]||'Style: apni pasand ke rang aur material muntakhib karein.')
    +sizeNote+'\n\nNote: Ye general ideas hain — final design architect se karwayein.';
}
/* ===== Checklists (ported) ===== */
const CHECKLISTS=[
["Foundation / Bunyad","Site layout aur marking check karein","Excavation depth drawing ke mutabiq ho","Soil ki halat inspect karein","PCC level aur thickness check karein","Steel size, spacing aur cover check karein","Formwork mazboot aur level mein ho","Concrete mix ratio confirm karein","Curing kam az kam 7 din karein"],
["Brickwork / Chunaai","Achhi quality ki bricks select karein","Bricks ko pehle bhigo lein","Line, level aur plumb check karein","Vertical joints stagger rakhein","Mortar ratio drawing ke mutabiq ho","Door/window openings ki jagah confirm karein","Chunaai ko 3 din nam rakhein"],
["Concrete / Slab","Steel drawing se verify karein","Bar spacing aur cover blocks check karein","Shuttering level aur supports check karein","Electrical conduits pehle daal dein","Concrete vibration sahi tareeqay se karein","Slab ko 7-14 din curing karein","Shuttering waqt par kholein"],
["Plaster & Paint","Surface saaf aur nam karein","Plaster thickness uniform rakhein","Corners aur edges seedhay rakhein","Plaster curing karein","Paint se pehle primer lagayein","Har coat ko sookhnay dein","Touch-up aakhir mein karein"],
["Tiles / Marble","Tile level aur slope (bathroom) check karein","Bonding material sahi ratio mein ho","Joints barabar rakhein","Grout bhar kar extra saaf karein","Hollow tiles tap kar ke check karein"],
["Electrical","Approved drawings check karein","Wire size load ke mutabiq ho","Earthing lazmi karein","DB mein MCB sahi rating ke hon","Switch boards ki height standard rakhein","Final testing karein"],
["Plumbing","Pipe material aur rating confirm karein","Slope drainage ki taraf ho","Joints leak test karein","Valve access ki jagah rakhein","Water tank overflow aur vent check karein"],
["DPC / Waterproofing","DPC drawing se type confirm karein","DPC layer musalsal (continuous) rakhein","Zameen se lagi deewarein waterproof karein","DPC ko nuqsan se bachayein","Bathroom waterproofing test karein"]];
/* ===== Arc AI Structure Design (preliminary, ported) ===== */
function structurePropose(inp){
  const maxSpacing=inp.buildingType==='Commercial'?18:15;
  const baysX=Math.max(1,Math.ceil(inp.lengthFt/maxSpacing)),baysY=Math.max(1,Math.ceil(inp.widthFt/maxSpacing));
  const spacingX=inp.lengthFt/baysX,spacingY=inp.widthFt/baysY,columns=(baysX+1)*(baysY+1);
  const coveredArea=inp.lengthFt*inp.widthFt*inp.floors;
  let colIn=inp.floors<=2?12:inp.floors<=4?15:18; if(inp.seismicZone>=3)colIn+=3;
  const columnSize=colIn+' x '+colIn+' inch';
  let beamDepth=Math.round(Math.max(spacingX,spacingY)*12/12);beamDepth=Math.max(12,Math.min(beamDepth,30));
  const beamSize='9 x '+beamDepth+' inch';
  const slabIn=Math.max(5,Math.min(Math.max(spacingX,spacingY)*12/28,8));
  const slabThickness=slabIn.toFixed(1)+' inch';
  const foundation=inp.soil==='Soft'?'Raft foundation ya piles tajweez hai (naram mitti) — soil test lazmi'
    :inp.soil==='Hard'?'Isolated pad footings (sakht mitti), size taqreeban '+(inp.floors<=2?'4 x 4 ft':'5 x 5 ft')+' per column'
    :'Isolated / combined footings, size taqreeban '+(inp.floors<=2?'4.5 x 4.5 ft':'5.5 x 5.5 ft')+' per column';
  const concreteCft=coveredArea*.45,cementBags=(concreteCft*1.54/5.5)/1.25;
  const steelKg=coveredArea*(inp.seismicZone>=3?4.5:3.8),roughCost=coveredArea*inp.ratePerSqft;
  const summary=`AI STRUCTURE DESIGN — PRELIMINARY PROPOSAL\nARC VISION CONSTRUCTION\n\nPlot/Building: ${inp.lengthFt.toFixed(0)} x ${inp.widthFt.toFixed(0)} ft, ${inp.floors.toFixed(0)} floor(s), ${inp.buildingType}\nShehar: ${inp.city} · Seismic zone: ${inp.seismicZone} · Mitti: ${inp.soil}\nPlan reference: ${inp.planUploaded?'upload kiya gaya (reference ke tor par)':'upload nahi kiya gaya'}\n\nCOLUMN GRID\n• Bays: ${baysX} x ${baysY}, spacing ${spacingX.toFixed(1)} ft x ${spacingY.toFixed(1)} ft\n• Total columns: ${columns}\n\nMEMBER SIZES (thumb-rule estimate)\n• Column: ${columnSize}\n• Beam: ${beamSize}\n• Slab thickness: ${slabThickness}\n• Foundation: ${foundation}\n\nROUGH QUANTITIES\n• Covered area: ${f0(coveredArea)} sqft\n• Concrete: ${f0(concreteCft)} cft\n• Cement: ${f0(cementBags)} bags (approx)\n• Steel: ${f0(steelKg)} kg (approx)\n• Rough cost @ PKR ${f0(inp.ratePerSqft)}/sqft: PKR ${f0(roughCost)}\n\n⚠ Ye AI-assisted PRELIMINARY proposal hai, certified structural design nahi. Construction se pehle licensed structural engineer se mukammal design (soil test, load calculation, drawings) lazmi karwayein.`;
  return{baysX,baysY,spacingX,spacingY,columns,coveredArea,columnSize,beamSize,slabThickness,foundation,concreteCft,cementBags,steelKg,roughCost,summary};
}

/* ===== Icons (original inline SVG) ===== */
const ICON_PATHS={
brick:'M3 7h18M3 12h18M3 17h18M8 7v5M16 7v5M12 12v5M6 17v3M18 17v3M3 4h18v16H3z',
slab:'M3 8h18M5 8v9M19 8v9M3 17h18M8 12h8',
column:'M7 3h10M7 21h10M9 3v18M15 3v18M9 8h6M9 16h6',
beam:'M3 9h18M3 15h18M6 9v6M12 9v6M18 9v6',
door:'M6 21V4h12v17M6 21h12M15 12h.01',
tile:'M4 4h16v16H4zM4 12h16M12 4v16',
plaster:'M5 20L14 11M14 4l6 6-4 4-6-6zM4 21h7',
paint:'M5 4h11v6H5zM16 7h4v5h-8v3M10 15h4v6h-4z',
block:'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',
dig:'M14 4l6 6M12 6l6 6-8 8H5v-5zM4 21h16',
shield:'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6zM9 12l2 2 4-4',
stairs:'M4 20h5v-5h5v-5h6M4 20V9',
home:'M4 11l8-7 8 7M6 10v10h12V10',
roof:'M3 12L12 4l9 8M7 12v8h10v-8',
tank:'M6 5h12v14H6zM6 10c2-1 4 1 6 0s4 1 6 0M6 15c2-1 4 1 6 0s4 1 6 0',
scale:'M12 4v13M6 7h12M6 7l-3 6h6zM18 7l-3 6h6zM8 21h8M12 17v4',
pillar:'M5 4v16M12 4v16M19 4v16M3 8h18',
plot:'M5 5h14v14H5zM5 5l14 14M19 5L5 19',
mix:'M6 20h12M8 20l2-9h4l2 9M12 4v7M9 6l3-2 3 2',
survey:'M12 4l8 16H4zM12 4v16M7 14h10',
level:'M4 18h16M7 18V8h10v10M12 8V5M9 13h6',
slope:'M4 19L20 7M4 19h16M20 7v12',
steel:'M5 19L19 5M8 5h11v11M5 8v11',
girder:'M4 6h16M4 18h16M12 6v12M7 6v12M17 6v12',
road:'M7 21L10 3M17 21L14 3M12 18v-3M12 12V9M12 6V4',
curve:'M5 20c8 0 14-6 14-15M5 14c5 0 8-3 8-9',
solar:'M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
bolt:'M13 2L4 14h6l-1 8 9-12h-6z',
drop:'M12 3c3 4 6 7 6 11a6 6 0 11-12 0c0-4 3-7 6-11z',
check:'M5 12l5 5 9-11M4 20h16',
compass:'M12 21a9 9 0 100-18 9 9 0 000 18zM15 9l-2 5-4 1 2-5z',
mic:'M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4',
chat:'M4 5h16v11H9l-5 4zM8 10h8',
qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v6h-3',
sound:'M4 10v4h4l6 5V5L8 10zM17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11',
calc:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
ruler:'M3 17L17 3l4 4L7 21zM8 16l2 2M11 13l2 2M14 10l2 2'};
function iconFor(c){
  const id=c.id;let k='calc';
  if(/brick|block/.test(id))k='brick';else if(/slab|floor-concrete|pcc|ceiling/.test(id))k='slab';
  else if(/column|pillar/.test(id))k='column';else if(/beam|girder|channel|t-bar|angle|hollow/.test(id))k='beam';
  else if(/lintel/.test(id))k='door';else if(/tile/.test(id))k='tile';else if(/plaster|dpc/.test(id))k='plaster';
  else if(/paint/.test(id))k='paint';else if(/excavation|sand-pile/.test(id))k='dig';
  else if(/termite/.test(id))k='shield';else if(/stair/.test(id))k='stairs';
  else if(/room/.test(id))k='home';else if(/roof/.test(id))k='roof';else if(/tank|plumbing|sewerage/.test(id))k='tank';
  else if(/material-weight/.test(id))k='scale';else if(/marla|coordinate/.test(id))k='plot';
  else if(/concrete-mix/.test(id))k='mix';else if(/benchmark|dumpy/.test(id))k='level';
  else if(/slope|angle|super/.test(id))k='slope';else if(/steel|pile/.test(id))k='steel';
  else if(/road|asphalt|prime/.test(id))k='road';else if(/curve/.test(id))k='curve';
  else if(/solar/.test(id))k='solar';else if(/electrical|ac-load/.test(id))k='bolt';
  else if(/quality/.test(id))k='check';else if(/foundation/.test(id))k='brick';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON_PATHS[k]}"/></svg>`;
}
const toolIcon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON_PATHS[k]||ICON_PATHS.calc}"/></svg>`;
/* ===== Storage / state ===== */
const store={
  get(k,d){try{const v=localStorage.getItem('arcv_'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('arcv_'+k,JSON.stringify(v));}catch(e){}}
};
/* ===== Language switcher v3.2: English | Urdu (RTL) | Roman Urdu | Hindi ===== */
const I18N_D=[["Arc AI Voice Calculator","آرک اے آئی وائس کیلکولیٹر","Arc AI Voice Calculator","Arc AI वॉइस कैलकुलेटर"],["Arc AI Assistant","آرک اے آئی اسسٹنٹ","Arc AI Assistant","Arc AI असिस्टेंट"],["Arc AI Cost Estimator","آرک اے آئی لاگت تخمینہ","Arc AI Cost Estimator","Arc AI लागत अनुमान"],["Arc AI Design Ideas","آرک اے آئی ڈیزائن آئیڈیاز","Arc AI Design Ideas","Arc AI डिज़ाइन आइडिया"],["Arc AI Structure Design","آرک اے آئی اسٹرکچر ڈیزائن","Arc AI Structure Design","Arc AI स्ट्रक्चर डिज़ाइन"],["Arc AI Features","آرک اے آئی فیچرز","Arc AI Features","Arc AI फीचर्स"],["Light Calculator","لائٹ کیلکولیٹر","Light Calculator","लाइट कैलकुलेटर"],["Add More size","مزید سائز شامل کریں","Add More size","और आकार जोड़ें"],["Share as PDF","پی ڈی ایف شیئر کریں","Share as PDF","PDF शेयर करें"],["Share as Excel","ایکسل شیئر کریں","Share as Excel","Excel शेयर करें"],["Share as Google Sheet","گوگل شیٹ شیئر کریں","Share as Google Sheet","Google Sheet शेयर करें"],["Dining","ڈائننگ","Dining","डाइनिंग"],["Drawing Room","ڈرائنگ روم","Drawing Room","ड्राइंग रूम"],["Porch","پورچ","Porch","पोर्च"],["Terrace","ٹیرس","Terrace","टेरेस"],["Home", "ہوم", "Home", "होम"], ["Checklist", "چیک لسٹ", "Checklist", "चेकलिस्ट"], ["Checklists", "چیک لسٹس", "Checklists", "चेकलिस्ट"], ["Site Tools", "سائٹ ٹولز", "Site Tools", "साइट टूल्स"], ["Saved", "محفوظ", "Saved", "सेव्ड"], ["Settings", "سیٹنگز", "Settings", "सेटिंग्स"], ["Theme", "تھیم", "Theme", "थीम"], ["Language", "زبان", "Zuban", "भाषा"], ["Dark", "ڈارک", "Dark", "डार्क"], ["Light", "لائٹ", "Light", "लाइट"], ["Back", "واپس", "Wapas", "वापस"], ["Search", "تلاش", "Talash", "खोज"], ["All Calculators", "تمام کیلکولیٹرز", "Tamam Calculators", "सभी कैलकुलेटर"], ["Favourites", "پسندیدہ", "Pasandeeda", "पसंदीदा"], ["More", "مزید", "Mazeed", "और"], ["All", "تمام", "Tamam", "सभी"], ["Arc AI Section", "اے آئی سیکشن", "Arc AI Section", "AI सेक्शन"], ["Arc AI Voice Calculator", "اے آئی وائس کیلکولیٹر", "Arc AI Voice Calculator", "AI वॉइस कैलकुलेटर"], ["Arc AI Structure Design", "اے آئی اسٹرکچر ڈیزائن", "Arc AI Structure Design", "AI स्ट्रक्चर डिज़ाइन"], ["Arc AI Assistant", "اے آئی اسسٹنٹ", "Arc AI Assistant", "AI असिस्टेंट"], ["Arc AI Cost Estimator", "اے آئی لاگت تخمینہ", "Arc AI Cost Estimator", "AI लागत अनुमान"], ["Arc AI Design Ideas", "اے آئی ڈیزائن آئیڈیاز", "Arc AI Design Ideas", "AI डिज़ाइन आइडिया"], ["Arc AI Features", "اے آئی فیچرز", "Arc AI Features", "AI फीचर्स"], ["Basic inputs", "بنیادی ان پٹ", "Basic inputs", "बेसिक इनपुट"], ["Advanced options", "ایڈوانسڈ آپشنز", "Advanced options", "एडवांस्ड विकल्प"], ["LIVE ESTIMATE", "لائیو تخمینہ", "LIVE ESTIMATE", "लाइव अनुमान"], ["Save estimate", "تخمینہ محفوظ کریں", "Estimate save karein", "अनुमान सेव करें"], ["Saved Estimates", "محفوظ تخمینے", "Saved Estimates", "सेव्ड अनुमान"], ["Share", "شیئر", "Share", "शेयर"], ["Share estimate", "تخمینہ شیئر کریں", "Estimate share karein", "अनुमान शेयर करें"], ["Delete", "حذف کریں", "Delete karein", "डिलीट"], ["Copy", "کاپی کریں", "Copy karein", "कॉपी करें"], ["Calculate", "حساب کریں", "Calculate karein", "गणना करें"], ["History", "ہسٹری", "History", "हिस्ट्री"], ["Recent calculations", "حالیہ حسابات", "Recent calculations", "हाल की गणनाएं"], ["Building Checklists", "بلڈنگ چیک لسٹس", "Building Checklists", "बिल्डिंग चेकलिस्ट"], ["Design Gallery", "ڈیزائن گیلری", "Design Gallery", "डिज़ाइन गैलरी"], ["Price not entered", "قیمت درج نہیں", "Price not entered", "कीमत दर्ज नहीं"], ["Rate not entered", "ریٹ درج نہیں", "Rate not entered", "रेट दर्ज नहीं"], ["Enter rates above", "اوپر ریٹ درج کریں", "Upar rates likhein", "ऊपर रेट दर्ज करें"], ["Estimated total cost", "تخمینی کل لاگت", "Estimated total cost", "अनुमानित कुल लागत"], ["Material Estimate", "میٹریل تخمینہ", "Material Estimate", "सामग्री अनुमान"], ["Cost Estimate", "لاگت تخمینہ", "Cost Estimate", "लागत अनुमान"], ["Concrete Estimate", "کنکریٹ تخمینہ", "Concrete Estimate", "कंक्रीट अनुमान"], ["Steel Estimate", "اسٹیل تخمینہ", "Steel Estimate", "स्टील अनुमान"], ["Survey Results", "سروے نتائج", "Survey Results", "सर्वे परिणाम"], ["Tap a unit to change it", "یونٹ بدلنے کے لیے اس پر ٹیپ کریں", "Unit badalne ke liye tap karein", "यूनिट बदलने के लिए टैप करें"], ["BUILDING ESTIMATES · PAKISTAN", "بلڈنگ تخمینے · پاکستان", "BUILDING ESTIMATES · PAKISTAN", "बिल्डिंग अनुमान · पाकिस्तान"], ["Search brick, slab, tiles…", "اینٹ، سلیب، ٹائل تلاش کریں…", "Brick, slab, tiles search karein…", "ईंट, स्लैब, टाइल खोजें…"], ["Classic", "کلاسک", "Classic", "क्लासिक"], ["Future", "فیوچر", "Future", "फ्यूचर"], ["Classic Navy", "کلاسک نیوی", "Classic Navy", "क्लासिक नेवी"], ["3D Style", "تھری ڈی اسٹائل", "3D Style", "3D स्टाइल"], ["Apple Inspired", "ایپل اسٹائل", "Apple Inspired", "Apple स्टाइल"], ["Futuristic", "فیوچرسٹک", "Futuristic", "फ्यूचरिस्टिक"], ["Roman Urdu labels", "رومن اردو لیبل", "Roman Urdu labels", "रोमन उर्दू लेबल"], ["Version", "ورژن", "Version", "वर्ज़न"], ["Value", "ویلیو", "Value", "वैल्यू"], ["Latitude", "عرض بلد", "Latitude", "अक्षांश"], ["Longitude", "طول بلد", "Longitude", "देशांतर"], ["Scan Result", "اسکین نتیجہ", "Scan Result", "स्कैन परिणाम"], ["QR / Barcode Scanner", "کیو آر / بارکوڈ اسکینر", "QR / Barcode Scanner", "QR / बारकोड स्कैनर"], ["Decibel Meter", "ڈیسیبل میٹر", "Decibel Meter", "डेसीबल मीटर"], ["Torch on/off", "ٹارچ آن/آف", "Torch on/off", "टॉर्च ऑन/ऑफ"], ["Link kholein", "لنک کھولیں", "Link kholein", "लिंक खोलें"], ["Building", "بلڈنگ", "Building", "बिल्डिंग"], ["Steel", "اسٹیل", "Steel", "स्टील"], ["Road", "روڈ", "Road", "रोड"], ["Survey", "سروے", "Survey", "सर्वे"], ["Solar", "سولر", "Solar", "सोलर"], ["Earthwork", "کھدائی", "Earthwork", "मिट्टी का काम"], ["Electrical", "الیکٹریکل", "Electrical", "इलेक्ट्रिकल"], ["Plumbing", "پلمبنگ", "Plumbing", "प्लंबिंग"], ["Quality", "معیار", "Quality", "गुणवत्ता"], ["Brick Wall", "اینٹوں کی دیوار", "Eenton ki Deewar", "ईंट की दीवार"], ["Slab", "سلیب", "Slab", "स्लैब"], ["Column", "کالم", "Column", "कॉलम"], ["Beam", "بیم", "Beam", "बीम"], ["Door & Window Lintel", "دروازہ و کھڑکی لنٹل", "Darwaza & Khirki Lintel", "दरवाज़ा व खिड़की लिंटल"], ["Tile", "ٹائل", "Tile", "टाइल"], ["Plaster", "پلاستر", "Plaster", "प्लास्टर"], ["Paint", "پینٹ", "Paint", "पेंट"], ["Block", "بلاک", "Block", "ब्लॉक"], ["Excavation & backfill", "کھدائی و بھرائی", "Khudai & Bharai", "खुदाई व भराई"], ["Anti Termite", "دیمک روک", "Deemak Rok", "दीमक रोक"], ["Bricks Foundation", "اینٹوں کی بنیاد", "Eenton ki Bunyad", "ईंट की नींव"], ["Staircase", "سیڑھی", "Seerhi", "सीढ़ी"], ["Room", "کمرہ", "Kamra", "कमरा"], ["Gable Roof", "گیبل چھت", "Gable Chhat", "गेबल छत"], ["Hip Roof", "ہپ چھت", "Hip Chhat", "हिप छत"], ["Pyramid Roof", "پیرامڈ چھت", "Pyramid Chhat", "पिरामिड छत"], ["Shed Roof", "شیڈ چھت", "Shed Chhat", "शेड छत"], ["RCC Tank", "آر سی سی ٹینک", "RCC Tank", "RCC टैंक"], ["Material weight", "میٹریل وزن", "Material Wazan", "सामग्री वजन"], ["Floor Brick", "فرش اینٹ", "Farsh Eent", "फर्श ईंट"], ["Floor Concrete", "فرش کنکریٹ", "Farsh Concrete", "फर्श कंक्रीट"], ["RBC Slab", "آر بی سی سلیب", "RBC Slab", "RBC स्लैब"], ["Pillar Spacing", "ستون فاصلہ", "Satoon Fasla", "स्तंभ दूरी"], ["Marla", "مرلہ", "Marla", "मरला"], ["Concrete mix", "کنکریٹ مکس", "Concrete Mix", "कंक्रीट मिक्स"], ["Area by Coordinates", "کوآرڈینیٹس سے رقبہ", "Coordinates se Raqba", "निर्देशांक से क्षेत्रफल"], ["Benchmark Elevation", "بینچ مارک بلندی", "Benchmark Bulandi", "बेंचमार्क ऊंचाई"], ["Dumpy Level", "ڈمپی لیول", "Dumpy Level", "डंपी लेवल"], ["Slope Distance", "ڈھلوان فاصلہ", "Dhalwan Fasla", "ढलान दूरी"], ["Pile Steel", "پائل اسٹیل", "Pile Steel", "पाइल स्टील"], ["Steel rebar", "اسٹیل سریا", "Steel Sariya", "स्टील सरिया"], ["Girder & T-Iron", "گرڈر و ٹی آئرن", "Girder & T-Iron", "गर्डर व टी-आयरन"], ["I Beam", "آئی بیم", "I Beam", "आई बीम"], ["Channel Bar", "چینل بار", "Channel Bar", "चैनल बार"], ["T Bar", "ٹی بار", "T Bar", "टी बार"], ["Angle Bar", "اینگل بار", "Angle Bar", "एंगल बार"], ["Hollow Section", "کھوکھلا سیکشن", "Hollow Section", "होलो सेक्शन"], ["Road Asphalt", "روڈ اسفالٹ", "Road Asphalt", "रोड अस्फाल्ट"], ["Road Base", "روڈ بیس", "Road Base", "रोड बेस"], ["Curve Road Asphalt", "خمیدہ روڈ اسفالٹ", "Curve Road Asphalt", "घुमावदार रोड अस्फाल्ट"], ["Prime Coat", "پرائم کوٹ", "Prime Coat", "प्राइम कोट"], ["Road Gradient", "روڈ ڈھلوان", "Road Dhalwan", "रोड ढलान"], ["Road Material Quantity", "روڈ میٹریل مقدار", "Road Material Miqdar", "रोड सामग्री मात्रा"], ["Super Elevation", "سپر ایلیویشن", "Super Elevation", "सुपर एलिवेशन"], ["Bricks By Volume", "حجم سے اینٹیں", "Volume se Eentein", "आयतन से ईंटें"], ["Circular Bricks Wall", "گول اینٹوں کی دیوار", "Gol Eenton ki Deewar", "गोल ईंट की दीवार"], ["PCC Mix", "پی سی سی مکس", "PCC Mix", "PCC मिक्स"], ["Ceiling & False Ceiling", "چھت و فالس سیلنگ", "Ceiling & False Ceiling", "छत व फॉल्स सीलिंग"], ["DPC / Moisture Prevention", "ڈی پی سی / نمی روک", "DPC / Nami Rok", "DPC / नमी रोक"], ["Slope & Grade", "ڈھلوان و گریڈ", "Dhalwan & Grade", "ढलान व ग्रेड"], ["Angle Finder (Calc)", "زاویہ معلوم کریں", "Angle Finder", "कोण खोजें"], ["Electrical Work / Load", "الیکٹریکل کام / لوڈ", "Electrical Kaam / Load", "इलेक्ट्रिकल काम / लोड"], ["AC / Room Cooling Load", "اے سی / کمرہ کولنگ لوڈ", "AC / Kamra Cooling Load", "AC / कमरा कूलिंग लोड"], ["Plumbing & Water Supply", "پلمبنگ و پانی سپلائی", "Plumbing & Pani Supply", "प्लंबिंग व पानी आपूर्ति"], ["Sewerage & Drainage", "سیوریج و نکاسی", "Sewerage & Nikasi", "सीवरेज व जल निकासी"], ["Sand Pile Volume", "ریت کے ڈھیر کا حجم", "Rait ke Dher ka Volume", "रेत के ढेर का आयतन"], ["Brick Quality Check", "اینٹ معیار جانچ", "Eent Quality Check", "ईंट गुणवत्ता जांच"], ["Cement Quality Check", "سیمنٹ معیار جانچ", "Cement Quality Check", "सीमेंट गुणवत्ता जांच"], ["Sand Quality Check", "ریت معیار جانچ", "Rait Quality Check", "रेत गुणवत्ता जांच"], ["Cement bags (50 kg)", "سیمنٹ بوریاں (50 کلو)", "Cement boriyan (50 kg)", "सीमेंट बोरी (50 किलो)"], ["Cement bags", "سیمنٹ بوریاں", "Cement boriyan", "सीमेंट बोरी"], ["bags", "بوریاں", "boriyan", "बोरी"], ["bricks", "اینٹیں", "eentein", "ईंटें"], ["brick", "اینٹ", "eent", "ईंट"], ["cement", "سیمنٹ", "cement", "सीमेंट"], ["sand", "ریت", "rait", "रेत"], ["aggregate", "بجری", "bajri", "गिट्टी"], ["crush", "کرش", "crush", "क्रश"], ["concrete", "کنکریٹ", "concrete", "कंक्रीट"], ["mortar", "گارا", "gaara", "मोर्टार"], ["wall", "دیوار", "deewar", "दीवार"], ["length", "لمبائی", "lambai", "लंबाई"], ["width", "چوڑائی", "chorai", "चौड़ाई"], ["height", "اونچائی", "unchai", "ऊंचाई"], ["thickness", "موٹائی", "motai", "मोटाई"], ["depth", "گہرائی", "gehrai", "गहराई"], ["area", "رقبہ", "raqba", "क्षेत्रफल"], ["volume", "حجم", "volume", "आयतन"], ["price", "قیمت", "qeemat", "कीमत"], ["cost", "لاگت", "laagat", "लागत"], ["labour", "مزدوری", "mazdoori", "मज़दूरी"], ["wastage", "ضیاع", "zaya", "बर्बादी"], ["ratio", "تناسب", "tanasub", "अनुपात"], ["per", "فی", "per", "प्रति"], ["total", "کل", "kul", "कुल"], ["number of", "تعداد", "tadaad", "संख्या"], ["count", "تعداد", "tadaad", "संख्या"], ["diameter", "قطر", "qutar", "व्यास"], ["spacing", "فاصلہ", "fasla", "दूरी"], ["door", "دروازہ", "darwaza", "दरवाज़ा"], ["window", "کھڑکی", "khirki", "खिड़की"], ["opening", "کھلا حصہ", "opening", "खुला हिस्सा"], ["openings", "کھلے حصے", "openings", "खुले हिस्से"], ["floor", "فرش", "farsh", "फर्श"], ["roof", "چھت", "chhat", "छत"], ["foundation", "بنیاد", "bunyad", "नींव"], ["footing", "فٹنگ", "footing", "फुटिंग"], ["tiles", "ٹائلز", "tiles", "टाइलें"], ["blocks", "بلاکس", "blocks", "ब्लॉक"], ["excavation", "کھدائی", "khudai", "खुदाई"], ["backfill", "بھرائی", "bharai", "भराई"], ["soil", "مٹی", "mitti", "मिट्टी"], ["water", "پانی", "pani", "पानी"], ["tank", "ٹینک", "tank", "टैंक"], ["pipe", "پائپ", "pipe", "पाइप"], ["bar", "سریا", "sariya", "सरिया"], ["bars", "سریے", "sariye", "सरिये"], ["main bar", "مین سریا", "main sariya", "मुख्य सरिया"], ["stirrup", "رنگ", "ring", "रिंग"], ["cover", "کور", "cover", "कवर"], ["clear", "صاف", "clear", "स्पष्ट"], ["weight", "وزن", "wazan", "वजन"], ["quantity", "مقدار", "miqdar", "मात्रा"], ["required", "درکار", "darkaar", "आवश्यक"], ["to order", "منگوانے کے لیے", "mangwane ke liye", "मंगवाने के लिए"], ["incl. wastage", "ضیاع سمیت", "wastage samet", "बर्बादी सहित"], ["including wastage", "ضیاع سمیت", "wastage samet", "बर्बादी सहित"], ["dry volume factor", "خشک حجم فیکٹر", "dry volume factor", "शुष्क आयतन फैक्टर"], ["factor", "فیکٹر", "factor", "फैक्टर"], ["size", "سائز", "size", "आकार"], ["each", "ہر ایک", "har ek", "प्रत्येक"], ["side", "طرف", "side", "तरफ़"], ["front", "سامنے", "front", "सामने"], ["left", "بائیں", "left", "बाएं"], ["right", "دائیں", "right", "दाएं"], ["inner", "اندرونی", "inner", "अंदरूनी"], ["outer", "بیرونی", "outer", "बाहरी"], ["outside", "باہر", "outside", "बाहर"], ["internal", "اندرونی", "internal", "आंतरिक"], ["average", "اوسط", "ausat", "औसत"], ["maximum", "زیادہ سے زیادہ", "maximum", "अधिकतम"], ["minimum", "کم سے کم", "minimum", "न्यूनतम"], ["net", "خالص", "khalis", "शुद्ध"], ["gross", "مجموعی", "majmoi", "कुल"], ["deducted", "منہا", "minus", "घटाया गया"], ["estimate", "تخمینہ", "estimate", "अनुमान"], ["material", "میٹریل", "material", "सामग्री"], ["rate", "ریٹ", "rate", "रेट"], ["litres", "لیٹر", "litre", "लीटर"], ["litre", "لیٹر", "litre", "लीटर"], ["pieces", "عدد", "pieces", "पीस"], ["piece", "عدد", "piece", "पीस"], ["cartons", "کارٹن", "cartons", "कार्टन"], ["carton", "کارٹن", "carton", "कार्टन"], ["tonnes", "ٹن", "ton", "टन"], ["tonne", "ٹن", "ton", "टन"], ["ton", "ٹن", "ton", "टन"], ["distance", "فاصلہ", "fasla", "दूरी"], ["angle", "زاویہ", "zawiya", "कोण"], ["slope", "ڈھلوان", "dhalwan", "ढलान"], ["gradient", "گریڈینٹ", "gradient", "ग्रेडिएंट"], ["level", "لیول", "level", "लेवल"], ["elevation", "بلندی", "bulandi", "ऊंचाई"], ["rise", "اونچائی", "rise", "उठान"], ["fall", "گراوٹ", "fall", "गिरावट"], ["horizontal", "افقی", "horizontal", "क्षैतिज"], ["vertical", "عمودی", "vertical", "ऊर्ध्वाधर"], ["radius", "رداس", "radius", "त्रिज्या"], ["curve", "خم", "curve", "घुमाव"], ["asphalt", "اسفالٹ", "asphalt", "अस्फाल्ट"], ["base", "بیس", "base", "बेस"], ["compacted", "دبایا ہوا", "compacted", "दबाया हुआ"], ["loose", "ڈھیلا", "loose", "ढीला"], ["compaction", "دباؤ", "compaction", "दबाव"], ["layer", "تہہ", "layer", "परत"], ["layers", "تہیں", "layers", "परतें"], ["panel", "پینل", "panel", "पैनल"], ["panels", "پینلز", "panels", "पैनल"], ["battery", "بیٹری", "battery", "बैटरी"], ["batteries", "بیٹریاں", "batteries", "बैटरी"], ["inverter", "انورٹر", "inverter", "इन्वर्टर"], ["load", "لوڈ", "load", "लोड"], ["backup", "بیک اپ", "backup", "बैकअप"], ["hours", "گھنٹے", "ghante", "घंटे"], ["hour", "گھنٹہ", "ghanta", "घंटा"], ["daily", "روزانہ", "rozana", "दैनिक"], ["monthly", "ماہانہ", "mahana", "मासिक"], ["electricity", "بجلی", "bijli", "बिजली"], ["voltage", "وولٹیج", "voltage", "वोल्टेज"], ["wire", "تار", "taar", "तार"], ["fitting", "فٹنگ", "fitting", "फिटिंग"], ["fittings", "فٹنگز", "fittings", "फिटिंग"], ["drain", "نالی", "drain", "नाली"], ["score", "اسکور", "score", "स्कोर"], ["check", "جانچ", "check", "जांच"], ["strength", "طاقت", "taqat", "मज़बूती"], ["absorption", "جذب", "absorption", "अवशोषण"], ["silt", "مٹی/گار", "silt", "गाद"], ["content", "مقدار", "content", "मात्रा"], ["variation", "فرق", "farq", "अंतर"], ["fresh", "تازہ", "taza", "ताज़ा"], ["age", "عمر", "umar", "उम्र"], ["setting time", "جمنے کا وقت", "setting time", "जमने का समय"], ["initial", "ابتدائی", "initial", "प्रारंभिक"], ["joint", "جوڑ", "joint", "जोड़"], ["grout", "گراؤٹ", "grout", "ग्राउट"], ["bond", "بانڈ", "bond", "बॉन्ड"], ["coverage", "کوریج", "coverage", "कवरेज"], ["coats", "کوٹ", "coats", "कोट"], ["coat", "کوٹ", "coat", "कोट"], ["faces", "اطراف", "faces", "तरफ़"], ["tin", "ڈبہ", "tin", "डिब्बा"], ["tins", "ڈبے", "tins", "डिब्बे"], ["steps", "سیڑھیاں", "steps", "सीढ़ियां"], ["step", "سیڑھی", "step", "सीढ़ी"], ["risers", "رائزر", "risers", "राइज़र"], ["tread", "ٹریڈ", "tread", "ट्रेड"], ["waist", "ویسٹ", "waist", "वेस्ट"], ["rafter", "رافٹر", "rafter", "राफ्टर"], ["ridge", "رج", "ridge", "रिज"], ["pitch", "پچ", "pitch", "पिच"], ["span", "اسپین", "span", "स्पैन"], ["overhang", "اوورہینگ", "overhang", "ओवरहैंग"], ["eave", "چھجا", "eave", "छज्जा"], ["capacity", "گنجائش", "gunjaish", "क्षमता"], ["pillar", "ستون", "satoon", "स्तंभ"], ["plot", "پلاٹ", "plot", "प्लॉट"], ["diagonal", "ترچھا", "diagonal", "विकर्ण"], ["coordinates", "کوآرڈینیٹس", "coordinates", "निर्देशांक"], ["benchmark", "بینچ مارک", "benchmark", "बेंचमार्क"], ["sight", "سائٹ", "sight", "साइट"], ["instrument", "آلہ", "instrument", "यंत्र"], ["station", "اسٹیشن", "station", "स्टेशन"], ["pile", "پائل", "pile", "पाइल"], ["piles", "پائلز", "piles", "पाइल"], ["cage", "کیج", "cage", "केज"], ["ring", "رنگ", "ring", "रिंग"], ["rings", "رنگ", "rings", "रिंग"], ["spiral", "اسپائرل", "spiral", "स्पाइरल"], ["lap", "لیپ", "lap", "लैप"], ["laps", "لیپ", "laps", "लैप"], ["section", "سیکشن", "section", "सेक्शन"], ["sections", "سیکشنز", "sections", "सेक्शन"], ["flange", "فلینج", "flange", "फ्लेंज"], ["web", "ویب", "web", "वेब"], ["leg", "ٹانگ", "leg", "टांग"], ["girder", "گرڈر", "girder", "गर्डर"], ["channel", "چینل", "channel", "चैनल"], ["hollow", "کھوکھلا", "hollow", "खोखला"], ["tube", "ٹیوب", "tube", "ट्यूब"], ["rectangular", "مستطیل", "rectangular", "आयताकार"], ["density", "کثافت", "density", "घनत्व"], ["custom", "کسٹم", "custom", "कस्टम"], ["chemical", "کیمیکل", "chemical", "केमिकल"], ["dose", "خوراک", "dose", "खुराक"], ["treatment", "علاج", "treatment", "उपचार"], ["treated", "علاج شدہ", "treated", "उपचारित"], ["gypsum", "جپسم", "gypsum", "जिप्सम"], ["ceiling", "چھت", "ceiling", "छत"], ["false ceiling", "فالس سیلنگ", "false ceiling", "फॉल्स सीलिंग"], ["damp", "نمی", "damp", "नमी"], ["moisture", "نمی", "moisture", "नमी"], ["proof", "روک", "proof", "रोक"], ["waterproofing", "واٹر پروفنگ", "waterproofing", "वाटरप्रूफिंग"], ["board", "بورڈ", "board", "बोर्ड"], ["boards", "بورڈز", "boards", "बोर्ड"], ["installation", "تنصیب", "installation", "इंस्टॉलेशन"], ["wiring", "وائرنگ", "wiring", "वायरिंग"], ["efficiency", "کارکردگی", "efficiency", "दक्षता"], ["usable", "قابل استعمال", "usable", "उपयोग योग्य"], ["peak", "زیادہ سے زیادہ", "peak", "पीक"], ["sun", "دھوپ", "dhoop", "धूप"], ["losses", "نقصانات", "losses", "नुकसान"], ["system", "سسٹم", "system", "सिस्टम"], ["type", "قسم", "type", "प्रकार"], ["optional", "اختیاری", "optional", "वैकल्पिक"], ["along", "کے ساتھ ساتھ", "along", "के साथ"], ["both ends", "دونوں سروں", "both ends", "दोनों सिरों"], ["ends", "سرے", "ends", "सिरे"], ["end", "سرا", "end", "सिरा"], ["extensions", "توسیع", "extensions", "विस्तार"], ["extra", "اضافی", "extra", "अतिरिक्त"], ["allowance", "الاؤنس", "allowance", "भत्ता"], ["hooks", "ہک", "hooks", "हुक"], ["bends", "موڑ", "bends", "मोड़"], ["fabrication", "فیبریکیشن", "fabrication", "फैब्रिकेशन"], ["formwork", "فارم ورک", "formwork", "फॉर्मवर्क"], ["shuttering", "شٹرنگ", "shuttering", "शटरिंग"], ["masonry", "چنائی", "chinai", "चिनाई"], ["brickwork", "اینٹوں کا کام", "brickwork", "ईंट का काम"], ["laying", "بچھانے", "laying", "बिछाने"], ["fixing", "لگانے", "fixing", "लगाने"], ["painting", "رنگ کرنے", "painting", "रंग करने"], ["enamel", "انامل", "enamel", "एनामेल"], ["synthetic", "سنتھیٹک", "synthetic", "सिंथेटिक"], ["application", "لگانے", "application", "लगाने"], ["primer", "پرائمر", "primer", "प्राइमर"], ["tack", "ٹیک", "tack", "टैक"], ["sub-base", "سب بیس", "sub-base", "सब-बेस"], ["subgrade", "سب گریڈ", "subgrade", "सबग्रेड"], ["surplus", "اضافی", "surplus", "अतिरिक्त"], ["disposal", "ٹھکانے لگانے", "disposal", "निपटान"], ["imported", "درآمدی", "imported", "आयातित"], ["fill", "بھرائی", "fill", "भराई"], ["working", "کام کرنے", "working", "काम"], ["clearance", "خالی جگہ", "clearance", "खाली जगह"], ["around", "ارد گرد", "around", "आसपास"], ["above", "اوپر", "above", "ऊपर"], ["below", "نیچے", "below", "नीचे"], ["freeboard", "فری بورڈ", "freeboard", "फ्रीबोर्ड"], ["bearing", "بیرنگ", "bearing", "बेयरिंग"], ["lintel", "لنٹل", "lintel", "लिंटल"], ["identical", "ایک جیسے", "identical", "एक जैसे"], ["top", "اوپر والا", "top", "ऊपर वाला"], ["bottom", "نیچے والا", "bottom", "नीचे वाला"], ["distribution", "تقسیم", "distribution", "वितरण"], ["longitudinal", "طولانی", "longitudinal", "अनुदैर्ध्य"], ["transverse", "عرضی", "transverse", "आड़ा"], ["tie", "ٹائی", "tie", "टाई"], ["market", "مارکیٹ", "market", "मार्केट"], ["planning", "پلاننگ", "planning", "प्लानिंग"], ["verdict", "فیصلہ", "verdict", "निर्णय"], ["observations", "مشاہدات", "observations", "अवलोकन"], ["unit", "یونٹ", "unit", "यूनिट"], ["given", "دیا گیا", "given", "दिया गया"], ["run", "رن", "run", "रन"], ["point", "نقطہ", "point", "बिंदु"], ["points", "نقاط", "points", "बिंदु"], ["target", "ہدف", "target", "लक्ष्य"], ["reading", "ریڈنگ", "reading", "रीडिंग"], ["readings", "ریڈنگز", "readings", "रीडिंग"], ["observed", "مشاہدہ شدہ", "observed", "देखा गया"], ["design", "ڈیزائن", "design", "डिज़ाइन"], ["speed", "رفتار", "speed", "गति"], ["lane", "لین", "lane", "लेन"], ["cross", "کراس", "cross", "क्रॉस"], ["outer-edge", "بیرونی کنارہ", "outer-edge", "बाहरी किनारा"], ["edge", "کنارہ", "edge", "किनारा"], ["pavement", "سڑک کی تہہ", "pavement", "फुटपाथ"], ["curved", "خمیدہ", "curved", "घुमावदार"], ["grade", "گریڈ", "grade", "ग्रेड"], ["uphill", "چڑھائی", "uphill", "चढ़ाई"], ["downhill", "اترائی", "downhill", "उतराई"], ["direction", "سمت", "direction", "दिशा"], ["overall", "مجموعی", "overall", "कुल"], ["square", "مربع", "square", "वर्ग"], ["circular", "گول", "gol", "गोल"], ["cone", "مخروط", "cone", "शंकु"], ["prism", "پرزم", "prism", "प्रिज्म"], ["trench", "خندق", "trench", "खाई"], ["stepped", "سیڑھی نما", "stepped", "सीढ़ीनुमा"], ["finishes", "فنشز", "finishes", "फिनिश"], ["compare", "موازنہ", "compare", "तुलना"], ["weights", "وزن", "wazan", "वजन"], ["even", "برابر", "barabar", "बराबर"], ["layout", "لے آؤٹ", "layout", "लेआउट"], ["optional diagonals", "اختیاری ترچھے", "optional diagonals", "वैकल्पिक विकर्ण"], ["irregular", "بے قاعدہ", "irregular", "अनियमित"], ["boundary", "حد", "boundary", "सीमा"], ["intermediate", "درمیانی", "intermediate", "मध्यवर्ती"], ["foresight", "فور سائٹ", "foresight", "फोरसाइट"], ["reduced", "کم شدہ", "reduced", "कम"], ["levels", "لیولز", "levels", "लेवल"], ["horizontal distance", "افقی فاصلہ", "horizontal fasla", "क्षैतिज दूरी"], ["reinforcement", "سریا بندی", "reinforcement", "सरिया बंधन"], ["openings aur cost", "کھلے حصے اور لاگت", "openings aur cost", "खुले हिस्से और लागत"], ["and", "اور", "aur", "और"], ["for", "کے لیے", "ke liye", "के लिए"], ["do", "کریں", "karein", "करें"], ["is", "ہے", "hai", "है"], ["are", "ہیں", "hain", "हैं"], ["not", "نہیں", "nahi", "नहीं"], ["in", "میں", "mein", "में"], ["from", "سے", "se", "से"], ["columns", "کالم", "columns", "कॉलम"], ["beams", "بیم", "beams", "बीम"], ["doors", "دروازے", "darwaze", "दरवाज़े"], ["windows", "کھڑکیاں", "khirkiyan", "खिड़कियां"], ["walls", "دیواریں", "deewarein", "दीवारें"], ["rooms", "کمرے", "kamre", "कमरे"], ["floors", "منزلیں", "manzilein", "मंज़िलें"], ["slabs", "سلیبز", "slabs", "स्लैब"], ["footings", "فٹنگز", "footings", "फुटिंग"], ["calculators", "کیلکولیٹرز", "calculators", "कैलकुलेटर"], ["tools", "ٹولز", "tools", "टूल्स"], ["estimates", "تخمینے", "estimates", "अनुमान"], ["results", "نتائج", "results", "परिणाम"], ["options", "آپشنز", "options", "विकल्प"], ["inputs", "ان پٹ", "inputs", "इनपुट"], ["designs", "ڈیزائنز", "designs", "डिज़ाइन"], ["ideas", "آئیڈیاز", "ideas", "आइडिया"], ["assistant", "اسسٹنٹ", "assistant", "असिस्टेंट"], ["voice", "وائس", "voice", "वॉइस"], ["structure", "اسٹرکچر", "structure", "स्ट्रक्चर"], ["proposal", "تجویز", "proposal", "प्रस्ताव"], ["upload", "اپ لوڈ", "upload", "अपलोड"], ["photo", "تصویر", "photo", "फ़ोटो"], ["camera", "کیمرہ", "camera", "कैमरा"], ["scan", "اسکین", "scan", "स्कैन"], ["scanner", "اسکینر", "scanner", "स्कैनर"], ["code", "کوڈ", "code", "कोड"], ["manual", "دستی", "manual", "मैनुअल"], ["entry", "اندراج", "entry", "एंट्री"], ["permission", "اجازت", "permission", "अनुमति"], ["offline", "آف لائن", "offline", "ऑफ़लाइन"], ["online", "آن لائن", "online", "ऑनलाइन"], ["internet", "انٹرنیٹ", "internet", "इंटरनेट"], ["account", "اکاؤنٹ", "account", "अकाउंट"], ["ads", "اشتہارات", "ads", "विज्ञापन"], ["app", "ایپ", "app", "ऐप"], ["question", "سوال", "sawal", "सवाल"], ["answer", "جواب", "jawab", "जवाब"], ["answers", "جوابات", "jawabat", "जवाब"], ["city", "شہر", "shehar", "शहर"], ["standard", "معیاری", "standard", "मानक"], ["quality score", "معیار اسکور", "quality score", "गुणवत्ता स्कोर"], ["grand total", "مجموعی کل", "grand total", "कुल योग"], ["subtotal", "ذیلی کل", "subtotal", "उप-योग"], ["remaining", "باقی", "baqi", "शेष"], ["balance", "بیلنس", "balance", "बैलेंस"], ["advance", "ایڈوانس", "advance", "एडवांस"], ["payment", "ادائیگی", "payment", "भुगतान"]];

let LANG=store.get('lang','en'); // en | ur | roman | hi
const LANG_IDX={en:0,ur:1,roman:2,hi:3};
const I18N_EXACT=new Map(), I18N_CACHE=new Map();
for(const e of I18N_D){I18N_EXACT.set(e[0].toLowerCase(),e);I18N_EXACT.set(e[2].toLowerCase(),e);}
const I18N_PHRASES=[...I18N_D].sort((a,b)=>Math.max(b[0].length,b[2].length)-Math.max(a[0].length,a[2].length));
function escRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function t(s){
  if(!s||typeof s!=='string')return s;
  const idx=LANG_IDX[LANG]??0, key=LANG+'|'+s;
  if(I18N_CACHE.has(key))return I18N_CACHE.get(key);
  let r=s; const tr=s.trim(); const e=I18N_EXACT.get(tr.toLowerCase());
  if(e){r=s.replace(tr,e[idx]);}
  else{
    let out=s; const reps=[];
    for(const en of I18N_PHRASES){
      const srcs=idx===0?[en[2]]:idx===2?[en[0]]:[en[0],en[2]];
      for(const src of srcs){
        if(src.length<2||src.toLowerCase()===en[idx].toLowerCase())continue;
        let re; try{re=new RegExp('(?<![\\p{L}\\p{N}])'+escRe(src)+'(?![\\p{L}\\p{N}])','giu');}
        catch(_){re=new RegExp('\\b'+escRe(src)+'\\b','gi');}
        out=out.replace(re,m=>{let rep=en[idx];
          if(m[0]===m[0].toUpperCase()&&rep)rep=rep[0].toUpperCase()+rep.slice(1);
          reps.push(rep);return '\uE000'+(reps.length-1)+'\uE001';});
      }
    }
    reps.forEach((rep,i)=>{out=out.split('\uE000'+i+'\uE001').join(rep);});
    r=out;
  }
  I18N_CACHE.set(key,r); return r;
}
function translateDom(root){
  if(!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[]; while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes){ if(n.nodeValue&&/[A-Za-z]/.test(n.nodeValue)) n.nodeValue=t(n.nodeValue); }
  root.querySelectorAll&&root.querySelectorAll('[placeholder]').forEach(el=>{el.placeholder=t(el.placeholder);});
}
function applyLang(l){
  LANG=l; store.set('lang',l);
  document.documentElement.lang=l==='ur'?'ur':l==='hi'?'hi':'en';
  document.documentElement.dir=l==='ur'?'rtl':'ltr';
  const b=document.querySelector('#langBtn');
  if(b)b.textContent='🌐 '+({en:'English',ur:'اردو',roman:'Roman',hi:'हिन्दी'})[l];
  translateDom(document.querySelector('.bottomnav'));
  const views={home:typeof homeView!=='undefined'?homeView:null,checklist:typeof checklistView!=='undefined'?checklistView:null,ai:typeof aiView!=='undefined'?aiView:null,tools:typeof toolsView!=='undefined'?toolsView:null,saved:typeof savedView!=='undefined'?savedView:null};
  const v=views[typeof activeTab!=='undefined'?activeTab:'home']||views.home; if(v)v();
}

let favs=new Set(store.get('favs',[])),saved=store.get('saved',[]),
    ticks=store.get('ticks',{}),history=store.get('history',[]);
let curCat='All',curQuery='',activeTab='home';
const CATS=['All','Favourites','Building','Steel','Road','Survey','Solar','AI','More'];
const GROUP_NAMES={0:'Basic inputs',1:'Dimensions & Material Details',2:'Mix, Ratios & Wastage',
3:'Deductions & Openings',4:'Material Prices & Labour (PKR)',5:'Additional Settings'};
function catMatch(c,cat){
  if(cat==='All')return true; if(cat==='Favourites')return favs.has(c.id);
  if(cat==='More')return!['Building','Steel','Road','Survey','Solar'].includes(c.category);
  return c.category===cat;
}
function toast(msg){const el=$('#toast');el.textContent=t(msg);el.classList.add('show');
  clearTimeout(el._h);el._h=setTimeout(()=>el.classList.remove('show'),2400);}
async function shareText(title,text){
  if(navigator.share){try{await navigator.share({title,text});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(text);toast('Copy ho gaya — paste kar ke share karein');}
  catch(e){prompt('Copy karein:',text);}
}
function saveEstimate(title,rows){
  let total=0;rows.forEach(r=>{if(/total cost/i.test(r[0])){const m=String(r[1]).replace(/,/g,'').match(/PKR\s*([\d.]+)/);if(m)total=parseFloat(m[1]);}});
  const text=title+'\n'+rows.map(r=>r[0]==='#HEAD'?r[1]+': '+r[2]:r[0]==='#SEC'?'\n'+r[1]:r[0]==='#NOTE'?'\n'+r[1]:r[0]+': '+r[1]).join('\n');
  saved.unshift({id:Date.now(),title,date:new Date().toLocaleString(),text,total});
  store.set('saved',saved);toast('Estimate save ho gaya');
}
/* ===== Views ===== */
function setView(html,tab){$('#view').innerHTML=html;translateDom($('#view'));window.scrollTo(0,0);
  if(tab){activeTab=tab;$$('.navbtn').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));}
  stopSensors();}
function homeView(){
  const list=CALCS.filter(c=>catMatch(c,curCat)&&
    (c.title+' '+c.category+' '+c.desc).toLowerCase().includes(curQuery.toLowerCase()));
  setView(`
  ${!store.get('installSeen',false)?`<div class="banner" id="installBanner">
    <b>iPhone par install karein:</b> Safari mein ye page kholein → neeche <b>Share</b> button →
    <b>Add to Home Screen</b>. Phir app offline bhi chalegi.
    <button class="mini" id="dismissInstall">Samajh gaya</button></div>`:''}
  <div class="hero">
    <div><h1>ARC VISION</h1><p>CONSTRUCTION • 62 calculators • offline • v3.4</p></div>
    <button class="goldbtn" data-go="voice">${toolIcon('mic')} Arc AI Voice</button>
    <button class="ghostbtn" data-go="structure">Arc AI Structure Design</button>
  </div>
  <input id="search" class="search" type="search" placeholder="Search brick, slab, tiles…" value="${esc(curQuery)}">
  <div class="chips">${CATS.map(c=>`<button class="chip ${c===curCat?'on':''}" data-cat="${c}">${c==='All'?'All Calculators':c}</button>`).join('')}</div>
  ${curCat==='AI'?aiCards():`
  <div class="count">${list.length} tools</div>
  <div class="grid">${list.map(c=>`
    <div class="card piccard" data-calc="${c.id}" role="button" tabindex="0">
      <div class="cardimg"><div class="cicon">${iconFor(c)}</div>
        <img src="imgs/${c.id}.webp" alt="" loading="lazy" onerror="this.remove()">
        <button class="star ${favs.has(c.id)?'on':''}" data-fav="${c.id}" aria-label="Favourite">${favs.has(c.id)?'★':'☆'}</button></div>
      <div class="cardmeta"><div class="ctitle">${esc(c.title)}</div>
      <div class="ccat">${esc(c.category)}</div></div>
    </div>`).join('')||'<p class="muted">Koi calculator nahi mila.</p>'}</div>`}
  <p class="foot">ARC VISION CONSTRUCTION v3.4 • Estimates planning ke liye hain — structural design engineer se confirm karein.</p>`,'home');
  const s=$('#search');s.addEventListener('input',()=>{curQuery=s.value;
    const pos=s.selectionStart;homeView();const s2=$('#search');s2.focus();s2.setSelectionRange(pos,pos);});
  $$('[data-cat]').forEach(b=>b.onclick=()=>{curCat=b.dataset.cat;homeView();});
  $$('[data-calc]').forEach(el=>el.onclick=e=>{if(e.target.closest('[data-fav]'))return;calcView(el.dataset.calc);});
  $$('[data-fav]').forEach(b=>b.onclick=()=>{const id=b.dataset.fav;
    favs.has(id)?favs.delete(id):favs.add(id);store.set('favs',[...favs]);homeView();});
  $$('[data-go]').forEach(b=>b.onclick=()=>goAI(b.dataset.go));
  const d=$('#dismissInstall');if(d)d.onclick=()=>{store.set('installSeen',true);homeView();};
}
function aiCards(){
  const items=[['voice','mic','Arc AI Voice Calculator','Bol kar ya likh kar quantity nikaalein (Urdu)'],
  ['chat','chat','Arc AI Assistant','Offline construction sawal jawab'],
  ['cost','calc','Arc AI Cost Estimator','Plot + floors se rough cost'],
  ['design','home','Arc AI Design Ideas','Room + style ideas'],
  ['structure','plot','Arc AI Structure Design','Plan photo/PDF + preliminary proposal']];
  return `<div class="list">${items.map(i=>`<button class="rowbtn" data-ai="${i[0]}">
    <span class="ricon">${toolIcon(i[1])}</span><span><b>${i[2]}</b><br><small>${i[3]}</small></span></button>`).join('')}</div>`;
}
function goAI(which){({voice:voiceView,chat:chatView,cost:costView,design:designView,structure:structureView}[which]||aiView)();}
function aiView(){setView(`<h2 class="ptitle">Arc AI Features</h2>${aiCards()}`,'ai');
  $$('[data-ai]').forEach(b=>b.onclick=()=>goAI(b.dataset.ai));}
const LEN_UNITS={ft:.3048,in:.0254,m:1,mm:.001,cm:.01,sootar:.003175};
const VOL_UNITS={'ft³':.0283168,'m³':1,'cm³':1e-6,'in³':1.6387e-5,'L':.001,'yd³':.764555};
const AREA_UNITS={'ft²':.092903,'m²':1,'yd²':.836127,'marla':25.2929,'kanal':505.857};
const MISC_UNITS={'ml/m²':1,'L/m²':1000,'ml/ft²':10.7639,'m²/L':1,'ft²/L':.092903,'kg/m³':1,'kg/ft³':35.3147,'ft²/L ':1};
function unitFactor(u){return LEN_UNITS[u]||VOL_UNITS[u]||AREA_UNITS[u]||MISC_UNITS[u]||null;}
function unitOptions(f){
  if(/diameter/i.test(f.label)&&f.unit==='mm')return['mm','sootar','in','cm','ft'];
  if(f.unit in LEN_UNITS)return['ft','in','m','mm','cm'];
  if(f.unit in VOL_UNITS)return Object.keys(VOL_UNITS);
  if(f.unit==='ft²')return['ft²','m²','yd²','marla'];
  if(f.unit==='ml/m²')return['ml/m²','L/m²','ml/ft²'];
  if(f.unit==='m²/L')return['m²/L','ft²/L'];
  if(f.unit==='kg/m³')return['kg/m³','kg/ft³'];
  return null;}
const OPENING_CALCS=['brick-wall','block','room'];
const ADDMORE_CALCS=['slab','column','beam','lintel','tile','plaster','brick-wall','block','floor-concrete','floor-brick','excavation','paint','room'];
function mergeResultRows(base,extra){
  const num=t=>{const m=/^[^0-9.-]*(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/.exec(String(t));return m?{v:parseFloat(m[1].replace(/,/g,'')),pre:String(t).slice(0,m.index+m[0].indexOf(m[1])),suf:m[2]}:null;};
  const out=base.map(r=>r.slice());
  extra.forEach(r=>{
    if(r[0]==='#SEC'||r[0]==='#NOTE')return;
    const label=r[0]==='#HEAD'?r[1]:r[0], val=r[0]==='#HEAD'?r[2]:r[1];
    const i=out.findIndex(o=>(o[0]==='#HEAD'?o[1]:o[0])===label);
    if(i<0)return;
    const a=num(out[i][0]==='#HEAD'?out[i][2]:out[i][1]),b=num(val);
    if(!a||!b||/ratio|spacing|size|length|width|height|thickness|diameter|coverage|method|source|layout|shape/i.test(label))return;
    const sum=a.v+b.v, dec=(String(a.v).includes('.')||String(b.v).includes('.'))?2:0;
    const txt=a.pre+fmt(sum,dec)+a.suf;
    if(out[i][0]==='#HEAD')out[i][2]=txt;else out[i][1]=txt;});
  return out;}
/* Ratio fields (v3.3): consecutive "X cement/sand/aggregate ratio" fields with the
   same prefix render as ONE editable row [1] : [2] : [4]. Inputs keep their data-i
   index, so vals[] mapping and formulas are unchanged. */
function ratioPrefixOf(label){
  const m=/^(.*?)\s*(cement|sand|aggregate)\s+ratio$/i.exec(String(label).trim());
  return m?{prefix:m[1].trim().toLowerCase(),part:m[2].toLowerCase()}:null;
}
function ratioGroupLabel(c,prefix,count){
  if(prefix==='pcc')return'PCC ratio';
  if(prefix)return prefix.replace(/\b\w/g,ch=>ch.toUpperCase())+' ratio';
  if(c.id==='pcc-mix')return'PCC ratio';
  if(c.id==='plaster')return'Plaster ratio';
  return count>=3?'Concrete ratio':'Mortar ratio';
}
function calcView(id){
  const c=calcById(id);if(!c)return homeView();
  const vals=c.fields.map(f=>f.def),dispUnit=c.fields.map(f=>f.unit);
  const groups=[...new Set(c.fields.map(f=>f.group))].sort();
  const fieldHtml=i=>{const f=c.fields[i];const opts=unitOptions(f);
    return `<label class="field"><span>${esc(f.label)}</span><span class="fin">
    <input inputmode="decimal" type="number" step="any" data-i="${i}" value="${f.def}">
    ${opts?`<select data-unit="${i}" aria-label="Unit">${opts.map(u=>`<option ${u===f.unit?'selected':''}>${u}</option>`).join('')}</select>`
      :`<em>${esc(f.unit)}</em>`}</span></label>`;};
  const ratioHtml=run=>{
    const parts=run.map(i=>ratioPrefixOf(c.fields[i].label).part);
    const label=ratioGroupLabel(c,ratioPrefixOf(c.fields[run[0]].label).prefix,run.length);
    const cap=s=>s[0].toUpperCase()+s.slice(1);
    return `<div class="field ratiofield"><span>${esc(label)} <small class="muted">(${parts.map(cap).join(' : ')})</small></span>
    <span class="ratioin">${run.map((i,k)=>`${k?'<b class="ratiocolon">:</b>':''}<span class="ratiopart">
      <input inputmode="decimal" type="number" step="any" min="0" data-i="${i}" value="${c.fields[i].def}" aria-label="${esc(c.fields[i].label)}">
      <small>${cap(parts[k])}</small></span>`).join('')}</span></div>`;};
  const groupHtml=g=>{
    const idx=c.fields.map((f,i)=>f.group===g?i:-1).filter(i=>i>=0);
    let html='';
    for(let k=0;k<idx.length;){
      const rp=ratioPrefixOf(c.fields[idx[k]].label);
      if(rp){
        const run=[idx[k]];let j=k+1;
        while(j<idx.length){
          const rp2=ratioPrefixOf(c.fields[idx[j]].label);
          if(!rp2||rp2.prefix!==rp.prefix)break;
          run.push(idx[j]);j++;
        }
        if(run.length>=2){html+=ratioHtml(run);k=j;continue;}
      }
      html+=fieldHtml(idx[k]);k++;
    }
    return html;};
  const hasOpenings=OPENING_CALCS.includes(id), hasAddMore=ADDMORE_CALCS.includes(id);
  let openings=[{type:'Door',count:0,w:3,h:7},{type:'Window',count:0,w:4,h:4}];
  let extras=[]; const basicIdx=c.fields.map((f,i)=>f.group===0?i:-1).filter(i=>i>=0);
  let marlaRA='', volDisp='ft³';
  const specialHtml=`
  ${hasOpenings?`<section class="panel"><h3>Deduction / Openings — har size alag add karein</h3>
    <div id="openRows"></div>
    <div class="btnrow"><button class="ghostbtn" id="addDoor">+ Door add karein</button>
    <button class="ghostbtn" id="addWindow">+ Window add karein</button></div>
    <p class="note" id="openTotal"></p></section>`:''}
  ${hasAddMore?`<section class="panel"><h3>Add More — different sizes</h3>
    <div id="extraRows"></div>
    <button class="goldbtn" id="addMoreBtn">+ Add More size</button>
    <p class="note">Har extra size ka result main total mein add ho jata hai.</p></section>`:''}
  ${id==='marla'?`<section class="panel"><h3>Plot Diagram</h3>
    <label class="field"><span>Right angle (90°) par do walls</span><span class="fin">
    <select id="marlaRA"><option value="">Koi nahi / maloom nahi</option>
    <option value="AB">Wall A (Front) + Wall B (Right)</option>
    <option value="BC">Wall B (Right) + Wall C (Back)</option>
    <option value="CD">Wall C (Back) + Wall D (Left)</option>
    <option value="DA">Wall D (Left) + Wall A (Front)</option></select></span></label>
    <div id="marlaSvg"></div></section>`:''}
  ${id==='material-weight'?`<section class="panel"><h3>Material select karein</h3>
    <label class="field"><span>Material (density auto)</span><span class="fin">
    <select id="matSel"></select></span></label>
    <p class="note">Select karne par density neeche Custom density mein auto bhar jati hai — wahan edit bhi kar sakte hain.</p></section>`:''}
  ${id==='rcc-tank'?`<section class="panel"><h3>Tank shape / capacity</h3><div class="fgrid">
    <label class="field"><span>Shape</span><span class="fin"><select id="tankShape">
      <option value="square">Square / Rectangular</option><option value="round">Round</option>
      <option value="polygon">Polygon (Pentagon/Hexagon…)</option></select></span></label>
    <label class="field"><span>Round dia</span><span class="fin"><input type="number" step="any" id="tankDia" value="10"><em>ft</em></span></label>
    <label class="field"><span>Polygon sides (5=pentagon, 6=hexagon, 7=heptagon)</span><span class="fin"><input type="number" step="1" id="tankSides" value="6"><em>sides</em></span></label>
    <label class="field"><span>Ek side ki lambai</span><span class="fin"><input type="number" step="any" id="tankSide" value="5"><em>ft</em></span></label>
    <label class="field"><span>Chahiye capacity (hazar litre mein likhein to ×1000)</span><span class="fin"><input type="number" step="any" id="tankLitres" value="0"><em>litre</em></span></label>
    <label class="field"><span>Concrete rate (cost estimate)</span><span class="fin"><input type="number" step="any" id="tankRate" value="0"><em>PKR/cft</em></span></label>
    </div><div class="btnrow"><button class="goldbtn" id="tankSuggest">Capacity se size suggest karein</button></div>
    <p class="note" id="tankNote">Square ke liye oopar length/width, round ke liye dia, polygon ke liye sides + ek side dein.</p></section>`:''}
  ${['tile','floor-brick','floor-concrete'].includes(id)?`<section class="panel"><h3>Shape — Rectangular / Circular</h3><div class="fgrid">
    <label class="field"><span>Circular floor? (dia 0 = rectangular)</span><span class="fin"><input type="number" step="any" id="circDia" value="0"><em>ft dia</em></span></label>
    ${id==='floor-concrete'?`<label class="field"><span>Circular concrete gehrai (0 = oopar wali thickness)</span><span class="fin"><input type="number" step="any" id="circDepth" value="0"><em>in</em></span></label>`:''}
    </div></section>`:''}
  ${id==='concrete-mix'?`<section class="panel"><h3>Concrete grade</h3>
    <label class="field"><span>Grade select karein (ratio auto, phir edit bhi ho sakta hai)</span><span class="fin">
    <select id="gradeSel"><option value="">Custom ratio</option><option value="1,3,6">M10 (1:3:6)</option>
    <option value="1,2,4" selected>M15 (1:2:4)</option><option value="1,1.5,3">M20 (1:1.5:3)</option>
    <option value="1,1,2">M25 (1:1:2)</option></select></span></label></section>`:''}
  ${['column','beam'].includes(id)?`<section class="panel"><h3>${id==='column'?'Tie':'Stirrup'} bar — auto size (editable)</h3><div class="fgrid">
    <label class="field"><span>Concrete cover</span><span class="fin"><input type="number" step="any" id="tieCover" value="1.5"><em>in</em></span></label>
    <label class="field"><span>Hook length (har side)</span><span class="fin"><input type="number" step="any" id="tieHook" value="2"><em>in</em></span></label>
    <label class="field"><span>${id==='column'?'Tie':'Stirrup'} width override (0 = auto)</span><span class="fin"><input type="number" step="any" id="tieW" value="0"><em>in</em></span></label>
    <label class="field"><span>${id==='column'?'Tie':'Stirrup'} depth override (0 = auto)</span><span class="fin"><input type="number" step="any" id="tieD" value="0"><em>in</em></span></label>
    </div><p class="note">Maslan 12×12 in column, 1.5 in cover → tie 9×9 in auto, dono hooks add kar ke cutting length nikalti hai.</p></section>`:''}`;
  setView(`
  <button class="back" id="backBtn">‹ Back</button>
  <div class="dhead"><div class="cicon big">${iconFor(c)}</div>
    <div><div class="ccat">${esc(c.category)}</div><h2>${esc(c.title)}</h2><p>${esc(c.desc)}</p></div></div>
  ${c.tabIds?`<div class="chips">${c.tabIds.map(t=>{const tc=calcById(t);
    return tc?`<button class="chip ${t===id?'on':''}" data-tabcalc="${t}">${esc(tc.title)}</button>`:'';}).join('')}</div>`:''}
  <p class="muted">Main dimensions pehle likhein — estimate likhtay hi update hota hai. Rates aur details Advanced options mein hain. Unit par tap kar ke ft/m/inch/mm badal sakte hain.</p>
  ${groups.filter(g=>!(hasOpenings&&g===3)).map(g=>g===0?`<section class="panel"><h3>${GROUP_NAMES[g]}</h3>
      <div class="fgrid">${groupHtml(g)}</div></section>`
    :`<details class="panel adv" ${g===1?'open':''}><summary>Advanced options — ${GROUP_NAMES[g]}</summary>
      <div class="fgrid">${groupHtml(g)}</div></details>`).join('')}
  ${specialHtml}
  <section class="panel live"><div class="livehead"><h3>LIVE ESTIMATE</h3>
    <label class="voldisp">Volume unit <select id="volDisp"><option>ft³</option><option>m³</option></select></label>
    <span class="badge">UPDATING</span></div>
    <div id="result"></div></section>
  <div class="btnrow"><button class="goldbtn" id="saveBtn">Save estimate</button>
  <button class="ghostbtn" id="shareBtn">Share estimate</button></div>
  <p class="foot">Planning estimate only — site sizes, material specifications aur structural drawings construction se pehle check karein.</p>`);
  $('#backBtn').onclick=homeView;
  $$('[data-tabcalc]').forEach(b=>b.onclick=()=>calcView(b.dataset.tabcalc));
  let rows=[];
  const syncGlobals=()=>{
    OPEN_OVERRIDE=hasOpenings?openings.reduce((t,o)=>t+(+o.count||0)*(+o.w||0)*(+o.h||0),0):null;
    const ot=$('#openTotal');if(ot)ot.textContent='Total opening deduction: '+f2(OPEN_OVERRIDE||0)+' ft²';
    TANK_OPTS=id==='rcc-tank'?{shape:$('#tankShape').value,dia:+$('#tankDia').value||0,
      sides:Math.max(3,Math.round(+$('#tankSides').value||6)),side:+$('#tankSide').value||0}:null;
    CIRC_OPTS=$('#circDia')?{dia:+$('#circDia').value||0,depthIn:$('#circDepth')?+$('#circDepth').value||0:0}:null;
    TIE_OPTS=$('#tieCover')?{cover:+$('#tieCover').value||0,hook:+$('#tieHook').value||0,
      w:+$('#tieW').value||0,d:+$('#tieD').value||0}:null;};
  const drawMarla=()=>{const el=$('#marlaSvg');if(!el)return;
    const F=vals[0],B=vals[1],Lf=vals[2],R=vals[3],W=320,H=240,pad=34;
    const sc=Math.min((W-2*pad)/Math.max(F,B,1),(H-2*pad)/Math.max(Lf,R,1));
    const x0=pad,y0=H-pad,x1=x0+F*sc,y1=y0;
    let x2=x1-(F-B)*sc/2,y2=y0-R*sc,x3=x0+(F-B)*sc/2,y3=y0-Lf*sc;
    if(marlaRA==='AB'){x2=x1;y2=y0-R*sc;}
    if(marlaRA==='DA'){x3=x0;y3=y0-Lf*sc;}
    if(marlaRA==='BC'){y2=y3=Math.min(y2,y3);}
    if(marlaRA==='CD'){x3=x2;}
    const ra={'AB':[x1,y1],'BC':[x2,y2],'CD':[x3,y3],'DA':[x0,y0]}[marlaRA];
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="grid-svg" role="img" aria-label="Plot diagram">
    <polygon points="${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}" class="plotpoly"/>
    ${ra?`<rect x="${ra[0]-7}" y="${ra[1]-7}" width="14" height="14" class="ramark"/><text x="${ra[0]}" y="${ra[1]-12}" text-anchor="middle" class="gridtxt">90°</text>`:''}
    <text x="${(x0+x1)/2}" y="${y0+20}" text-anchor="middle" class="gridtxt">A Front ${f1(F)} ft</text>
    <text x="${Math.min(x1+26,W-30)}" y="${(y1+y2)/2}" text-anchor="middle" class="gridtxt">B ${f1(R)}</text>
    <text x="${(x2+x3)/2}" y="${Math.max(y2-10,14)}" text-anchor="middle" class="gridtxt">C Back ${f1(B)} ft</text>
    <text x="${Math.max(x0-24,26)}" y="${(y0+y3)/2}" text-anchor="middle" class="gridtxt">D ${f1(Lf)}</text></svg>`;};
  const render=()=>{syncGlobals();
    try{rows=c.formula(vals);
      extras.forEach(ex=>{const v2=vals.slice();basicIdx.forEach((bi,k)=>v2[bi]=ex[k]);
        rows=mergeResultRows(rows,c.formula(v2));});
    }catch(e){rows=[['#NOTE','Calculation error — values check karein.']];}
    drawMarla();
    const conv=t=>volDisp==='m³'?String(t).replace(/(-?[0-9][0-9,]*(?:\.[0-9]+)?) ft³/g,(m,v)=>
      fmt(parseFloat(v.replace(/,/g,''))*0.0283168,3)+' m³'):t;
    $('#result').innerHTML=rows.map(r=>{
      if(r[0]==='#HEAD')return`<div class="headline"><small>${esc(r[1])}</small><b>${esc(conv(r[2]))}</b></div>`;
      if(r[0]==='#SEC')return`<h4 class="sec">${esc(r[1])}</h4>`;
      if(r[0]==='#NOTE')return`<p class="note">ⓘ ${esc(r[1])}</p>`;
      return`<div class="rrow"><span>${esc(r[0])}</span><b>${esc(conv(r[1]))}</b></div>`;}).join('');};
  $$('input[data-i]').forEach(inp=>inp.addEventListener('input',()=>{
    const i=+inp.dataset.i,f=c.fields[i];let v=parseFloat(inp.value);if(isNaN(v))v=0;
    const fu=unitFactor(f.unit),du=unitFactor(dispUnit[i]);
    vals[i]=(fu&&du)?v*du/fu:v;render();}));
  $$('select[data-unit]').forEach(sel=>sel.addEventListener('change',()=>{
    const i=+sel.dataset.unit,inp=$(`input[data-i="${i}"]`);
    let v=parseFloat(inp.value)||0;v=v*unitFactor(dispUnit[i])/unitFactor(sel.value);
    dispUnit[i]=sel.value;inp.value=Math.round(v*10000)/10000;}));
  $('#saveBtn').onclick=()=>saveEstimate(c.title,rows);
  $('#shareBtn').onclick=()=>shareText(c.title+' — ARC VISION',
    c.title+'\n'+rows.map(r=>r[0]==='#HEAD'?r[1]+': '+r[2]:r[0]==='#SEC'?'\n'+r[1]:r[0]==='#NOTE'?'\n'+r[1]:r[0]+': '+r[1]).join('\n'));
  /* ---- v3.4 special panel wiring ---- */
  const paintOpenings=()=>{const el=$('#openRows');if(!el)return;
    el.innerHTML=openings.map((o,i)=>`<div class="openrow">
      <b>${esc(o.type)} ${i+1}</b>
      <label>Count<input type="number" step="any" data-open="${i}:count" value="${o.count}"></label>
      <label>Width ft<input type="number" step="any" data-open="${i}:w" value="${o.w}"></label>
      <label>Height ft<input type="number" step="any" data-open="${i}:h" value="${o.h}"></label>
      <button class="mini danger" data-open-del="${i}">✕</button></div>`).join('');
    $$('[data-open]').forEach(inp=>inp.addEventListener('input',()=>{
      const [i,k]=inp.dataset.open.split(':');openings[+i][k]=parseFloat(inp.value)||0;render();}));
    $$('[data-open-del]').forEach(b=>b.onclick=()=>{openings.splice(+b.dataset.openDel,1);paintOpenings();render();});};
  if(hasOpenings){paintOpenings();
    $('#addDoor').onclick=()=>{openings.push({type:'Door',count:1,w:3,h:7});paintOpenings();render();};
    $('#addWindow').onclick=()=>{openings.push({type:'Window',count:1,w:4,h:4});paintOpenings();render();};}
  const paintExtras=()=>{const el=$('#extraRows');if(!el)return;
    el.innerHTML=extras.map((ex,ei)=>`<div class="extracard"><div class="rrow"><b>Size ${ei+2}</b>
      <button class="mini danger" data-extra-del="${ei}">✕ Remove</button></div><div class="fgrid">
      ${basicIdx.map((bi,k)=>`<label class="field"><span>${esc(c.fields[bi].label)}</span><span class="fin">
        <input type="number" step="any" data-extra="${ei}:${k}" value="${ex[k]}"><em>${esc(c.fields[bi].unit)}</em></span></label>`).join('')}
      </div></div>`).join('');
    $$('[data-extra]').forEach(inp=>inp.addEventListener('input',()=>{
      const [ei,k]=inp.dataset.extra.split(':');extras[+ei][+k]=parseFloat(inp.value)||0;render();}));
    $$('[data-extra-del]').forEach(b=>b.onclick=()=>{extras.splice(+b.dataset.extraDel,1);paintExtras();render();});};
  if(hasAddMore)$('#addMoreBtn').onclick=()=>{
    extras.push(basicIdx.map(bi=>vals[bi]));paintExtras();render();};
  if($('#marlaRA'))$('#marlaRA').onchange=e=>{marlaRA=e.target.value;render();};
  if($('#volDisp'))$('#volDisp').onchange=e=>{volDisp=e.target.value;render();};
  ['tankShape','tankDia','tankSides','tankSide','circDia','circDepth','tieCover','tieHook','tieW','tieD']
    .forEach(x=>{const el=document.getElementById(x);if(el){el.addEventListener('input',render);el.addEventListener('change',render);}});
  if($('#tankSuggest'))$('#tankSuggest').onclick=()=>{
    const litres=+$('#tankLitres').value||0,depth=vals[2]||6,shape=$('#tankShape').value;
    if(litres<=0){toast('Pehle capacity litre mein likhein');return;}
    const area=litres/28.3168/Math.max(depth,0.1);let msg='';
    if(shape==='round'){const dia=Math.sqrt(4*area/Math.PI);$('#tankDia').value=dia.toFixed(2);
      msg='Round tank dia '+dia.toFixed(2)+' ft, depth '+depth+' ft → '+f0(litres)+' litre.';}
    else if(shape==='polygon'){const nSide=Math.max(3,Math.round(+$('#tankSides').value||6));
      const side=Math.sqrt(4*area*Math.tan(Math.PI/nSide)/nSide);$('#tankSide').value=side.toFixed(2);
      msg=nSide+'-side polygon, ek side '+side.toFixed(2)+' ft, depth '+depth+' ft → '+f0(litres)+' litre.';}
    else{const side=Math.sqrt(area);
      [0,1].forEach(i=>{const inp=$(`input[data-i="${i}"]`);if(inp)inp.value=side.toFixed(2);vals[i]=side;});
      msg='Square tank '+side.toFixed(2)+' × '+side.toFixed(2)+' ft, depth '+depth+' ft → '+f0(litres)+' litre.';}
    const rate=+$('#tankRate').value||0;
    render();
    if(rate>0){const row=rows.find(r=>/Total RCC concrete including/.test(r[0]));
      const vol=row?parseFloat(String(row[1]).replace(/[^0-9.]/g,'')):0;
      msg+=' Concrete '+f2(vol)+' cft × PKR '+f0(rate)+' = PKR '+f0(vol*rate)+' (sirf concrete, steel/labour alag).';}
    $('#tankNote').textContent=msg;};
  if($('#gradeSel'))$('#gradeSel').onchange=e=>{if(!e.target.value)return;
    e.target.value.split(',').forEach((v,k)=>{const inp=$(`input[data-i="${k+1}"]`);
      if(inp)inp.value=v;vals[k+1]=parseFloat(v);});render();};
  if($('#matSel')){const MATS=[['Steel',7850],['Reinforced concrete (RCC)',2500],['Plain concrete (PCC)',2400],
    ['Lightweight concrete',1800],['Common brick',1800],['Cement mortar (1:4)',2000],['Dry sand',1600],
    ['Wet sand',1800],['Gravel / crushed stone',1700],['Dry earth',1500],['Moist earth',1800],
    ['Asphalt mix',2300],['Softwood',600],['Hardwood',800],['Plywood',700],['Aluminium',2700],
    ['Copper',8900],['Cast iron',7200],['Granite',2700],['Marble / limestone',2600],['Glass',2500],
    ['PVC',1400],['Water',1000],['Custom density (khud likhein)',0]];
    $('#matSel').innerHTML=MATS.map(m=>`<option value="${m[1]}">${m[0]} — ${m[1]} kg/m³</option>`).join('');
    $('#matSel').onchange=e=>{const d=+e.target.value;const inp=$('input[data-i="1"]');
      if(inp)inp.value=d;vals[1]=d;render();};
    const inp=$('input[data-i="1"]');if(inp)inp.value=7850;vals[1]=7850;}
  render();
}
function backHead(title,sub){return `<button class="back" onclick="void(0)" id="backBtn">‹ Back</button>
<h2 class="ptitle">${title}</h2>${sub?`<p class="muted">${sub}</p>`:''}`;}
function wireBack(fn){const b=$('#backBtn');if(b)b.onclick=fn||aiView;}
/* ===== Voice language + soft female TTS voice (v3.3) ===== */
const VOICE_LANGS=[['ur','اردو (Nastaliq)','ur-PK','بولنے کی زبان'],['roman','Roman Urdu','ur-PK','Bolne ki language'],
['en','English','en-US','Voice Language'],['hi','हिन्दी Hindi','hi-IN','बोलने की भाषा']];
function pickVoice(langId){
  if(typeof speechSynthesis==='undefined')return null;
  let voices=[];try{voices=speechSynthesis.getVoices()||[];}catch(e){}
  if(!voices.length)return null;
  const femaleHints=['female','woman','zira','aria','jenny','sara','salli','joanna','amy','emma',
    'priya','heera','kalpana','swara','aisha','fatima','maryam','noor','hira','veena','lekha','google हिन्दी'];
  const maleHints=['male','man','david','daniel','ravi','hemant','george','james','madhur','prabhat'];
  const pref=langId==='ur'?['ur','hi','en']:langId==='hi'?['hi','ur','en']:['en','ur','hi'];
  let best=null,bestScore=-1e9;
  for(const v of voices){
    const lang=(v.lang||'').toLowerCase(),name=(v.name||'').toLowerCase();
    let s=0;const pi=pref.findIndex(p=>lang.startsWith(p));
    if(pi===0)s+=40;else if(pi===1)s+=18;else if(pi===2)s+=6;else s-=20;
    if(femaleHints.some(h=>name.includes(h)))s+=25;
    else if(maleHints.some(h=>name.includes(h)))s-=15;
    if(v.default)s+=2;
    if(s>bestScore){bestScore=s;best=v;}
  }
  return best;
}
function voiceView(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let vLang=store.get('voiceLang','ur');
  if(!VOICE_LANGS.some(l=>l[0]===vLang))vLang='ur';
  setView(`${backHead('Arc AI Voice Calculator','Bol kar ya likh kar quantity nikaalein. Masalan: "das by barah ki deewar ki eentein" ya "20 by 15 RCC chhat 5 inch moti ka sariya".')}
  <section class="panel">
  <div class="optlabel" id="vLangLabel">بولنے کی زبان</div>
  <div class="optchips" id="vLangChips">${VOICE_LANGS.map(l=>
    `<button type="button" class="selchip ${l[0]===vLang?'on':''}" data-vlang="${l[0]}" data-label="${esc(l[1])}" aria-pressed="${l[0]===vLang}">${l[0]===vLang?'<span class="tick">✓</span> ':''}${esc(l[1])}</button>`).join('')}</div>
  <div class="optlabel">Kya calculate karna hai? (select karein ya bol dein — auto samajh jayega)</div>
  <div class="optchips" id="vCatChips">${[['','Auto-detect'],['bricks','Eentein / Bricks'],['slab','Slab'],['plaster','Plaster'],['floor','Floor'],['tile','Floor Tile'],['wall-tile','Wall Tile'],['column','Column'],['beam','Beam'],['concrete','Concrete'],['paint','Paint'],['block','Block']].map(c=>
    `<button type="button" class="selchip ${c[0]===''?'on':''}" data-vcat="${c[0]}" data-label="${c[1]}">${c[0]===''?'✓ ':''}${c[1]}</button>`).join('')}</div>
  <details class="adv"><summary>Advanced — building calculators voice mein</summary>
  <p class="note">Slab, plaster, floor, flooring tile, wall tile, column, beam, concrete, paint, block — oopar se select kar ke bolen, ya seedha bol dein maslan "20 by 15 slab 6 inch moti", "12 by 10 floor tile", "10 by 8 deewar ki tile". System khud samajh kar calculate kar dega.</p></details>
  <textarea id="vq" rows="3" placeholder="10 by 12 ki deewar ki eentein…"></textarea>
  <div id="recBar" class="recbar" hidden>
    <span class="recmic" id="recMic">🎙</span>
    <span class="wave" id="recWave" aria-hidden="true">${'<span></span>'.repeat(14)}</span>
    <span class="rectime" id="recTime">0:00</span>
    <span class="reclive" id="recLive">Boliye…</span>
    <button type="button" class="recstop" id="recStop">■ Band karein</button>
  </div>
  <div class="btnrow"><button class="goldbtn" id="vCalc">Calculate</button>
  <button class="ghostbtn" id="vMic">🎙 Bol kar</button>
  <button class="ghostbtn" id="vSpeak">🔊 Result sunayein</button></div>
  ${SR?'':'<p class="note">Is browser (Safari) mein voice recognition available nahi hai — likh kar calculate karein, result bilkul waisa hi milega. Kuch iPhones par keyboard ke mic (dictation) button se bhi likh sakte hain.</p>'}
  <details class="adv"><summary>Assumptions badlein</summary><div class="fgrid">
  <label class="field"><span>Wall thickness</span><span class="fin">
    <input type="number" step="any" id="as_wallThicknessIn" value="9"><em>in</em></span></label>
  <div class="field ratiofield"><span>Mortar ratio <small class="muted">(cement : sand)</small></span>
    <span class="ratioin">
      <span class="ratiopart"><input type="number" step="any" inputmode="decimal" id="as_mortarCement" value="1" aria-label="Mortar cement ratio"><small>Cement</small></span>
      <b class="ratiocolon">:</b>
      <span class="ratiopart"><input type="number" step="any" inputmode="decimal" id="as_mortarRatio" value="4" aria-label="Mortar sand ratio"><small>Sand</small></span>
    </span></div>
  ${[['plasterSides','Plaster sides',1,''],['plasterThicknessIn','Plaster thickness',.5,'in'],
     ['wastagePct','Wastage',5,'%'],['steelDiaMm','Steel dia (0=thumb rule)',0,'mm'],
     ['steelSpacingIn','Steel spacing',0,'in']]
     .map(a=>`<label class="field"><span>${a[1]}</span><span class="fin">
       <input type="number" step="any" id="as_${a[0]}" value="${a[2]}"><em>${a[3]}</em></span></label>`).join('')}
  </div></details>
  <div id="vOut" class="pre"></div></section>
  ${history.length?`<section class="panel"><h3>History</h3>${history.slice(0,8).map(h=>
    `<div class="rrow"><span>${esc(h.q)}</span><small>${esc(h.date)}</small></div>`).join('')}</section>`:''}`,'ai');
  wireBack();
  let last='',dead=false;
  const paintVL=()=>{
    $$('#vLangChips [data-vlang]').forEach(b=>{
      const on=b.dataset.vlang===vLang;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
      b.innerHTML=(on?'<span class="tick">✓</span> ':'')+esc(b.dataset.label);});
    const mic=$('#vMic');
    if(mic)mic.textContent='🎙 Bol kar ('+VOICE_LANGS.find(l=>l[0]===vLang)[1]+')';
    const lab=$('#vLangLabel');if(lab)lab.textContent=VOICE_LANGS.find(l=>l[0]===vLang)[3];
  };
  $$('#vLangChips [data-vlang]').forEach(b=>b.onclick=()=>{
    vLang=b.dataset.vlang;store.set('voiceLang',vLang);paintVL();});
  paintVL();
  let vCat='';
  $$('#vCatChips [data-vcat]').forEach(b=>b.onclick=()=>{vCat=b.dataset.vcat;
    $$('#vCatChips [data-vcat]').forEach(x=>{const on=x.dataset.vcat===vCat;
      x.classList.toggle('on',on);x.innerHTML=(on?'✓ ':'')+esc(x.dataset.label);});});
  const run=()=>{const q=$('#vq').value.trim();if(!q){toast('Pehle likhein ya bolen');return;}
    const as={};['wallThicknessIn','mortarCement','mortarRatio','plasterSides','plasterThicknessIn','wastagePct','steelDiaMm','steelSpacingIn']
      .forEach(k=>as[k]=parseFloat($('#as_'+k).value)||0);
    const p=parseVoice(q);if(vCat)as.cat=vCat;last=voiceCalculate(p,as);
    $('#vOut').textContent='Samjha: '+p.understood+'\n\n'+last;
    history.unshift({q,date:new Date().toLocaleString()});history=history.slice(0,30);store.set('history',history);};
  $('#vCalc').onclick=run;
  /* --- WhatsApp-style recording bar --- */
  let rec=null,wantRec=false,recErr=false,recDone=true,finalText='',recTimer=null,recStart=0;
  const fmtTime=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const showBar=(live,unavailable)=>{
    const bar=$('#recBar');if(!bar)return;
    bar.hidden=false;bar.classList.toggle('unavailable',!!unavailable);
    bar.classList.toggle('recording',!unavailable);
    $('#recLive').textContent=live;
    $('#recTime').textContent='0:00';
    $('#recStop').textContent=unavailable?'Theek hai':'■ Band karein';
  };
  const hideBar=()=>{const bar=$('#recBar');if(bar){bar.hidden=true;bar.classList.remove('recording','unavailable');}
    if(recTimer){clearInterval(recTimer);recTimer=null;}};
  const finishRec=()=>{
    if(recDone)return;recDone=true;
    wantRec=false;hideBar();
    const mic=$('#vMic');if(mic)paintVL();
    if(dead)return;
    const txt=finalText.trim();
    if(txt){$('#vq').value=txt;run();}
    else if(!recErr)toast('Awaz samajh nahi aayi — dobara try karein ya likhein');
  };
  const startRec=()=>{
    if(wantRec){wantRec=false;try{rec&&rec.stop();}catch(e){finishRec();}return;}
    if(!SR){
      showBar('Voice recognition is browser mein available nahi hai (Safari). Neeche likh kar calculate karein, ya keyboard ka mic (dictation) button use karein.',true);
      return;
    }
    finalText='';recErr=false;recDone=false;wantRec=true;recStart=Date.now();
    showBar('Boliye… ('+VOICE_LANGS.find(l=>l[0]===vLang)[1]+')');
    recTimer=setInterval(()=>{const el=$('#recTime');
      if(el)el.textContent=fmtTime(Date.now()-recStart);},250);
    const launch=()=>{
      rec=new SR();
      rec.lang=VOICE_LANGS.find(l=>l[0]===vLang)[2];
      rec.interimResults=true;
      try{rec.continuous=true;}catch(e){}
      rec.onresult=e=>{
        let interim='';
        for(let i=e.resultIndex;i<e.results.length;i++){
          const r=e.results[i];
          if(r.isFinal)finalText+=r[0].transcript+' ';
          else interim+=r[0].transcript;
        }
        const live=(finalText+interim).trim();
        const el=$('#recLive');if(el)el.textContent=live||'Boliye…';
        const ta=$('#vq');if(ta&&live)ta.value=live;
      };
      rec.onerror=e=>{
        if(e.error==='no-speech'||e.error==='aborted')return;
        recErr=true;wantRec=false;
        toast(e.error==='not-allowed'||e.error==='service-not-allowed'
          ?'Mic ki permission nahi mili — browser settings mein mic allow karein, ya likh kar calculate karein'
          :'Voice recognition mein masla aaya — likh kar try karein');
      };
      rec.onend=()=>{
        if(dead)return;
        if(wantRec&&!recErr){
          /* Browser paused (continuous unsupported): restart, keep finalText. */
          try{launch();return;}catch(e){}
        }
        finishRec();
      };
      rec.start();
    };
    try{launch();}
    catch(e){wantRec=false;hideBar();toast('Mic start nahi hua — likh kar try karein');}
  };
  $('#vMic').onclick=startRec;
  $('#recStop').onclick=()=>{
    if(!wantRec){hideBar();return;}
    wantRec=false;
    try{rec&&rec.stop();}catch(e){finishRec();}
    /* If onend does not fire promptly, finish anyway. */
    setTimeout(()=>{if(!dead&&$('#recBar')&&!$('#recBar').hidden&&!wantRec)finishRec();},600);
  };
  /* --- Spoken result: soft gentle lady voice --- */
  let speaking=false;
  const speakBtn=$('#vSpeak');
  const resetSpeak=()=>{speaking=false;if(speakBtn)speakBtn.textContent='🔊 Result sunayein';};
  if(window.speechSynthesis){
    try{speechSynthesis.getVoices();
      speechSynthesis.onvoiceschanged=()=>{try{speechSynthesis.getVoices();}catch(e){}};}catch(e){}
  }
  speakBtn.onclick=()=>{
    if(speaking){try{speechSynthesis.cancel();}catch(e){}resetSpeak();return;}
    if(!last){toast('Pehle calculate karein');return;}
    if(!window.speechSynthesis){toast('Text-to-speech is browser mein available nahi');return;}
    const u=new SpeechSynthesisUtterance(last.replace(/[⚠→³²•]/g,' '));
    const voice=pickVoice(vLang);
    if(voice){u.voice=voice;u.lang=voice.lang||VOICE_LANGS.find(l=>l[0]===vLang)[2];}
    else u.lang=VOICE_LANGS.find(l=>l[0]===vLang)[2];
    u.pitch=1.1;u.rate=0.92;
    u.onend=resetSpeak;u.onerror=resetSpeak;
    speechSynthesis.cancel();
    speaking=true;speakBtn.textContent='⏹ Awaz band karein';
    speechSynthesis.speak(u);
  };
  sensorCleanup.push(()=>{dead=true;wantRec=false;
    if(recTimer)clearInterval(recTimer);
    try{rec&&rec.stop();}catch(e){}
    try{if(window.speechSynthesis&&speechSynthesis.speaking)speechSynthesis.cancel();}catch(e){}});
}
const SUGGESTED_QS=['Ghar banane ke steps kya hain?','5 marla mein kitne sqft hote hain?',
'Cement achha hai ya nahi, kaise check karein?','Curing kitne din karni chahiye?',
'RCC aur PCC mein kya farq hai?','Ghar banane ka kharcha per sqft kitna hai?',
'Contractor select karte waqt kya dekhein?','Deewar mein seepage ka ilaaj kya hai?',
'Shuttering kab kholni chahiye?','Sariya ka wazan kaise nikaalein?'];
const SUGGESTED_BY_LANG={
en:['What are the steps to build a house?','How many sqft in 5 marla?','How to check cement quality?','How many days curing?','RCC vs PCC difference?','House cost per sqft?','How to select a contractor?','Seepage treatment?','When to remove shuttering?','Steel weight formula?'],
ur:['گھر بنانے کے مراحل کیا ہیں؟','5 مرلہ میں کتنے مربع فٹ ہوتے ہیں؟','سیمنٹ کی کوالٹی کیسے چیک کریں؟','کیورنگ کتنے دن کرنی چاہیے؟','آر سی سی اور پی سی سی میں کیا فرق ہے؟','گھر کا خرچ فی مربع فٹ کتنا ہے؟','ٹھیکیدار کیسے منتخب کریں؟','سیپیج کا علاج کیا ہے؟','شٹرنگ کب کھولنی چاہیے؟','سریے کا وزن کیسے نکالیں؟'],
roman:SUGGESTED_QS,
hi:['घर बनाने के चरण क्या हैं?','5 मरला में कितने वर्ग फुट होते हैं?','सीमेंट की गुणवत्ता कैसे जांचें?','क्योरिंग कितने दिन करनी चाहिए?','RCC और PCC में क्या अंतर है?','घर का खर्च प्रति वर्ग फुट कितना है?','ठेकेदार कैसे चुनें?','सीपेज का इलाज क्या है?','शटरिंग कब खोलनी चाहिए?','सरिया का वजन कैसे निकालें?']};
function chatView(){
  const qs=SUGGESTED_BY_LANG[LANG]||SUGGESTED_QS;
  setView(`${backHead('Arc AI Assistant — Ask from Arc AI','Offline assistant — bol kar ya likh kar poochein. Ghar, material, curing, kharcha waghera simple zuban mein.')}
  <div class="suggest">${qs.map(q=>
    `<button type="button" class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  <div id="chatLog" class="chatlog"><div class="msg ai">Wa alaikum assalam! Main ARC VISION ka Arc AI assistant hun. Sawal likhein ya oopar diye gaye sawalon par tap karein.</div></div>
  <div class="btnrow"><input id="chatIn" class="search grow" placeholder="Sawal likhein…">
  <button class="ghostbtn" id="chatMic">🎙 Bol kar</button>
  <button class="goldbtn" id="chatSend">Bhejein</button></div>
  <p class="note" id="chatMicNote"></p>`,'ai');wireBack();
  const addMsg=(cls,text)=>{
    const d=document.createElement('div');d.className='msg '+cls;d.textContent=text;
    $('#chatLog').appendChild(d);
    d.scrollIntoView({behavior:'smooth',block:'end'});return d;};
  const ask=q=>{
    q=String(q||'').trim();if(!q)return;
    addMsg('me',q);
    const typing=addMsg('ai typing','');
    typing.innerHTML='<span class="tdot"></span><span class="tdot"></span><span class="tdot"></span>';
    setTimeout(()=>{
      if(!document.body.contains(typing))return;
      typing.classList.remove('typing');typing.textContent=aiAnswer(q);
      typing.scrollIntoView({behavior:'smooth',block:'end'});
    },450);
  };
  const send=()=>{const q=$('#chatIn').value.trim();if(!q)return;$('#chatIn').value='';ask(q);};
  $('#chatSend').onclick=send;
  $('#chatIn').addEventListener('keydown',e=>{if(e.key==='Enter')send();});
  $$('.suggest [data-q]').forEach(b=>b.onclick=()=>ask(b.dataset.q));
  $('#chatMic').onclick=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){$('#chatMicNote').textContent='Is browser (Safari) mein voice recognition available nahi — likh kar poochein ya keyboard ka mic (dictation) use karein.';return;}
    const rec=new SR();rec.lang=LANG==='en'?'en-US':LANG==='hi'?'hi-IN':'ur-PK';rec.interimResults=true;
    $('#chatMicNote').textContent='🎙 Sun raha hun… boliye';
    rec.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;
      $('#chatIn').value=t;if(e.results[e.results.length-1].isFinal){$('#chatMicNote').textContent='';send();}};
    rec.onerror=()=>{$('#chatMicNote').textContent='Awaz samajh nahi aayi — likh kar try karein.';};
    rec.onend=()=>{if($('#chatMicNote').textContent.includes('Sun raha'))$('#chatMicNote').textContent='';};
    try{rec.start();}catch(e){$('#chatMicNote').textContent='Mic start nahi hua — likh kar try karein.';}};
}
function costView(){
  setView(`${backHead('Arc AI Cost Estimator','Plot size, floors aur quality se rough estimate.')}
  <section class="panel"><div class="fgrid">
  <label class="field"><span>Plot area</span><span class="fin"><input type="number" step="any" id="cPlot" value="1250">
    <select id="cUnit"><option value="sqft">Square Feet</option><option value="marla">Marla</option>
    <option value="gaj">Square Yard (Gaj)</option></select></span></label>
  <label class="field"><span>1 Marla = kitne sqft (standard)</span><span class="fin"><input type="number" step="any" id="cMarlaStd" value="272.25"><em>sqft</em></span></label>
  <p class="note" id="cConv"></p>
  <label class="field"><span>Floors</span><span class="fin"><input type="number" id="cFloors" value="2"><em>pcs</em></span></label>
  <label class="field"><span>Quality</span><span class="fin"><select id="cQ">
    <option value="0">Economy</option><option value="1" selected>Standard</option><option value="2">Premium</option></select></span></label>
  <label class="field"><span>Rate</span><span class="fin"><input type="number" id="cRate" value="6000"><em>PKR/sqft</em></span></label>
  </div><div class="btnrow"><button class="goldbtn" id="cGo">Estimate nikaalein</button>
  <button class="ghostbtn" id="cSave">Save</button></div><div id="cOut" class="pre"></div></section>`,'ai');wireBack();
  let txt='';const rates=[4500,6000,8000];
  $('#cQ').onchange=()=>$('#cRate').value=rates[+$('#cQ').value];
  const plotSqft=()=>{const v=+$('#cPlot').value||0,u=$('#cUnit').value;
    const sqft=u==='marla'?v*(+$('#cMarlaStd').value||272.25):u==='gaj'?v*9:v;
    $('#cConv').textContent='Plot area = '+f0(sqft)+' sqft = '+f2(sqft/(+$('#cMarlaStd').value||272.25))+
      ' marla = '+f2(sqft/9)+' gaj (square yard)';return sqft;};
  ['cPlot','cUnit','cMarlaStd'].forEach(x=>{const el=document.getElementById(x);
    el.addEventListener('input',plotSqft);el.addEventListener('change',plotSqft);});plotSqft();
  $('#cGo').onclick=()=>{txt=aiCostEstimate(plotSqft(),+$('#cFloors').value||1,
    +$('#cQ').value,+$('#cRate').value||0);$('#cOut').textContent=txt;};
  $('#cSave').onclick=()=>{if(!txt)$('#cGo').click();
    saved.unshift({id:Date.now(),title:'Arc AI Cost Estimate',date:new Date().toLocaleString(),text:txt,total:0});
    store.set('saved',saved);toast('Save ho gaya');};
}
const DESIGN_IMGS={"design-bathroom-classic": "data:image/webp;base64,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", "design-bathroom-minimal": "data:image/webp;base64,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", "design-bathroom-modern": "data:image/webp;base64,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", "design-bedroom-classic": "data:image/webp;base64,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", "design-bedroom-minimal": "data:image/webp;base64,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", "design-bedroom-modern": "data:image/webp;base64,UklGRuwUAABXRUJQVlA4IOAUAABQeQCdASrgASwBPmEsk0ekIiIhI9C6IIAMCWVu7mCk1wzbSPfvgC8Tpl39Ps+Xxv6xzyvZuR70pj99j+Uj1j+Yb+l/S//qHoJ/Xr9lPeG/2P66e6P/HeoB/Yv9j1qnoAftN6b/7hfDf/ef+Z+2/tgaqF5E7LPHOuocvY/uQv5V4gX49/Et0x1L/c+gRg34BfzfqAf5Tzx/6/gYUAPGo/3vKD9fewT+r/6zdor0Hv18IO+3PgLaqKyBzK7I21LGPfo9/ldkbaeYpuYxH/YVt3Mr/K7I21LGPfo9/lgLK9MYBEHjzvNarhYBFOlj4TrSch0B/FzpUYJiUDJ1lRy89kc9igQikn2NZazOxUiHL+Vz73TgFgLwxgpJfJFdSpMH/egbU4nVn2dGYARlOjO2NavvcPxp2iwqMNwc8/XG1df5XZGxw1dvZxCKwUKdLHwnW19c+AIyl+Bt1ezJwtgnuKFh05LuUWL6aVnReJ2X7aNcP3HSse/R7/KvuEh+NOt56GfxlA0dkH5Y9+j38y5/g6y4cuMwF7kjkBjv2xMWYeAUSnKWstb4EyscrhcTq8S7lLz4shN9/sMB8borz5jakgyUc7jrIilDsTAzr4O0Epq7I2zZTAgk2YoBaXQ5G9dqucfDcOYaSX2xZ11ZvKQXP2e/8KmCMrMzmBB41Nh1CgbSjzsRQm1VR82pnPJ2W6t8gu5nWbY9vEUsU4TCU64jauv8rsjkRwnapVtgDhMO0eyAdpA9Lj6iYWAmCSHXv9R0KtaXYE0SRWTHovt80YhReFulQzKXBgbjCl2Q9b+bQPZVKNaAJkoGN2IzFxYBX66nqxNuQgn/Mh/p7bvtFiiYm0yzLSixr/PAhP28ESLpK8DHuiACdC+pZdWZz6rmfDQ7CTzBy21sTvOB5mQgR4o839lONcS50COJvmonFQQ/MUF0/ev45JhTHS4r3d1MGCve9864nQu68DeiVG+t6o8f7aMu9wFme/OpyvdtIKHE16UaJlOpvNQY3XEvF9/m3dE8izhVgpet/w6pkbVDec6F4/80hGjaXL96lnN3F6VZP3y5bLOY4632i3Lv2d0E6negQ9HQiN5TTX5YbJrPEttN5tj3fZg0NbnF+WlcVzc+Fen1agp0uyvcvne1dFEF3SIY3rNDqkr9GIFNMuiyalXucaKjOD81b6y2f+fscI0d6vGMLOmsW1FN2Yl9AMZuaTOZKzDI594gFKdraJdLqb8EaK8/Ny5jIbnlmdVALdeUh+UnLrUyh89Dz9hYBmHCRPDk6Yv68TBe5sxZdr/Qo98e6ZRJC4vwAP7uPNksqDDNcnCgTtEj2+9Bf7X9PXbfvLqoeZ0D3g28F614omj/wE18zxV//9hNefSK6Sf2E159INCN4brzhschiaiYAAAAAWW7x014HNKPpuetOnfiTJRlUb6583UW/6YLIKbaXdSH69R7F8/Q80OKcais1/owbIi8E50ivj5PP/YDbH8PR7lDsYjm0+Njv3B63w7uaFG4zC9s8wNeJ/WsS+IMMqTmkX0PDF81zeTuqgEw47SSHv4oAAAFppFwS/rtWkRRM1b13JiFOUV7sUsnATnpAcTIxu6d7vvpD8h2Ak2HNKN9I//z/+/tRUz5xeAt8i9R7IP9AR4YAxpn2jX8hY5Q8vc4kvmfm+1LF/EOvdCLYVItk78l8d9DX922mr5MPV70tO64NgelCHteTyq7hYHaj5xNuwdVOx3/9VdTvCx35JU+KCAJ8z7DJzlNGdYHOatR/AAerJCX7z9dt5PzjDUfWLGly4AdeYZMm1Sgl1yAZD+80K5OparWONYpBC905eG9got+kxSbiWcg4F8N1kVynt+sVpxABtE/aLm/Chkhsxziw232/UUoc82csitH9ez8l8PFD0MP2vv8MOSClnWcNnlx+OFkSaNnpw0geMsefk/dMeWfsVXPz0QsS3kxgM2P2f0YBe7o2asfdeJDLp/E7tbEBAMr2TN13yls34C/Hr77SPmFeLonzmInafQNAKreIrMojxngsg950R5RNKppJop5SyDTwO+y5uaNGXq5flUngIDcmDo5PDY8Xd0ok+uLiSLrZs0re0V9MWtZ1oQFJvluFs8+DhMlR3lTEiisZ+unD0rb9Bj8m8R9rsDrg+hMv2KYywAAABYO4SUuMqhMxzdLl1hvObhk62qs0Gg9Vyrt1Mc1liOncrq+k4GWdUJ75jT1L6xxgct7ACIsKAnfUywXSKhdEVbrvC4wMD3TUWdLA+TneCHo/b74ppaLhk1snM51ROKbDmAvpBIC9ndW2fzqSKtA3WzaOmm+4Jj46IFebGvORPkxoopb+tLZGfWf6cNyY8WZ+EG61PRkL1MpVMxmcyW2s+XXvfTJF4wFdtWW09/cLmdYpmJwrDPYR7mPjaPH7/c2z197fpe+kSSD9ZQLfNTGEnF+WnONL2h6ypSyDfndMtZMA/+2yvZtlUWweOBKmxhVKp3Qy8tW4HHv/GL/qIEgOb2eYA1m79VAAAEfnAE6IQ0gAh3BpR0l25JCEy9HNG4HAf2HsxJQTWa4HumZfoXvP8y/OiJWo//Kzvv4c7FR8OfxQi69/xPPcpvhHcialm2cx8VGrqU+OBjkAtScCAIVHAUgqxBvzyIkM9ZBKch3klVpu2g7Mm18wwv4RvnL2TM9nY3AJ0K906IPIt1pfQFn/4KpHkftP9iZktDKRokC0TZTQKPEjTqUY9yzQlLFv+5WA69xj16//+AG37AxoTwjki5Z/P1kt+a4xGNtJb/ux7aGQfKO/bKrSxFF5HTyLH9NVqDAnyRiX4qEG7auhWR6/z6/z34XibQq0bqRa4UN1qMvtKafnQxgArWgxZHzscgjtwN8t5F8iW42abbfV+qdBYdN7TtB9/zwkoGVi5V8PBjugrKY0tNeGBGBjaf1ug9RsdABvr/HfAlFq2Wl0nESTD0XW2BEB3VLrnvLX9ZfzHuT6X1xjwUk0IV6JiPLibeV/vqgJ3Q5+t09NWdQ8MNn4uB7dCZwE3CtPUyBi7XFPXak3cmDOfCkpZ+veddMd67FcMIIwt3kcyKSb+W9/MqmZ79nn17q/4//8xozIJqQBPj8iym0pyFnBIWU9D5wfybc/c7e2S2Z+2yrW0qAlBYhY4J5T6oWRcJ1joYJysBln39ysMshIT/8qKHdv4cLCDVDR98QqFRHGrmmeBxDY0vVsKKqSRVDdcNCbZMU/q8gQMF8KTKl8/Dlcd8gYS419x1yVI03X6PX4im2UfCUfESWpPrWHao69rYP0ws/YUxEGQGYYJlkQRbU7cbK4pntcuDS+kRbU7hr0ylRwiXBpe0iJBMSX2IQvMlkmk2FBtEmJg9kH1xsuDrCD2mSv6PRdc+Dvdaj+yUD7o9LWHDY4wb7Ud0t5j9/2aflafZGQri0ynfHBZDAKfr6wsKHbza5xN0S3nHkDfN0OIhVGhAxBBDPACJMQHOHRDfATAAXdFII/F9OfqPk6lYvoelVNZqddJ39GAkdOIABUmmVgKFVw7oqADzYTiSzNH0pkDTxOuG+Qy26IICHaz6a4PPqwHXqBW5CyfRcrucubW9JFC8Th+b4uLQ+YCRQPYalSgye7rt+vrh7gQm4UMiC//GFwAQX2mO1Uw2Vc7825mXBCb4hx5zxXeyzolEChnQJXRTH5lxui40NnBcLBuBbQJXRTH5lxui40NkJlR9fxuX89rY8yRreZF8/KFs4dAmvOxpENhVsemxfggqTID6udbL0Ns9Nr3zsE59PkadPk5MXFdBZHQL+O4P1IZLLuMH6L+iZGfTMQoDnFkabm+Jd5zz8Qx6ag53Eehkya9J8S7znn4hj01BzuI9DJpMlBCAFNmx5ktvlgx4LB1Dxt+wLUIXlQF1DVZH8PRCzD/UBW3k6lEwEdtVNJw8Z27BElxZwanTmmzQO3P0KSzNK7kcEKeDRUVsGN0hPogjBDTnufzIXfCR1GcDB3aM/H1ENS4wOJEeparmjeQO9pqvPg+YT4mAHwQFyp571UMgw0/atUpO0DDdQyIjXU7BgpQ9V6lcUXhcl6jOcYTvG2LgMom+SZ5FbmB9C5Fs7lkKG5QlY5hoRUZzd8M8BujR65tZa5a+l288C85P49e4FCvMK7LXKeLJ7Q2NUqheEudaNr+1zAhv1rvc4QThaKLJ8MwCoLbqZac871N6eU2+/1vWTbKivuccDvxE5xrwRIGQphIb/K9vZxa/EwIb8q/ltm6mWqGbsw0lQ4mmLQiLz5Ld8Rsr770q3mWC1fNTil1NhAKhWpDeoGKuyiW8Yorzcc32cH6WVt04Dy+SwjRMb3H0p5Fa/6j1k2ydPoP/RhNc5eC6I+ECkWz13XHdaIUKcdvHs43dg0jn/n5JiRyu1/IhL7uCuouIRzi5fMDOuwxwnbG2gBTKjIXPS3h04oGmpm/LLURvWRrc/pxXUEIPkCsEEEvgEkqBJp+uoT2oAGe6t5boE/fETrrvnhWVIUTKrtHMwbpit0Jd7HTxKRtHCtmem1fw31rQ9gO7oQzCTp4m2XsHT0twPHiLjDVG9HzUSwmYK0fa5mF6o+0PkC70EGqo/Qo+kfBFL35qYn7pVcDmweJWHDT2iPvNIOPgqDEvy2ac9Le0KICeuIWZM3qFfJhlgBdeqtCmad5sy+sqt/vpROU6es3RA5N3EzxutnUrZ0Sggk3FaWJTvz/USa4XSR73CpL3O1HhlRR70+ppa0bjFMTmFUUXmf++fIvqqujzul1n3kMRVBG5khjAaGEuOUAmK1VRgkcdtvS03C1fOV0IsArJ3ldf2iggMxrURdgL+W+pMXUrH9Ise5rBjjqTBINE1jZWFYLyJlsR66siDMLzbzzH8c0vUovcggAKsXHKi9tDX68mb3Uei6xKMONb57uXNeUJP1MwjdLrP1cYSkeRQH9BdiylDDiRDrDD/OqDMLekzXaDZEV4ebtp0+Nd95ZX+jPDWFuKY3V1xJ7QpbAIK4BG0LO0CLHQFq8FK0UnzRLzAcVlxhVmqNpOOzFcXUXR34N1crB0nQe1xOhSswkxxSlFpEdNF1id9j51Fm4dbLZVE0aSGDSLsgQvAMBId1nsGXe3YAyzRP9cZnUquuTMdixScufvKFAN7ugtAk2+6SXBCZmZwuJ2EfNcVnRXOMXEntClsAg9swHFTzrQs7LNEC7jEbRVHry6QnmfNAGLm00AR3lAiyy38VOMgoO1fNpeGMtRVwUcSaYmYOYVcHqHhBNxVKmpJQSZNb52W2SAXbMMHHsZfwVp3AT0xsch8sRqg9YpEZpY/qOnb8u/nHG52qu1bW/w/Es1HL+goDCpidhCffxasbdp7jdR3XKACd3SeIvrQYG6PLWVmsP1amhL1EvQALqDcV4O8jrrvndl/8kdTJ7UyrKEASUUi5z9kJAtHccc2GksOFWoexHdna8aNaExXIcfdDiDPp/cfajvLz3NymLGP9n3UdzYQoPWKRGaWQBrUV1ZQgCSikXOfniUcKRGe7LJrAG4+j9jqOTKBAI4aBM7VVJ6kH5wWcsitzHz28/8E6SRwkunBuk1rQAOSziBouPLvs+vYJhKQ792jON57G2jm1wb80qe2t+UGi4YF+Uz/Ctfc94Dg+e3n/gnSSI/kVaAByWcQMCzV2mHsK/Vf/CC7yI5xUTO7Ml0wp+18GalEhC7LwuIFb+2IyWDfRe9EkpN6gCYR4xtm3bfMrY0AgDUcv8Ho09XnB51n26HogzeKorXqpMUBlPGj9cr0UIPhT5O3YwrIwPcMYZak8/nMvdu8+DJWW3k9RVBwSGVhCLsuQOQa07O4wShmPp1TDR/h+KdGeHhOAc6prm514JGguyITLvBRUPQ3R3iL5Q4mmLOtpZBfH/+f95mfPwxv/FSee/1uGd1edPAHPjJfUMqdG9tFvEoLmwIAhvcRyuUCq4Ttl2weRrSDrPLhF9jyJM4spk7tf35+PlYZ0rH9Ise5rBjlqHiP4KRf6OQ3mLqlKJp0Gh6f6k0ZnKFUIXk+BswxbQPkujrwElQgPybRzm46+D2plpTcLZtz52p5XhvhALWaGHSP+VW6l9xLHJ01NHSF57Jurzp4U8pyZ4J3IhMu8FFQ9DdHeIvq5lORbAXXEntClsAgrgEbQs7J8e+gPwvrOzDFiA7ELmSttMKncc+bQmXeDOyqffuuCD/8BHBFlPQ2rrlkuEX2PIkziymTu1/fn6syzY4BF86S4yX1DKnRvbRbYdrfXRSTLTOXTC2WEFfqUcJ2y7YPI1pB1nkER1M0XuAzuP6+vfr94Yq8Ibkf/BfDvdv86ScjGTRImyyIiqCHmnnv8kBolHsHKacgQYJpRRYK4ATn9ZK+ZN7ivCEtM/g8qCn6Za+87BtD1IPa0MSGv50MWJ1+DoEXKM78wDCXThnAjnwOfWyyduooYbEEvuiNBtBIY9nKaf6tQl92Hs3GJKWR69BQHGAByoko3kK59T/4oudrvkGGdKe/dozjeexto5tcG/NKegzin/VCK6C9clpoNoJDHs5TT/TiUjRzu1LWYuh8m4YsZKBHJJxy+uo3PWGpBYC06yeIF5AYJ5qGSdUOWNnCKmWxQGmgYtBRJ2ZexHiBcJczSAI+TgE5+BYN2TBtW2BLUxCOcXJUBjH2ASDuIGQgoNVLD+JLtARz5is0sJXmx9Hkl4lv67iBvbdEOs8/BkO7rW8a77yPqXPUb2XwPY7+i/qtCYuszq082MO6zguszVPPVqdASS/wsIIKCcgGtxasbdozjeexto5tcG/NKhAr8soB8Arz9A2MRhrAewPZymn+nEpGjndqWsxdD5ILxTEgm/Rp6vN+y6Od2q9mXoP6rktQZnbgYAzbsGTEKIBLROIzYNFFXXjzteUxPywLvz3YZz4Dc/AsG7b2VSnT0ooPlP5zmJ/Lv3fflv/woXTeyjlnCRQq03n9Vell5CkszSQ6gvXTum3JlrgbjYpmQokxb0X6wp9/kXHDfM4G+LW922ti0sIS7wztKOnqKskwycCMcrsQaPncGYmEmVoYzj/QiTaUWfqQiF3V3rwyuJndmadPUVatN6yNFJF4k+M0ex9b0X6wp9/kXHDfM4GDYaJSkUMHXW92qMtO/zAWuuxAldLy7OjOvwQZEzuzPCvTqRHYmYAA", "design-dining-classic": "data:image/webp;base64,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", "design-dining-minimal": "data:image/webp;base64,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", "design-dining-modern": "data:image/webp;base64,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", "design-drawing-room-classic": "data:image/webp;base64,UklGRg4SAABXRUJQVlA4IAISAABwcgCdASrgASwBPmEuk0ekIiIhITG6+IAMCWVu9T9+gNdppnujF9QwpsPdkf+o2efy39b4J30+6bE/3Z7nI/znq78wXno+YD9ifV49IX+h9QD+uf47rbPQA/bH02/24+Hr+++dhqpPj3sZx08eb2udgv5N4gXqXwM9hBoP++9ALBnwC8QD/Medfee3bahv69frB2hvQoIONwvgLhBXUlxKgyYkb4ofA7G4kb4+ZTftkdJ40pGbZKrVr2vgNng7gDXQpPFWfuylZUOJmR4EdOebtl+On5aBSjin5WMoshCKPuyB2Q2U3Z6ATNiXCDr4UZZ0zaS/JFQs2l6XlTLZPYT8iXLQB/Yiy7uki7YXkDoMLQ0zX8IwDSD7o9C1eCArPSqwJQzEFME01FvTdJBnHX4HNhhj4JTxm6qeM3VT509N98H2YT4CG3IvUTeMpAykIzsbghOoZhOQEHvpD8VH/fX+8NR7KrCY8+Zt0dxIQEhYBbJ68CHywDE25GY5JEAckZ2NwQl0biQebRiQaAxN4ykDKQjOxuCEujefBH0DomG65bO/lrsAFC5/4Kky5QBr3TFEVjIxCmigFRqz/m+WhO6PZyzh3Tv/vR9ytVgGkH3MuiZShDPyGaJEYwEdC6QjOnd29q1kTuEseKHwOybV8SVWv8PsUUTF3E97kbbjN10BWlsIc7z34LESIIkORSEEdYA6bZCAmJG+KHiEdIxhZKyaHO3QfsMDT9kCnUkaj5Vgc/qbI6G4TvwI4ptSdaPCftvEhATEjfEjhv9D3RibZkeBy9IRtry6j/xn/vgE74tHmh6A70+ljLf4Fcd5jTHQvFDd9Cvn/ucjC0Pits7IyirVH59XyMboOqYmFkNqOxD5n+LMJJ8uQIyF9JuWyITmr0tkmhZc1zW897dYrh0ob/8J7iVM/l1aPYX/Kt0P9aXh7ReoYQKNzXJ8VjWNy6ef/mWdRlClG+ALyznYIIk/ZxPPf7mug0oBGlhkarxwc6zVfN+Aa/75oVNz18xyRkbQVz00PmIWdbR40C1azhLRoycCM6ga/I1JXYs2gPs8Rbb+76OnTEBh0SOCSF/srUgiP3zlEYPX3Vy94YfUpu/iYZEf0B0bNqTDk5ltxds9mVCecpt3GZeplHhtcnuYp+muX6RohplnTNt1RbD67ex8j1hDWqH09aI1wTLXGEiCDNif93PV9jiPbJdBv9uhCmn3ovLEiumgwSc/+WBlTmAA/uTqL4kVDPPUjUAAJYx2pb4/M2uwwvvPSVPAqEQSz+Pu+cJvzq5nxPBFhztUmXcBqnGMe0cgAAABzh6+NXo7xY8jmchsFkBtAxxgqUT/GG3FVCC03DzRHgnMJWVMJQHAXIioV8y1fsMf2CYVZKRcrhEQaekGKXxyPrNbPLm/Nr5OlC2w6uRTjDepwMN6nAw3qcDDepwMN6nAw3qcDDeqKzSUbO+w8DaSq1k5mgjckxBoFTm2OGmx/D43ICLgaRbnmM8f3EeMKqbG2NTagfz2BwNc1zmiaSyFA2gVpbO5wwlZHxeI1i6B2t3Ln2mz8DA8TQGhIuFIwYQAAMaD31d3iy+4/8SfkSXR8D4Zgg0J2VHYhi+Q7rve7s6RRI7pPjWMMSOj4fJsf8vBCDUPnKvhpmQ+tLE9+iQGJ+P5VpgGnTmyIS7JzEfH4bKfc9VReTmghYzeEe0GRyCk30MQSLqRDJNahnsRtjMs5c/C4sBVgoYZDLRkzuoSpqUoaJg15oK1s2NeyRXH/gRC7SX1U9YeOYWwvRLCSrxHno2JKcRKvXiZniCQdAH5Es24HmsWs+Q215FoxXGqtSc9DBa83S4ACCIJ5jTo60aIndRwcAcjmmQkKxDixPjy2HHlw3x7c7ck6AvXuVItzVX5KDeaiYHJJFExqD3sABo1kKMDqoDOrbR1a1ht1Kv0mZ6hKlO5G6kjNQlONP+NSsISMWJtfqX4s6wsw2ZJi+R1MsQLYMs95iqBdF/K3ST6vidL5ONECTbXkwyLX/wFJ2GOmhvNitHFCDRULuLTSP9W1zWatL0/cr4otKTDycLAZ9lhj1CAk+Q/+YoCj8AlNV6lJhPYrfV4k5+QbUruMiC8YEpLqDjnTIPeJp8Xt/8YdFp03gMFuiy/8MN1AGUM8GeDl8Gw9pT2wJi0zG2YgGnTAAABQJbJd0ihw801lKhZ4FW895oNecl27R3EsjtIWt2FByMznVguis6vOrC/rzanQa688Xp4OOiehnTlvMW1QwujhGKZqg/IzQzEBHgA25bNF0hC3KvzNU5E5bYYnud+yKCCABVVSLbtz000eyDSTARC82P9BbziGgAp2+2gCHoiBfuqC2s7Unbvhe8eG8ihPXHr49oC9cJ2QXpy29Q2JHtNtqhbj61s1ZXLDIpB2QvMhpxwcntpDulihmoi7RJevmF9sd/xzK0AQ9hanB0bY+B5MNFIIkn+gPXvkKUluWdirwsVtBgeQ2uBWeplmxE8WJ8ztRlpwjsG9xlpUE9fc7RMi9uZOkTJlFeQMch3x+NcuyNUa2HZmG89LF/BEDt6jYTC4HpEyeEA6kNQYQDYy8Y+0zRZr03g6510KxuYnGTqRi7mB4BSFFPGjCC4X4itsWFcTiHdW1Z5A+efRT3SBtqxQf1TdcO3ZYxtQ8Ld4FYjKY8YmMsnw9Nf19+dKac5yQWh2YpE62d2b2lXcHazrol+kdVaQFTTUdt/7GV2Uh7LBtc82vy4ywztjDtk+ng4j+cJm6R7KnuAGhaN1WD5AaxaDrnodEaeudz48W7XZFmLyda5iAACV/eI/ewh3i1VRAj0lmmW3R9sPRRHNJe+XGgsl9WQzb6IOjEKxDFqhxE0kT0UTRJlL12EGzOTctpEHym3GJt3A5Uzr4ait93VkhhlghSEYQKqyc87wnRIyzL8R+GlTz0ZYQ3BVnFtGv24jiE615NrVymhyHOHhuiM66P/0rOKoNhyH4CrRznVH7uZrO0hsJz5BzVBxqC7ziLbi27qK6Zs56B/vJDR/+CIMWWUQhngvNB88MQ29weqZPc3tBrMLmrjqXJfpsMVsj/h9jz5/xDTmsoMzevn3OSm2qdp/RvgdfUzPeG4t3+yc6V8y7a3wBQ5boCtUYHxAAByZckZ+8R+9hBr/x7EgPKFSQlmOodcGY/oKNedj02y9GpSqImtAViFFpZ+l6W6I6I9YCQEux5Hd8slUES0EKgkSt3lLEMHMig+XOqADBaK/upMwtVv1tnJgMX61bRWlAe1yDYB8NWLTG+Wa9BLNrzWgfWetJuch3vL4HC3JgvoTcPhF8ZLelRYPcLPlyCbK1ZvVU/LQRsk0tGEXijLQHKXdmL8sskeCl4AQ3BfmWRdTJFxFLOTSzfsNqPxGChiUIuVAYtKuCnmBNL/aB9pfDmdPb69hFnqtrO+aZky/VBFypTu0S6FpQr1f+HPB+j80/vEwMDe0rx3v3Qsckynu4jXel+j2t2nR0Sb0C2zWQ7AHnTCmYrjJ8rpZu+ss7+/cZq1SDR7qCe9SbWdKoErlNM25vzp/3xmiQXAAAA6vxdj8zMVJdDhW/9Btk5+ReabS5+qrFpNGcujH39dyxOyK9T64oPp9tWfJDwVxw3B+cZ4yD6MHBAO9UfAll2AFGmGH5nKtssud5izbo65dNqQj+xN2Rcyh+zPl4vR+QiDGppqCjHXE1N+fIDn5f1rk5rg9EvNIdGuD5f3kcIj17dG7Dzqpxv6uGFy5omWB5wHUCLfar8A7kiZQrK6t1uCkkGqQuYER3QswkrP2wdLBAFvksiVCLW1ExF9BCpRqS6hcrYHUQOA9gM/hBXggvUeFswSqLwQvEkB4k2uR1jDzCrtwz2do9xElm99taXGEfZueNTDLwBCe1kUKFnj841svcalGRmZy7xeab/lsF2ua4JAkOecVRQ5JLzkm0Z0E0pYVnkscEUXERr9U5pwnDgJtU6jENbccsdnc/fABuHZGuMRey8rko/eBwkOzHAZXt3yUoijNxR5H02Nq8HMH4eTatPdy57VMYZX6TzQHheD0o7jnEDLaiXZ+jLX35EY2vbB52rJ0UfrNkpN7yBhbX/bn6xkUdVPRJQ3DEfpZ7B5FQY30hqx+6Eym7S/1NqsVRGO6EBwf6QxC6xqexIYX8empNb2eeAka8Gn2wV7KGi37+O3dmITIdK3bvfwpX7Ji9VNjLON9RF5RzIDxo3MKU3wMTRG8RC4tMezbnwAt0oPYSMS/WUGTKIzwbEiHswNWoo/v5UcBW2hqDgkDFxax4MYcRn/Zhwc3oLUsjdIdTNIoHDZ7+CFjoaxsgYA5d9XOSq78VCb20YywLopxpDQ4IgweA+ny7hxkJKev4Bo1x/JE3yFQqz7MFFsjKFAYbvg2O3LOcXAmY5BcvUtZU5OlMscCs+j1nf0Tc/1xsqgR6BjMxaLz8FM8q0eIyMWIUVjeLxCOEo/vT+ij/vhKOIz/twoNLluxxTmtSuqYh/STrdQsVuMeDklH1D5EDX/9AK3NATrjyfqzVI7XCREbovAqt5WDO1o0TFGoUyXNqH1BXyLI3P0gE1dv8r1yyhA8Y9/jNm9d8Gx2+ob8kHfaxlqy2tyc+Dvg2O33WrcUXqwozK+VDEXCJpZnY450joj9FHSLCqlDwRcJM91zfmv/hBhiF89vGINLluxxTmtS49jgmXBN8Efpt2ehW25XnPEHVLCHk1O2cUGVOe3A3VhjAAiV34qX/GIeQYGZZLLVqDAjMxaMIUrPfGmNL0fov9z6XvwC87WZoQEqGNZ0qiQV4amVn8L504YY+15YnO6C4hGM7Rr4BIoXIYPop/+rMHFZBMbrfNqcQcAlYyZc29fBAx5qr/5jNZqB+b2dpQCFVUMw/DKOVMQpFIgZcn2jDCMQYGW7g9BFAfpJDSMbNuly5e48MN9xmWRcT+cGbAdHjS819m8XSEV98IvhS03tMEm8ro8ANtjEj9LU/1T/xuhgJ0i5AeNpujP4x2b6O5lEUbXkslbxaoH85UQdNjgmWvIrKXyvQd+KKnZNgBNAf54XmC+0w6riZCZfOPrKpiFIpEn3JxerGuacddWlnyRhCDGrfk2HSEV98IvcIAHW/Abhk7YOlgYg88Z3FVfZvF0hFiEYgwdy5bDtj27SwZKorEOjMPs6oOOd6jW2stAbXtEoIsdjhRVbjG4GPY/0+Y/u3nOrMZqIZ6KvEL4mf7tNINzE/24FGFXXEmx42EplO5VTfzpJeIZgWq5t4D8HjoiebtxjcDHsf6fMfoodtiuX/Mcf5hWNZCAZ/g1pAXgJoixsxnxTF4g1AuWomDsyIpANgDITbURA6AsFEeJHBJRdMTqgLkSeStoJ0KymgqRNfI3xHHqUNDgiJ1VQT2aqmCBj5hF2wpA/dXk8tI8mhDptLkRf6z6GvoWWssZtAOg2ydK1D9sdXMS5WjSRxpGdSeU2w8VOwYNQvm7vIi5KVcR6CJxJ/G4dbL+k6aFZM+hr5SVO5rqlDQ4Ifn4Hssj54GnG93xv5crRpPA1H4qN06jGdSeVG+P4nf75xPRxT1hWoMvwWC3AWsUQhUjtcJEW6u/0VLj3wMzM/bRjO3OoXQgs4rg2XPIaD+YB+ihbNuxtHZmUX8tPlPmcqqkLj+H0xoGwmDd0h4pGmsBQlSD0/teszTQvax+laA/XuV1zWaHoVhE7b/SHFKu1bhh7kImvlnkO507a7HTy0xkpgReYptBNO9ap8joqMQ8gv+qVywuLulKEwKEuYswtb5PR7Ly7hWtH0P1snBVc5LoGetL69lRqETnVI5FSHyFeLspDiiEZpg/WkuqOfE7/fOJ6OKesK1BlzOK/AcT4mF9/XcuGlrU+FDZAz1pfXsqNgc6hdCNw886HoaXWMzL9h0uGpEdG7kmeCOfE7fG57/2hdfw+mND9CJSZajhUfmI5clOezq/I89tbwCb9mnWcvbIVDui6jC3i244s+vIY7TiLFFtMf7OTx2nowVSwL2INS0KejEBgqVlw20M1EQaXLVvDrfOsKMdGIDBLZq70NaMYlZ741wBzWwdqQedEhrmwxe+C7kX3N6PO+D9hHjfxVfI0R0o7bOjFK70PAcb+gByed7Zuw4Z89oCOiPh0NaL8LeLbc50V4BRiqBLinhSCEbmrvQyN6PO+61KGuSzRCAAAA==", "design-drawing-room-minimal": "data:image/webp;base64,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", "design-drawing-room-modern": "data:image/webp;base64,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", "design-kitchen-classic": "data:image/webp;base64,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", "design-kitchen-minimal": "data:image/webp;base64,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", "design-kitchen-modern": "data:image/webp;base64,UklGRowWAABXRUJQVlA4IIAWAADwhgCdASrgASwBPmEsk0ekIiIhIxCawIAMCWdu40iMLzJwEexXikEZhn/wubj6g+jfqL2aegP0Xlg88f8D1p+lDxPOnX5hf2n9Yn/TfsB7rf8B6gH9d6jL0AP4B/gPTc/cT4a/75/wv249sPVNPH37B+0fwl/cfz/7sffGuI8555f4vvF/Jvrt9gL8e/hn6q/ST9U/y3YV6n5gvupm19xX4q+4X8z6gH+K88/+P+rPkKUAP41/lv+L9qvzP/7H3Ze0f6x+mb7CP5//Z/159ub2F/vP7In7BkkoAL9M0fpgHg2VPgypSJenvlalIl6elCoWq1qSB0aTNSJenvlalIl6e+VqVZKOXGARA4AYI1NuGoBdODUAumkYhUve53xqLpgMSyL1jTqsOM8XctsGORF4X2AEcFRtTYqmaNNk/o5qbJ/QKaZzHvB27+RQ75Lyle3zDODVWqAC5odW3ZYDz8FfN5bjDVhip8GVKfHrggZT+xL3Xc5H2HsoKvi1TlnYeeHYCo106G+a1wz1eRcOJLn/S/6GrP6WXzkIqvqWeANekWAumtzmLYW2mSgZ0YAS9zI6dwmWD84OJaZXHmHR37dahKhvWU0dXABXrHe/UcRWSQTl0sNbC7zT7TXHEr7ZH3XD0qcVllmAU/G/G8divTbOxXpsQPrUUgp2mk2shHfHtK/17Ug/+bQZiK8qVRVIJuNz3S/NMMepB+oDxIQxE2/F841zJxDUkm06oxKnnGweJQRargJjanRht1YkzbtTzAKoB2WIHObrAvdSq+kBxYwlfSdYQmB72kkieb96GzZBPxsEgxOaivW0RnVIhGDyz27S2yiRCBwwfTZbE/I+wd91KZrlWW98z5w2oOnv3fzQBuRObUEA06Yp6GyK/R9lsLDcmcn7f6Cr3F9Ze1YJgk5fy6KnEY6s3Z9PqqmCHu93bNiCfHfc7FS9rRwudQQgIBPy2apnbgjVJaMZzr3sKITiCqAtTadhBksRr+8LVRhkVw4C9Xf31LZR4tKZozPbHNR3sOBk+dNYKaXcKyTn5GpoQ27YCctMiHsCwNk06VWoxJlkY1srXh4Dg6tI55RuJjLcPEnBcCr3XZmExG89jOGRlqE2Kl4IM/mW5Y7tHG3q5a0eH06YThQbUqmBprNxwD2CYywS+yxATYeyt1XIiIWxf7l8oYzKaEiafJhj2yjmYysg1MM56gYyeOlqX4g0tLrn/K1di2Echv+g00D1iznf9eB69knuRV3EipDurvaiXMZQtktP9/u9aMQUwP8+4prWxP2X7LH6f/BguK/bmBJ90feUfmn8a9H13MrarU6INqgAHT9ihWdjiSaTusU9rv4VCdTP0Eb1A8GZ6gvelI+SZgdJL9jeXmkYHSJPgNqTwlwdCpP+pY84upil1ABMzWpiWBfXX/34VDRiwOkSfAbUnhLg6FSf9Sx5xdWcmsnDQAD++4834okSBsH3BqIDZnAfpqLkwiiPeHLEgWFA0wA/O5RypWKx/gHr5njYf/7GBc76ZCd9jAud80n3DYyc53mQOAIu4AAAAAF3tUM8XNIdcR6xherP9dWRHEV1xI/LL2e9v1pT9MK3O+WkqNdQl/26RYr+U6/2Mx1mAgk/THRxR7nk6Pvbgjeo9jEOCupRo0FGQKhN8ZJJI5C3Ai36INGhke45/34pHn/EKhP7lzR1cXbhkaFRlNhgE1hchHgoAAAH5OFt4rHaoGJsXsrvSL68nI7vD2ljtld412AkdJD1Myd+oKd5LcNL+XWpH9f/n/z1kCQN7v+lXeauvsj1sn917M1B+uOQL9J6/R18SWJ7qkzV6hxlN40L2ntw0aIp1DyOmBvPtOExQzV7iPKQXQWjXbcmJvnLncWY+cfiuBX8JYRMVH4Ddd2L5CL7fr13VdSsZrYu0JeN/Rm9fcAD9Sf64dzp1AM9NRiCgDROM30Nglsqjecp7SRVzaV6Ajey+ea+sgbYUe1q/RBj4DTpnznyFOHJXVTod4uk4iTHgKX4Bj4zoqZsul+o2rIBmLeWJz+59euRQNf97wFf7XUbzeyQx+Hzfg0YoPp09Tl+/ZqV56intxIP4MMRF8kwD3Enqvt2k7aaA/RrY56bDeyB/91/bIYWABDQ2pdPpjWHCAIf5Kck1SmWrbuBoWg/w7bZihURAzzPDUMeBTqh+8woA4Q8nRifEugMvj2FvhxvqXCz6gxucEKRnXpkSj3xvSVf3e2DjbvGeBCq59F7zX6j/HRm6e3IQACOK7lQesLyifvHmIa7IEHozlxfidpgiPWXkCyW5vpLp6umbmwHl2enU7HDdEyA/xPKCxusl7hjUZa8GJgAGFdUpFR8hVjnCDL2tuDjjQAcU2EO8JgAp/LYIGMWIzRuBJBfmDi/1lZN0jj2ZqTiCaYE+rLsXH4iTW40NG/taUeZmRDqWO+d72am6aTKY3+bwHsvOqIwhrUwjDJrZYZzqtElTrbpoOxRoKr2VpFse+TSQ/gC5S4OhqAgIBEVWVbNomALFWcCd7otBo1vySMt4OA453v2v6/qABLR8ArednNaSCFOXWdo5Eb23kzhiW1KXj2H6XnicjIUVsMiKhI3zV9lHudTO2yKqhmoOvjuNe7fSTxyCxZU4WhBd3o4pTXG3oEigvezCeNUcfHs3J35VJzQJVtYKJBMON2hHix+NRga/4z3qvPZdYAjwVSK7l9gVi/JTOqRfvvYx/XhyjZ1yJXC4BZSID8cqxzyg0lFukLNnU9nkM21B9eWeG39N2YS6NGbKx4FUX7eU3zzQ8GbMv/YhS4qYpWzc66nqVcmpPI03wK48n+PzwKyuzFjwAAcIgjJwYm7wY8rN6Ost5zh7JULbTQJncN3Dz6IeusRHjcKyy2rH2QVNx6HJxVx5mjamwfq/8B/ZBCxneqLu7sHeg0sWh69isCZ0GsJS6zCiX07byuwOJYVCcNrPbpGzXNfKAO2MEQ4rDFDh8DHf7B2GpNXLF1ueWuu9ytdiAm3FRrJUBl8O9SB5feOI1HM4cbSZHqFlAbHt80zBU+GXCwDriTvEb25kOcvbHvmQfckZTyDNn+1E5zewHSRGXt+hQpKXVkdq5KWou98l9CrMTrHH2mDoDQnQJd65xDB6V77V7Aixb2b6qZKP6Z0adb6JavxMTdavAmqdQfQaBpkf7UTnN7AdJGlM+v7G7OLUchdWjT64T+o3G/Srrn580+OXPXYSF6BJJQOwQR0jsNZyTywZcgG3o89lOLM2Pj76D/SVu3JbPj0GgaYLv/X/RKzN0NqybEszdL4+fGMpZyqHGeIjFFQ5sJ43yKjEs9GNRtq99tcCbV7Aixb2b6qZFMlsAspGcE/fQf6St25LZ8eg0DTI/2onOb2A6SNKZ9f2N2cGplmFgDtWhCbML8/j8h7TB0BoTmf2TtoMEar3LXhYRdrV7Aixb2b6qYsQ1WG6v+5t/9R/i3yuKflCTBBdTgYnDwCwApTTnaLdEtVgI0eU51Sv2dJtCVKZyxQkWGjuNwIOXNlWBKHoRUEobUBvtHzR8z9hivJ80b7dcczJa2Hoo7x52uLV11nuZUCvgq6OokhYHAK68nosWvUipqkDtCAgSBgxRDdG8oYSNpj57XERe/YD60QMLy0V4ZI/71gASDb4EnTDrgUZ7MYWTXGXmNqbT5CJmqX0TYgjrJOoTQ1OKuI91r9optCEE4jFzsiwes0i18G2hCCcS25KwuXffx+o1WfKKN2Pz6V3ZJMCQ4MvMqfUzahdV3jUegDOYaTox+BPIjjuhQPw6BQq1cASeQG2CG8uiQj9jhv9fWWimCjdF2kS9G63Q0HRw5X9d1TgafHcgSghBmw7WTx2WK28w8NCVa6oB4y42VTvvfH2XEDdnjmC/YvphRTS4rfimwjaRNEYESR1L8gTuwmPeUpS/e5PNt/V1cUxXkRT7RZxqYKVOiDRWqB5WR9FBnX51wL3XU9UK5ci38jpNy3vnIYKqKP6lOOCMt394mNgjX73J5tv6urimK8iKfaLONTBSp0QaH1EZfx/74pZzLH8pUeFjW1tX9So+7/w+4/5mPA/sxznijLgfTMW9zZGYDV1cUxXkRT7RZxqYKVOiDRbjrD6YSDJAQyoNF0Ahpl21TaZ4E8JrZQJ2QItAtWQn1KccEsfc66AYAF7WO3wBEsEvhsAAr8LAO3Dr2olj5yoAM97MejQzQwbzpO/vIN9RCsEpgnCA1NcJeVlPWPRecOEvb1Zj6CqqF3d9VUmWmgsktyiIreUhVxyxrMDxluI7oz+RsGhnq8giyYfSCZIV93TwcM9jlcsSDE1Z5pZFv1tHd9a8nYzYmWrzs69eaWRb9bR3fWvJ2Q+9ktCFFgNAeFyQiZzJW5ghK1kJinlYmXMb2ygsY+fopRCVN8XAPjloLhiXADlHJCyCJV8Tegz5yA38d2e0sM4VDW9LDJn5gSdItY/3tjT9Jdol+nEBJipT5eOC4RhzOVekutUsBc7pfkfDP9Qr1eaNcwiq2XhhWY5fkDVDwYiaEEFXDyu2WEopWEsKPPG0BQnn+gb2X2KNRXsNbXtvq1b5fp0UPalwyvdxhJpCOHedV9hs5nnTvGAXaB1gtjLd557fL5GKSHPyThTSp47vR+Y8aNI30Fc7K3+RFnR4BZ0Vs4ON1+V/i2vykqC+5vp3/z4ylTzxLFLcY0KxdPmStbrAzCzWC/xSa2CIzBpLjIJwz5nCFGz3YfBi423elLVARXi/PeVJELPuVt+4buzYzHYq31Om1EkYGYWYBt+zRiuKYda9MPN+L12zzZ+wYYomeYLWA2v+NZAQeGItSHQD7GgF8mTQ+dioJMEdq3nXFSKIwyMgMQAWw2YKvWDvsINWpxcbrNV12YywHYc+w+DFxtz75N46CB/pxfPjKVPPUq3IQgIglLsOxFsGkz8Mr7OgNo3RIspy2d2/QQBGhqbpg5EU5nJobSPbvdZzPI6VWRSeL1sS4gpeYB0MEItqDxz6/IXikBGJroWTgu/MVsyrQkF41ijQVPPMAkJpD/4YQ/9P5oPCmByrgAO1s3999VhwwmBzDs3u3LByFGsvuqh8j7Nag8c+vyF4o94OzuEHJHzDKwDpPSFEFcsQHKYBTvXa6G5tvcRKcD0DOZzjJEZTGRVinae04m3PeuwjjHqvq3GNvYlk/drqnmS5T3lv5lq8hwgfLhD+RnbYHZ5qybYIlyzYK34y6BGeeIVxdx/8YDM6pZv776BRJqU9+kbR+ufyjaiMpVBQSeBOYfCZWpvd3GhELzO3NpepfghKOP7pm6En/vnyL6xLjBgIPOrWrz6eXtDRwzLCufa58DkEXme1NNqbVgNvocr08NfTbNJCJ4BKQGh5oxsCnI482onlvSGJZwdoWpS2XtVuIBUiFYQ0alRJESUOvRtiEUoiTdDwB4IDuAXXcTZ3fHeNL7gP1eYdMbn0OyifvRpOYVuxGPcicyJ4q2lvjN3f1EBgKl6ZTaJnZFs/TkKVoqhxAXnOKSp9TiNMxtJtTBtRCVdhZO560LsAYmaPkWt6WVne7jd2lJZaDAC7q9L8yP64KHpm1AOV4f7Vb1yJuQi2mLcBqDCjWVORVjejScyT4qMEFiDPeAUTG0m1IVtnYMgVFza9S3ikabsTsNbyUEyZbI8Pvrr1Umzk3RExoAu/J3O87U05YEIJMksAss6M+pAC0KGd+nZ/0/VJ7vWl8fu2iYNUBwg86tavPp5P5kl4OH69hxXecGNEsIjg4r9blKoAAUFLUWsu7R+GO519MxfU/Z1lcTJW0H5kl5xey6VDjCK7C4WKhR7+8u9pPSy3iI6Blo3oVRLQ9q1691h9GRMLkqoMIxmjB19Qy3bBNzrHPW0SShcskbNeJKV35ItajT+P9sqpCd2u5h35HggV8/YG4ZK+R193P207/XYt7I1ZCZNZxHv56LbuhB/8ILvIlr8khCuTKf0Jwm4eAZfEqVC/Ft2tG6dU81PYUMP5WR7fW8XYZw4iWAc+lb8K1bKoSP4ChoMuBfRDFp84cmpP5mPYLXJaLTNXYt7I0+tG6FkI4FJgeMM20+H8rHq69d3TwC4jTTrdIpVxE67GaB0r6pnpGwA9sT5x7ElfI6+7n7ajiQhXJVQYRjNGDr6hQd6DNtGqgyXYzQOdZa47QFY8G0f5gVHdUeNWpgQmCNwtEVsZMi/MrtSekd8hQZOh8/h9/NT8P9bDkznb+/8X3/wgu8iWvySEK5L7/wtACdPuITlYd+Y/jWOKjkyfiAm4cGnq0a8oxwZ1ILLyceuGuhP9TyvAnsWyHUWl48fXt+1bY9yuOr5JpPoAbcVuK6FMODZgvaQkTZOntdrgFA09FNkTd0W3DB30iBb3+NPTOMwgZW/4GOuV4E9Y6rX/ktkOotLx4+vb9rO7FzR9TtFUOIC85xSVPqcRQR4Uv6yKTxgswSHNho7Nii5taK1lH65OyJqIAFTVdcQ/MHEH9THRQTM7+jLmqTSj/i0B707TxwppU8d3o/MeNGnG30OVd2mnLFgKe28ehL2Pkfo0liXol8HTVl7y/1lIJsILWmRvwLGzbPFdX4jnYqiZXnK8xKiru2iDsGwq120AbQB0TcEDBanuLU0vV65ytykfBqgOEHnUcr9kXPIOiL9kw0SV++rF53dCb2wtw7cyXruC24a8Cxszf+wyM9lecrzEqKvXEbkwLpiATqkoNrvNNIcbUfrZEjIqsevOmCqaKocR9UupQTKN+BY2bZ4rq/Ec7d8UIzHNJcZBOGfM6EvXOVtF0eAPBAeDT3+nRSC8xPLekMSzg7QtifQ3qPbW+5Sp+TqCpyRk/O8XplVLD88KX9ZFJ4wA24x1QSP+JOBbCIkQyisRincjhTS4u8XDCsFPf+wIU+NMc/ZFzximNYptMhGZd8qXEHer0f2wtw+4CUTBVyf6W3GuwV2M0Dn4bx6JGIBaXrR3DhBYW/9cW1q+9nE4LqDaaVyTYfDGFxgkd1owHxgwbFyujKlVioaX3Ae2vGHxWG54HqgV/SuKIN0vR3Xz4mn9aY3AbiSiTh5DecSvoYONj8ES5sbWP0MrwJ6x1Wv94SnI/MDeyQYoIr/DmYabaOHAAqSnCSKUi/8OwvO1fZ2u+/HL4WG5bIdRaNy4K/RtwJa47Zz59rBIl4nVuwD8Nkk3WiLsR+ShEnITWpRrJpfmhHmsPJw/wGh/DCH++D7PSHB0o3Ygl2SYbUT0jHX1JoietIBjmYkmkxsKkth1/pXJNh8MYeCmA6NeSAPzEtcduV4qrHtT7G0m1KHzKo/PtgF8F9vlDoS2fBdKIoDG6VP4Av9HspsDqeaxbYGHwxhQALMtZfp2nAyUuBpMNIhf5tTBwDDz2w7AXZ5tsUiB8zobP4FzGzB/EE+vNDJ3w1J2C4q3ENi2Q6i0blwV+jbgS1x2znz7WCRLxOrdfltac5pUQAklnWVOT2JXyOvu+IanRf5Y0wA2v4YQ/5VMpRfqWmf/q3+7wqH0X/q25I//CkRNdycVt3TY9lGrkrqwm/uNWGcpsEp3K3oDKfSMrQHLyT4Hv0Mdgc+3tHQVhYW4PhhMGb+406MDdkYgY7SwxIzJL4YmEjmcVblI+84auzjADzg5yTK9sgHLFuBY2m8fM5/JlhiQtbZ9a0R/R4pH24GIaQTJx4VIoiEXc0s864I1GjDE3eG7IxAx2lhh/D/9Mg7cm/uNW9ukA6o8IAAAA=", "design-living-tv-lounge-classic": "data:image/webp;base64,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", "design-living-tv-lounge-minimal": "data:image/webp;base64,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", "design-living-tv-lounge-modern": "data:image/webp;base64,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", "design-porch-classic": "data:image/webp;base64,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", "design-porch-minimal": "data:image/webp;base64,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", "design-porch-modern": "data:image/webp;base64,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", "design-terrace-classic": "data:image/webp;base64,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", "design-terrace-minimal": "data:image/webp;base64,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", "design-terrace-modern": "data:image/webp;base64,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"};
function designView(){
  const rooms=['Kitchen','Bathroom','Bedroom','Living / TV Lounge','Dining','Drawing Room','Porch','Terrace'],styles=['Modern','Classic','Minimal'];
  const art={Kitchen:'🍳',Bathroom:'🛁',Bedroom:'🛏', 'Living / TV Lounge':'🛋',Dining:'🍽','Drawing Room':'🛋',Porch:'🚗',Terrace:'🌿'};
  setView(`${backHead('Arc AI Design Ideas','Room aur style select karein.')}
  <div class="grid2">${rooms.map(r=>`<div class="dcard"><div class="dart">${art[r]}</div><b>${r}</b></div>`).join('')}</div>
  <section class="panel"><div class="fgrid">
  <label class="field"><span>Room</span><span class="fin"><select id="dRoom">${rooms.map(r=>`<option>${r}</option>`).join('')}</select></span></label>
  <label class="field"><span>Style</span><span class="fin"><select id="dStyle">${styles.map(s=>`<option>${s}</option>`).join('')}</select></span></label>
  <label class="field"><span>Room length (Advanced / Custom size)</span><span class="fin"><input type="number" step="any" id="dLen" value="12"><em>ft</em></span></label>
  <label class="field"><span>Room width</span><span class="fin"><input type="number" step="any" id="dWid" value="10"><em>ft</em></span></label>
  </div><button class="goldbtn" id="dGo">Ideas dein</button>
  <div id="dImg"></div><div id="dOut" class="pre"></div></section>`,'ai');wireBack();
  const designImg=()=>{const room=$('#dRoom').value,style=$('#dStyle').value;
    const slug=room.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
    const key='design-'+slug+'-'+style.toLowerCase();
    $('#dImg').innerHTML=`<img class="designimg" src="${DESIGN_IMGS[key]||('imgs/'+key+'.webp')}" alt="${esc(room)} ${esc(style)} design" onerror="this.remove()">`;};
  $('#dRoom').onchange=designImg;$('#dStyle').onchange=designImg;designImg();
  $('#dGo').onclick=()=>{designImg();
    $('#dOut').textContent=aiDesignIdeas($('#dRoom').value,$('#dStyle').value,+$('#dLen').value,+$('#dWid').value);};
}
function structureView(){
  /* Single source of truth: summary, highlighted chips and proposal all read `st`. */
  const st={type:'Residential',soil:'Medium',zone:2};
  const ST_GROUPS=[
    ['type','Building type',[['Residential','Residential'],['Commercial','Commercial']]],
    ['soil','Mitti (soil)',[['Soft','Soft mitti'],['Medium','Medium mitti'],['Hard','Hard mitti']]],
    ['zone','Seismic zone',[[1,'Zone 1'],[2,'Zone 2'],[3,'Zone 3'],[4,'Zone 4']]]];
  const summaryText=()=>`Type: ${st.type} • Mitti: ${st.soil} • Seismic zone: Zone ${st.zone}`;
  setView(`${backHead('Arc AI Structure Design','Plan photo/JPEG/PDF upload karein aur dimensions likhein — preliminary column-grid proposal milega. Ye certified structural design nahi hai.')}
  <section class="panel">
  <label class="field"><span>Plan image / PDF</span><input type="file" id="sFile" accept="image/*,.pdf,application/pdf"></label>
  <div id="sPreview"></div>
  <div class="fgrid">
  ${[['sLen','Length',60,'ft'],['sWid','Width',30,'ft'],['sFloors','Floors',2,'pcs'],['sRate','Rate',6000,'PKR/sqft']]
    .map(a=>`<label class="field"><span>${a[1]}</span><span class="fin"><input type="number" step="any" id="${a[0]}" value="${a[2]}"><em>${a[3]}</em></span></label>`).join('')}
  <label class="field"><span>City</span><span class="fin"><input type="text" id="sCity" value="Lahore"></span></label>
  </div>
  <div class="selsummary" id="sSummary">${esc(summaryText())}</div>
  ${ST_GROUPS.map(g=>`<div class="optlabel">${esc(g[1])}</div>
  <div class="optchips">${g[2].map(o=>{
    const on=String(st[g[0]])===String(o[0]);
    return `<button type="button" class="selchip ${on?'on':''}" data-st="${g[0]}" data-val="${esc(o[0])}" data-label="${esc(o[1])}" aria-pressed="${on}">${on?'<span class="tick">✓</span> ':''}${esc(o[1])}</button>`;}).join('')}</div>`).join('')}
  <div class="btnrow"><button class="goldbtn" id="sGo">Proposal banayein</button>
  <button class="ghostbtn" id="sShare">Share</button><button class="ghostbtn" id="sSave">Save</button></div>
  <div id="sGrid"></div><div id="sOut" class="pre"></div></section>`,'ai');wireBack();
  const paintSt=()=>{
    const sum=$('#sSummary');if(sum)sum.textContent=summaryText();
    $$('[data-st]').forEach(b=>{
      const on=String(st[b.dataset.st])===b.dataset.val;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
      b.innerHTML=(on?'<span class="tick">✓</span> ':'')+esc(b.dataset.label);});
  };
  $$('[data-st]').forEach(b=>b.onclick=()=>{
    st[b.dataset.st]=b.dataset.st==='zone'?+b.dataset.val:b.dataset.val;
    paintSt();});
  paintSt();
  let uploaded=false,summary='';
  const detectDims=text=>{
    const t=String(text||'');
    let m=/(\d+(?:\.\d+)?)\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)\s*(?:ft|feet|')/i.exec(t)
      ||/(\d+(?:\.\d+)?)\s*(?:x|×)\s*(\d+(?:\.\d+)?)/.exec(t);
    if(m){const a=parseFloat(m[1]),b=parseFloat(m[2]);
      if(a>=10&&a<=500&&b>=10&&b<=500)return[Math.max(a,b),Math.min(a,b)];}
    return null;};
  $('#sFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;uploaded=true;
    const url=URL.createObjectURL(f);
    $('#sPreview').innerHTML='<p class="note">Plan dekh raha hun…</p>';
    let dims=detectDims(f.name),note='';
    if(f.type.startsWith('image/')){
      $('#sPreview').innerHTML=`<img class="planimg" src="${url}" alt="Plan">`;
      note='Tasveer lag gayi hai. '; }
    else if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
      $('#sPreview').innerHTML=`<object class="planpdf" data="${url}" type="application/pdf">
        <iframe class="planpdf" src="${url}" title="Plan PDF"></iframe></object>`;
      try{const buf=await f.arrayBuffer();
        const txt=new TextDecoder('latin1').decode(buf);
        const strings=[...txt.matchAll(/\(([^()]{2,80})\)/g)].map(x=>x[1]).join(' ');
        dims=dims||detectDims(strings)||detectDims(txt);
      }catch(err){}
      note='PDF oopar dikh raha hai. ';}
    else{$('#sPreview').innerHTML=`<p class="note">File lag gayi (${esc(f.name)}).</p>`;}
    if(dims){$('#sLen').value=dims[0];$('#sWid').value=dims[1];
      note+='Plan se size mila: '+dims[0]+' x '+dims[1]+' ft — neeche auto bhar diya hai, check kar ke Proposal banayein dabayein.';}
    else note+='Plan mein saaf size (maslan 60 x 30 ft) nahi parha gaya — offline app tasveer ke andar ka naksha AI ki tarah nahi parh sakti, is liye length/width neeche likh dein, proposal usi hisaab se banega. Asal AI plan-reading ke liye online AI/API chahiye hoga.';
    const p=document.createElement('p');p.className='note';p.textContent=note;
    $('#sPreview').appendChild(p);};
  $('#sGo').onclick=()=>{
    const inp={lengthFt:+$('#sLen').value||60,widthFt:+$('#sWid').value||30,floors:+$('#sFloors').value||1,
      buildingType:st.type,city:$('#sCity').value||'—',seismicZone:st.zone,
      soil:st.soil,ratePerSqft:+$('#sRate').value||6000,planUploaded:uploaded};
    const p=structurePropose(inp);summary=p.summary;
    const W=340,H=Math.max(150,Math.min(300,W*inp.widthFt/Math.max(inp.lengthFt,1))),pad=24;
    let g=`<svg viewBox="0 0 ${W} ${H+44}" class="grid-svg" role="img" aria-label="Column grid">`;
    for(let i=0;i<=p.baysX;i++){const x=pad+(W-2*pad)*i/p.baysX;g+=`<line x1="${x}" y1="${pad}" x2="${x}" y2="${H-pad+20}" class="beamline"/>`;}
    for(let j=0;j<=p.baysY;j++){const y=pad+(H-2*pad+20)*j/p.baysY;g+=`<line x1="${pad}" y1="${y}" x2="${W-pad}" y2="${y}" class="beamline"/>`;}
    for(let i=0;i<=p.baysX;i++)for(let j=0;j<=p.baysY;j++){
      const x=pad+(W-2*pad)*i/p.baysX,y=pad+(H-2*pad+20)*j/p.baysY;
      g+=`<rect x="${x-5}" y="${y-5}" width="10" height="10" class="coldot"/>`;}
    g+=`<text x="${W/2}" y="${H+34}" text-anchor="middle" class="gridtxt">${inp.lengthFt} ft x ${inp.widthFt} ft · ${p.columns} columns · spacing ${p.spacingX.toFixed(1)} x ${p.spacingY.toFixed(1)} ft</text></svg>`;
    $('#sGrid').innerHTML=g;$('#sOut').textContent=summary;};
  $('#sShare').onclick=()=>{if(!summary)$('#sGo').click();shareText('Arc AI Structure Proposal',summary);};
  $('#sSave').onclick=()=>{if(!summary)$('#sGo').click();
    saved.unshift({id:Date.now(),title:'Arc AI Structure Proposal',date:new Date().toLocaleString(),text:summary,total:0});
    store.set('saved',saved);toast('Save ho gaya');};
}
/* ===== Checklists / Saved ===== */
function checklistView(){
  setView(`<h2 class="ptitle">Building Checklists</h2>`+CHECKLISTS.map((cl,ci)=>{
    const items=cl.slice(1),done=items.filter((_,i)=>ticks[ci+'_'+i]).length;
    return `<details class="panel adv"><summary>${esc(cl[0])} — ${done}/${items.length}</summary>
    ${items.map((it,i)=>`<label class="check"><input type="checkbox" data-tick="${ci}_${i}" ${ticks[ci+'_'+i]?'checked':''}>
      <span>${esc(it)}</span></label>`).join('')}</details>`;}).join(''),'checklist');
  $$('[data-tick]').forEach(cb=>cb.onchange=()=>{ticks[cb.dataset.tick]=cb.checked;store.set('ticks',ticks);checklistView();});
}
function exportRows(items){
  const rows=[['Title','Date','Estimate']];
  items.forEach(x=>rows.push([x.title,x.date,x.text]));return rows;}
function downloadBlob(name,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
async function shareFile(name,blob,title){
  try{const file=new File([blob],name,{type:blob.type});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  downloadBlob(name,blob);toast('File download ho gayi');}
function exportEstimate(items,kind){
  if(!items.length){toast('Pehle koi estimate save karein');return;}
  const rows=exportRows(items),base=items.length===1?items[0].title.replace(/[^a-z0-9]+/gi,'-'):'ARC-VISION-Estimates';
  if(kind==='excel'){
    const html='<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1">'+
      rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c).replace(/\n/g,'<br>')+'</td>').join('')+'</tr>').join('')+'</table></body></html>';
    shareFile(base+'.xls',new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel'}),base);return;}
  if(kind==='sheet'){
    const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    downloadBlob(base+'.csv',new Blob(['\ufeff'+csv],{type:'text/csv'}));
    window.open('https://docs.google.com/spreadsheets/u/0/','_blank');
    toast('CSV download ho gaya — Google Sheets mein File > Import se kholein');return;}
  const html='<!doctype html><html><head><meta charset="utf-8"><title>'+esc(base)+'</title>'+
    '<style>body{font-family:Arial,sans-serif;margin:32px;color:#0b2142}h1{font-size:20px}'+
    'pre{white-space:pre-wrap;font-family:inherit;border:1px solid #ccc;padding:12px;border-radius:8px}'+
    '@media print{button{display:none}}</style></head><body><h1>ARC VISION CONSTRUCTION — Estimate</h1>'+
    items.map(x=>'<h2>'+esc(x.title)+'</h2><p>'+esc(x.date)+'</p><pre>'+esc(x.text)+'</pre>').join('')+
    '<p>M Babar Malik · ARC Vision</p><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>';
  const w=window.open('','_blank');
  if(w){w.document.write(html);w.document.close();toast('Print window mein Save as PDF select karein');}
  else shareFile(base+'.html',new Blob([html],{type:'text/html'}),base);}
function savedView(){
  const total=saved.reduce((s,x)=>s+(x.total||0),0);
  setView(`<h2 class="ptitle">Saved Estimates</h2>
  <section class="panel"><div class="rrow"><span>Project total (jin estimates mein rate diya gaya)</span><b>PKR ${f0(total)}</b></div>
  ${saved.length?`<div class="btnrow">
    <button class="goldbtn" data-export-all="pdf">Sab — Share as PDF</button>
    <button class="ghostbtn" data-export-all="excel">Sab — Share as Excel</button>
    <button class="ghostbtn" data-export-all="sheet">Sab — Share as Google Sheet</button></div>`:''}
  </section>
  ${saved.length?saved.map(x=>`<section class="panel"><div class="rrow"><b>${esc(x.title)}</b><small>${esc(x.date)}</small></div>
    <div class="pre small">${esc(x.text)}</div>
    <div class="btnrow"><button class="ghostbtn" data-share-saved="${x.id}">Share</button>
    <button class="ghostbtn" data-export-one="pdf:${x.id}">Share as PDF</button>
    <button class="ghostbtn" data-export-one="excel:${x.id}">Share as Excel</button>
    <button class="ghostbtn" data-export-one="sheet:${x.id}">Share as Google Sheet</button>
    <button class="ghostbtn danger" data-del-saved="${x.id}">Delete</button></div></section>`).join('')
    :'<p class="muted">Abhi koi estimate save nahi. Kisi calculator mein "Save estimate" dabayein.</p>'}`,'saved');
  $$('[data-del-saved]').forEach(b=>b.onclick=()=>{saved=saved.filter(x=>x.id!=b.dataset.delSaved);
    store.set('saved',saved);savedView();});
  $$('[data-share-saved]').forEach(b=>b.onclick=()=>{const x=saved.find(y=>y.id==b.dataset.shareSaved);
    if(x)shareText(x.title,x.text);});
  $$('[data-export-all]').forEach(b=>b.onclick=()=>exportEstimate(saved,b.dataset.exportAll));
  $$('[data-export-one]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.exportOne.split(':');
    const x=saved.find(y=>y.id==id);if(x)exportEstimate([x],kind);});
}

/* ===== Site Tools ===== */
let sensorCleanup=[];
function stopSensors(){sensorCleanup.forEach(fn=>{try{fn();}catch(e){}});sensorCleanup=[];}
const TOOLS=[['level','level','Bubble Level','Phone tilt se level check'],
['compass','compass','Compass','Direction (heading)'],
['qibla','compass','Qibla Direction','Kaaba ki direction'],
['angle','slope','Angle Finder','Tilt angle degrees mein'],
['metal','bolt','Metal Detector','Magnetometer (agar available ho)'],
['qr','qr','QR / Barcode Scanner','Camera scan ya manual entry'],
['db','sound','Decibel Meter','Awaz ki shiddat (estimate)'],
['unit','ruler','Unit Converter','ft/m/inch/mm, area, volume, weight'],
['sci','calc','Scientific Calculator','sin, cos, tan, log, sqrt waghera']];
function toolsView(){
  setView(`<h2 class="ptitle">Site Tools</h2><div class="list">${TOOLS.map(t=>
  `<button class="rowbtn" data-tool="${t[0]}"><span class="ricon">${toolIcon(t[1])}</span>
   <span><b>${t[2]}</b><br><small>${t[3]}</small></span></button>`).join('')}</div>`,'tools');
  $$('[data-tool]').forEach(b=>b.onclick=()=>toolView(b.dataset.tool));
}
function toolShell(title,body){setView(`${backHead(title)}<section class="panel">${body}</section>`,'tools');
  wireBack(toolsView);}
async function requestMotion(){
  if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
    const r=await DeviceOrientationEvent.requestPermission();
    if(r!=='granted')throw new Error('Permission nahi mili');
  }
}
function orientationTool(title,render){
  toolShell(title,`<p class="muted">iPhone par sensor ke liye permission chahiye hoti hai.</p>
  <button class="goldbtn" id="sensBtn">Sensor start karein</button>
  <div class="bigread" id="sensOut">—</div><div id="sensExtra"></div>`);
  $('#sensBtn').onclick=async()=>{try{await requestMotion();}catch(e){toast(e.message);return;}
    const h=e=>{const o=$('#sensOut');if(!o){window.removeEventListener('deviceorientation',h);return;}
      render(e,o,$('#sensExtra'));};
    window.addEventListener('deviceorientation',h);
    sensorCleanup.push(()=>window.removeEventListener('deviceorientation',h));
    toast('Sensor chal raha hai');};
}
function qiblaBearing(lat,lon){
  const kaabaLat=21.4225*Math.PI/180,kaabaLon=39.8262*Math.PI/180;
  const phi=lat*Math.PI/180,dL=kaabaLon-lon*Math.PI/180;
  const y=Math.sin(dL),x=Math.cos(phi)*Math.tan(kaabaLat)-Math.sin(phi)*Math.cos(dL);
  return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
function toolView(id){
  if(id==='level')return orientationTool('Bubble Level',(e,o,x)=>{
    const b=e.beta||0,g=e.gamma||0;
    o.textContent=(Math.abs(b)<1&&Math.abs(g)<1)?'LEVEL ✓':`Tilt ${n(Math.hypot(b,g))}°`;
    x.innerHTML=`<div class="bubblewrap"><div class="bubble" style="transform:translate(${Math.max(-60,Math.min(60,g*2))}px,${Math.max(-60,Math.min(60,b*2))}px)"></div></div>
    <p class="muted">Front-back ${n(b)}° · Left-right ${n(g)}° — phone satah par rakhein.</p>`;});
  if(id==='compass')return orientationTool('Compass',(e,o)=>{
    let h=e.webkitCompassHeading;if(h===undefined&&e.alpha!==null)h=(360-e.alpha)%360;
    o.textContent=h===undefined?'Heading nahi mila':n(h)+'° '+['N','NE','E','SE','S','SW','W','NW'][Math.round(h/45)%8];});
  if(id==='angle')return orientationTool('Angle Finder',(e,o,x)=>{
    o.textContent=n(Math.abs(e.beta||0))+'°';
    x.innerHTML=`<p class="muted">Phone ko satah/kinare ke sath rakhein. Slope: ${n(Math.tan(Math.abs(e.beta||0)*Math.PI/180)*100)}%</p>`;});
  if(id==='qibla'){
    toolShell('Qibla Direction',`
    <div class="fgrid">
    <label class="field"><span>Latitude</span><span class="fin"><input type="number" step="any" id="qLat" value="31.5204"></span></label>
    <label class="field"><span>Longitude</span><span class="fin"><input type="number" step="any" id="qLon" value="74.3587"></span></label></div>
    <p class="muted">Default Lahore hai. Apni location ke liye button dabayein ya coordinates likhein.</p>
    <div class="btnrow"><button class="goldbtn" id="qLoc">Meri location</button>
    <button class="ghostbtn" id="qCalc">Qibla nikaalein</button>
    <button class="ghostbtn" id="qCompass">Compass start</button></div>
    <div class="bigread" id="qOut">—</div><p class="muted" id="qHead"></p>`);
    const calc=()=>{const b=qiblaBearing(+$('#qLat').value||0,+$('#qLon').value||0);
      $('#qOut').textContent='Qibla: '+n(b)+'° (North se clockwise)';return b;};
    $('#qCalc').onclick=calc;calc();
    $('#qLoc').onclick=()=>{if(!navigator.geolocation){toast('Geolocation available nahi');return;}
      navigator.geolocation.getCurrentPosition(p=>{$('#qLat').value=p.coords.latitude.toFixed(5);
        $('#qLon').value=p.coords.longitude.toFixed(5);calc();},
        ()=>toast('Location nahi mili — coordinates haath se likhein'));};
    $('#qCompass').onclick=async()=>{try{await requestMotion();}catch(e){toast(e.message);return;}
      const target=calc();const h=e=>{let hd=e.webkitCompassHeading;
        if(hd===undefined&&e.alpha!==null)hd=(360-e.alpha)%360;const el=$('#qHead');
        if(!el){window.removeEventListener('deviceorientation',h);return;}
        if(hd!==undefined){let diff=((target-hd+540)%360)-180;
          el.textContent=`Phone ka rukh ${n(hd)}° — Qibla ke liye ${diff>0?'daayein':'baayein'} ${n(Math.abs(diff))}° ghumein${Math.abs(diff)<3?' ✓':''}`;}};
      window.addEventListener('deviceorientation',h);
      sensorCleanup.push(()=>window.removeEventListener('deviceorientation',h));};
    return;
  }
  if(id==='metal'){
    toolShell('Metal Detector',`<p class="note">iPhone Safari mein magnetometer ka direct access aam tor par available nahi hota, is liye ye tool sirf tab kaam karega jab browser sensor de. Asal metal detection ke liye dedicated detector chahiye.</p>
    <button class="goldbtn" id="mBtn">Sensor try karein</button><div class="bigread" id="mOut">—</div>`);
    $('#mBtn').onclick=async()=>{
      if(!('Magnetometer' in window)){$('#mOut').textContent='Magnetometer available nahi (iOS limitation)';return;}
      try{const m=new Magnetometer({frequency:10});
        m.onreading=()=>{$('#mOut').textContent=n(Math.hypot(m.x,m.y,m.z))+' µT';};
        m.onerror=()=>$('#mOut').textContent='Sensor error';m.start();
        sensorCleanup.push(()=>{try{m.stop();}catch(e){}});}
      catch(e){$('#mOut').textContent='Sensor start nahi hua: '+e.message;}};
    return;
  }
  if(id==='qr'){
    toolShell('QR / Barcode Scanner',`
    <video id="qrVideo" class="qrvid" playsinline muted></video>
    <div class="btnrow"><button class="goldbtn" id="qrStart">Camera start</button>
    <button class="ghostbtn" id="qrStop">Band karein</button></div>
    <p class="note" id="qrNote">Camera permission dein aur code saamne rakhein. Agar Safari BarcodeDetector support na kare to manual entry use karein.</p>
    <div class="btnrow"><input id="qrManual" class="search grow" placeholder="Code haath se likhein">
    <button class="ghostbtn" id="qrManualBtn">OK</button></div>
    <div id="qrOut" class="pre"></div>`);
    let stream=null,timer=null;
    const show=code=>{$('#qrOut').textContent='Code: '+code+'\nTime: '+new Date().toLocaleString();
      const row=document.createElement('div');row.className='btnrow';
      row.innerHTML='<button class="ghostbtn">Copy</button><button class="ghostbtn">Share</button><button class="ghostbtn">Save</button>'
        +(/^https?:\/\//.test(code)?'<button class="goldbtn">Link kholein</button>':'');
      $('#qrOut').appendChild(row);
      row.children[0].onclick=()=>shareText('Code',code);
      row.children[1].onclick=()=>shareText('Code',code);
      row.children[2].onclick=()=>{saved.unshift({id:Date.now(),title:'Scanned code',date:new Date().toLocaleString(),text:code,total:0});
        store.set('saved',saved);toast('Save ho gaya');};
      if(row.children[3])row.children[3].onclick=()=>window.open(code,'_blank');};
    const stop=()=>{if(timer)clearInterval(timer);timer=null;
      if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}};
    sensorCleanup.push(stop);
    $('#qrStop').onclick=stop;
    $('#qrManualBtn').onclick=()=>{const v=$('#qrManual').value.trim();if(v)show(v);};
    $('#qrStart').onclick=async()=>{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
        $('#qrNote').textContent='Camera is browser mein available nahi — manual entry use karein.';return;}
      try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
        const vid=$('#qrVideo');vid.srcObject=stream;await vid.play();
        if(!('BarcodeDetector' in window)){
          $('#qrNote').textContent='Camera chal raha hai lekin Safari is device par BarcodeDetector support nahi karta, is liye auto-scan nahi hoga. Code dekh kar manual entry mein likhein, ya iPhone Camera app se QR scan karein.';
          return;}
        const det=new BarcodeDetector();
        timer=setInterval(async()=>{try{const codes=await det.detect(vid);
          if(codes.length){show(codes[0].rawValue);stop();}}catch(e){}},400);
      }catch(e){$('#qrNote').textContent='Camera permission nahi mili — manual entry use karein.';}};
    return;
  }
  if(id==='db'){
    toolShell('Decibel Meter',`<p class="note">Ye phone mic par mabni <b>uncalibrated estimate</b> hai, certified sound level meter nahi. Safety faislon ke liye calibrated meter chahiye.</p>
    <button class="goldbtn" id="dbBtn">Mic start karein</button>
    <div class="bigread" id="dbOut">— dB</div><div class="meter"><div id="dbBar"></div></div>
    <div class="rrow"><span>Min / Max / Average</span><b id="dbStats">—</b></div>
    <p class="muted">Reference: khamosh kamra ~30 dB · guftagu ~50-60 · traffic ~70 · generator/drill qareeb ~100 dB.</p>`);
    let stream=null,ctx=null,raf=null;
    const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=null;
      if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
      if(ctx)ctx.close().catch(()=>{});ctx=null;};
    sensorCleanup.push(stop);
    $('#dbBtn').onclick=async()=>{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Mic available nahi');return;}
      try{stream=await navigator.mediaDevices.getUserMedia({audio:true});
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=2048;
        src.connect(an);const buf=new Float32Array(an.fftSize);
        let mn=1e9,mx=0,sum=0,cnt=0;
        const loop=()=>{if(!$('#dbOut')){stop();return;}
          an.getFloatTimeDomainData(buf);let s=0;for(const v of buf)s+=v*v;
          const rms=Math.sqrt(s/buf.length),db=Math.max(20,Math.min(120,20*Math.log10(rms+1e-9)+100));
          mn=Math.min(mn,db);mx=Math.max(mx,db);sum+=db;cnt++;
          $('#dbOut').textContent=n(db)+' dB';
          const bar=$('#dbBar');bar.style.width=Math.min(100,db)+'%';
          bar.style.background=db>85?'#e5484d':'var(--gold)';
          $('#dbStats').textContent=`${n(mn)} / ${n(mx)} / ${n(sum/cnt)} dB`;
          raf=requestAnimationFrame(loop);};
        loop();
      }catch(e){toast('Mic permission nahi mili');}};
    return;
  }
  if(id==='unit'){
    const groups={Length:{ft:.3048,in:.0254,m:1,mm:.001,cm:.01,yd:.9144,km:1000},
      Area:{'ft²':.092903,'m²':1,'yd²':.836127,Marla:25.2929,Kanal:505.857,Acre:4046.86},
      Volume:{'ft³':.0283168,'m³':1,Litre:.001,'US gallon':.00378541},
      Weight:{kg:1,g:.001,ton:1000,lb:.453592}};
    toolShell('Unit Converter',`<div class="fgrid">
    <label class="field"><span>Value</span><span class="fin"><input type="number" step="any" id="uVal" value="1"></span></label>
    <label class="field"><span>Type</span><span class="fin"><select id="uType">${Object.keys(groups).map(g=>`<option>${g}</option>`).join('')}</select></span></label>
    <label class="field"><span>From</span><span class="fin"><select id="uFrom"></select></span></label>
    <label class="field"><span>To</span><span class="fin"><select id="uTo"></select></span></label></div>
    <div class="bigread" id="uOut">—</div>`);
    const fill=()=>{const g=groups[$('#uType').value];
      $('#uFrom').innerHTML=Object.keys(g).map(u=>`<option>${u}</option>`).join('');
      $('#uTo').innerHTML=Object.keys(g).map(u=>`<option>${u}</option>`).join('');
      if($('#uTo').options.length>1)$('#uTo').selectedIndex=1;calc();};
    const calc=()=>{const g=groups[$('#uType').value];
      const v=(+$('#uVal').value||0)*g[$('#uFrom').value]/g[$('#uTo').value];
      $('#uOut').textContent=n(v)+' '+$('#uTo').value;};
    $('#uType').onchange=fill;['uVal','uFrom','uTo'].forEach(i=>$('#'+i).addEventListener('input',calc));fill();
    return;
  }
  if(id==='sci'){
    toolShell('Scientific Calculator',`
    <input id="sciIn" class="search" placeholder="Masalan: sin(30) + sqrt(144) * 2">
    <div class="chips">${['sin(','cos(','tan(','sqrt(','log(','ln(','pi','^','(',')'].map(k=>
      `<button class="chip" data-sci="${k}">${k}</button>`).join('')}</div>
    <button class="goldbtn" id="sciGo">= Calculate</button><div class="bigread" id="sciOut">—</div>
    <p class="muted">Angles degrees mein hain. Operators: + - * / ^ % aur brackets.</p>`);
    $$('[data-sci]').forEach(b=>b.onclick=()=>{$('#sciIn').value+=b.dataset.sci;$('#sciIn').focus();});
    $('#sciGo').onclick=()=>{try{
      let ex=$('#sciIn').value.toLowerCase().replace(/\^/g,'**').replace(/\bpi\b/g,'Math.PI')
        .replace(/\bsin\(/g,'Math.sin(Math.PI/180*(').replace(/\bcos\(/g,'Math.cos(Math.PI/180*(')
        .replace(/\btan\(/g,'Math.tan(Math.PI/180*(')
        .replace(/\bsqrt\(/g,'Math.sqrt(').replace(/\blog\(/g,'Math.log10(').replace(/\bln\(/g,'Math.log(')
        .replace(/\babs\(/g,'Math.abs(');
      if(!/^[0-9+\-*/().%MathPIsincostanqrtlogab e]*$/.test(ex))throw new Error('bad');
      const v=Function('"use strict";return('+ex+')')();
      $('#sciOut').textContent=isFinite(v)?n(v):'Error';
    }catch(e){$('#sciOut').textContent='Expression check karein';}};
    return;
  }
}
/* ===== Init ===== */
const STYLES=[['classic','🎨 Classic'],['3d','🎨 3D'],['apple','🎨 Apple'],['future','🎨 Future']];
function metaColor(){const d=document.documentElement.dataset;
  if(d.style==='future')return '#020617';
  if(d.style==='apple')return d.theme==='light'?'#f2f2f7':'#000000';
  return d.theme==='light'?'#eef1f6':'#0a1628';}
function applyTheme(t){document.documentElement.dataset.theme=t;store.set('theme',t);
  const m=document.querySelector('meta[name="theme-color"]');
  if(m)m.content=metaColor();
  const b=$('#themeBtn');if(b)b.textContent=t==='light'?'🌙 Dark':'☀️ Light';}
function applyStyle(s){if(!STYLES.some(x=>x[0]===s))s='3d';
  document.documentElement.dataset.style=s;store.set('style',s);
  const m=document.querySelector('meta[name="theme-color"]');
  if(m)m.content=metaColor();
  const b=$('#styleBtn');if(b)b.textContent=STYLES.find(x=>x[0]===s)[1];}
function init(){
  applyStyle(store.get('style','3d'));
  applyTheme(store.get('theme','dark'));
  $('#themeBtn').onclick=()=>applyTheme(document.documentElement.dataset.theme==='light'?'dark':'light');
  const sb=$('#styleBtn');
  if(sb)sb.onclick=()=>{const cur=document.documentElement.dataset.style||'3d';
    const i=STYLES.findIndex(x=>x[0]===cur);
    const next=STYLES[(i+1)%STYLES.length][0];applyStyle(next);
    toast('Theme: '+STYLES.find(x=>x[0]===next)[1].replace('🎨 ',''));};
  $$('.navbtn').forEach(b=>b.onclick=()=>{
    ({home:homeView,checklist:checklistView,ai:aiView,tools:toolsView,saved:savedView}[b.dataset.tab]||homeView)();});
  const lb=$('#langBtn');
  if(lb)lb.onclick=()=>{const order=['en','ur','roman','hi'];
    applyLang(order[(order.indexOf(LANG)+1)%4]);};
  applyLang(store.get('lang','en'));
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))
    navigator.serviceWorker.register('sw.js').catch(()=>{});
}
if(typeof document!=='undefined'&&document.getElementById('view'))init();
if(typeof module!=='undefined'&&module.exports)
  module.exports={CALCS,calcById,parseVoice,voiceCalculate,aiAnswer,AI_KB,SUGGESTED_QS,VOICE_LANGS,pickVoice,ratioPrefixOf,ratioGroupLabel,aiCostEstimate,aiDesignIdeas,structurePropose,qiblaBearing,CHECKLISTS,mergeResultRows,unitFactor,unitOptions,tieCalc,setOpen:v=>OPEN_OVERRIDE=v,setTank:v=>TANK_OPTS=v,setCirc:v=>CIRC_OPTS=v};
