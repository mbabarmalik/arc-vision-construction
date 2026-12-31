'use strict';
/* ARC VISION CONSTRUCTION v3.3 preview — iOS PWA (web).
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
"brick-quality","cement-quality","sand-quality"];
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
            let openArea=v[10]*v[11]*v[12]+v[13]*v[14]*v[15];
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
            let ties=Math.ceil(v[0]*12/Math.max(v[6],1))+1;
            let tieLenFt=2*((v[1]/12)+(v[2]/12))+0.5;
            let tieKg=barKgM(v[5])*(tieLenFt*0.3048)*ties*v[3];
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
            let stir=Math.ceil(v[0]*12/Math.max(v[6],1))+1;
            let stirLenFt=2*((v[1]/12)+(v[2]/12))+0.5;
            let stirKg=barKgM(v[5])*(stirLenFt*0.3048)*stir*v[3];
            let steel=mainKg+stirKg;
            return res("#HEAD","Concrete required",f2(volW)+" ft³ concrete",
                "#SEC","Material Estimate",
                "Estimated 40 ft main bars",f0(Math.ceil(v[11]*v[0]*v[3]/40))+" bars",
                "#SEC","Concrete Estimate",
                "Concrete volume incl. wastage",f2(volW)+" ft³",
                "Cement volume",f2(c[0])+" ft³","Cement bags (50 kg)",f0(c[1])+" bags",
                "Sand",f2(c[2])+" ft³","Crush / aggregate",f2(c[3])+" ft³",
                "#SEC","Steel Estimate","Estimated reinforcement",f1(steel)+" kg",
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
            let area=(v[0]>0&&v[1]>0)?v[0]*v[1]:v[4];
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
            let openArea=v[10]*v[11]*v[12]+v[13]*v[14]*v[15];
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
        }).add("Wall length",20,"ft").add("Wall height",10,"ft").add("Wall thickness",8,"in")
          .dim("Block length",12,"in").dim("Block height",8,"in")
          .dim("Block width (depth)",8,"in")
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
            let openArea=v[28]*v[29]*v[30]+v[31]*v[32]*v[33];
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
            let capFt3=v[0]*v[1]*v[2];
            let litres=capFt3*28.3168;
            let wallH=v[2]+v[20]/12;
            let outerL=v[0]+2*(v[3]/12), outerW=v[1]+2*(v[3]/12);
            let wallConc=(outerL*outerW-v[0]*v[1])*wallH;
            let baseConc=outerL*outerW*(v[4]/12);
            let roofConc=v[21]>=1?outerL*outerW*(v[5]/12):0;
            let total=wallConc+baseConc+roofConc;
            let totalW=total*(1+v[11]/100);
            let c=concSplit(totalW,v[7],v[8],v[9],v[10]);
            let steel=(totalW/35.3147)*v[12]*(1+v[13]/100);
            let innerSurf=2*(v[0]+v[1])*wallH+v[0]*v[1];
            let wpArea=2*(v[0]+v[1])*wallH+v[0]*v[1];
            let wpLitres=wpArea/Math.max(v[14],1)*v[24];
            let formArea=(2*(outerL+outerW)*wallH+2*(v[0]+v[1])*wallH
                +outerL*outerW)*(1+v[15]/100);
            let excav=v[22]>=1?(outerL+2*v[23])*(outerW+2*v[23])
                *(v[2]+v[20]/12+v[4]/12+v[6]):0;
            return res("#HEAD","Water storage capacity",f0(litres)+" litres",
                "#SEC","Material Estimate",
                "Internal tank capacity",f2(capFt3)+" ft³ · "+f0(litres)+" litres · "
                    +f0(litres/3.785)+" US gallons",
                "Internal water surface area",f2(v[0]*v[1])+" ft²",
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
            let area=v[0]*v[1];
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
            let area=v[0]*v[1], vol=area*(v[2]/12), volW=vol*(1+v[6]/100);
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
            if(!tri.length===0){ let s=0; for(let t of tri)s+=t; area=s/tri.length; method=1; }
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

        return L;
}
const ALL_CALCS=buildCalculators();
const CALCS=ORDER.map(id=>ALL_CALCS.find(c=>c.id===id)).filter(Boolean)
  .concat(ALL_CALCS.filter(c=>!ORDER.includes(c.id)));
const calcById=id=>CALCS.find(c=>c.id===id);
function runCalc(c,vals){return c.formula(vals);}

/* ===== AI Voice Calculator (ported parser, Roman Urdu/English/Urdu script) ===== */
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
  if(!p.bricks&&!p.steel&&!p.concrete&&!p.plaster&&!p.cement&&p.b>0){p.wall=p.bricks=p.cement=p.sand=true;}
  let u='';if(p.wall)u+='Wall ';if(p.slab)u+='RCC slab/roof ';
  if(p.a>0)u+=n(p.a)+' x '+n(p.b)+' ft ';
  if(p.thicknessIn>0)u+=n(p.thicknessIn)+' inch thick ';
  u+='→ ';['bricks','cement','sand','plaster','concrete','steel'].forEach(k=>{if(p[k])u+=k+' ';});
  p.understood=u.trim();return p;
}
function voiceCalculate(p,as){
  as=Object.assign({wallThicknessIn:9,mortarCement:1,mortarRatio:4,plasterThicknessIn:.5,plasterSides:1,plasterRatio:4,wastagePct:5,steelDiaMm:0,steelSpacingIn:0},as||{});
  if(p.a<=0||p.b<=0)return'Dimensions samajh nahi aaye. Masalan bolen: "10 by 12 ki deewar ki eentein" ya "20 by 15 RCC chhat 5 inch moti ka sariya".';
  let r='';const waste=1+as.wastagePct/100;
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
/* AI Assistant offline knowledge base (v3.3): simple language for non-technical users.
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
 a:'Ghar banane ka rough kharcha (Pakistan):\n• Grey structure + aam finishing mila kar taqreeban PKR 4,500-7,500 per sqft par jata hai\n• Sirf grey structure is se kam, premium finishing is se zyada ho sakti hai\n• Shehar, material ke rate aur design se farq parta hai, rates waqt ke sath badalte hain\nAI Cost Estimator se apne plot ka rough estimate lein, phir har material ke liye alag calculators se tafseeli estimate banayein. 10% contingency lazmi rakhein.',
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
 a:'Kitchen banate waqt:\n• Sink, choolha aur fridge qareeb rakhein (work triangle) taake kaam asaan ho\n• Chimney/exhaust aur khirki lazmi hai, warna dhuwan aur garmi bharti hai\n• Counter ki oonchai taqreeban 34-36 inch aaram deh hoti hai\n• Farsh par anti-slip tile lagayein\nAI Design Ideas mein kitchen ke mazeed ideas milenge.'},
{k:['bathroom','washroom','باتھ روم'],
 a:'Bathroom banate waqt:\n• Farsh ki waterproofing kar ke pani bhar kar test lazmi karein\n• Farsh mein drain ki taraf dhalan rakhein\n• Deewar par kam az kam 7 ft tak tile lagayein\n• Ventilation ke liye khirki ya exhaust fan lazmi hai\n• Concealed plumbing ki jagah pehle plan karein, baad ki tor phor mehngi hai'},
{k:['deemak','termite','دیمک','दीमक'],
 a:'Deemak (termite) se bachao:\n• Bunyad ke waqt anti-termite chemical treatment karwana sab se mufeed hai\n• Lakri ke darwaze/chaukhat par deemak-rok polish/chemical lagayein\n• Deewar se lagi lakri aur kagaz/gatta site par na chhodein\n• "Anti Termite" calculator se chemical ki miqdar nikaalein'},
{k:['mitti test','soil test','mitti kaisi','zameen naram','مٹی'],
 a:'Mitti (soil) ki jaanch:\n• Naram, bhurbhuri ya pani wali mitti par bunyad gehri/chori karni parti hai\n• 2 se zyada manzil, basement ya naram mitti ho to soil test lazmi karwayein\n• Aas paas ke gharon mein dararain ya jhukao dekhein, ye mitti ki nishani hoti hai\n• AI Structure Design mein mitti ki qism select kar ke ibtedai tajweez le sakte hain, lekin final design engineer se karwayein'},
{k:['zalzal','zalzala','earthquake','seismic','زلزلہ'],
 a:'Zalzale se hifazat ke liye:\n• Column/beam ka frame mazboot aur bandha hua (ties/rings sahi fasle par) hona chahiye\n• Deewarein frame ke sath juri hon, bhari chhat aur ghair zaroori bojh kam rakhein\n• Apne shehar ka seismic zone maloom karein (AI Structure Design mein zone select hota hai)\n• Zalzala-prone ilaqe mein engineer ki design lazmi hai, thumb rule par bharosa na karein'},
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
 a:'Design ke liye AI section mein "AI Design Ideas" try karein — kitchen, bathroom, bedroom aur lounge ke ideas milenge. Bunyadi usool: har kamre mein roshni aur hawa, storage ki jagah, aur bijli ke points pehle plan karein. Proper naksha hamesha qualified architect se banwayein.'},
{k:['estimate kaise','quantity nikaal','quantity kaise','hisab kaise','calculator kaise'],
 a:'Quantity/estimate nikaalne ka asaan tareeqa:\n• Home screen par mutaliqa calculator kholein (masalan Brick Wall, Slab, Plaster)\n• Lambai, chorai, motai likhein — estimate likhtay hi update hota hai\n• Advanced options mein ratio, wastage aur rates likh kar qeemat bhi nikaalein\n• "Save estimate" se mehfooz karein aur share bhi kar sakte hain\nBol kar hisab ke liye AI Voice Calculator bhi hai.'},
{k:['mazdoor','labour rate','mistri rate','theka labour','مزدور'],
 a:'Mazdoori/theke ki aqsaam:\n• Sirf labour rate: material aap ka, kaam contractor ka — quality par control zyada rehta hai\n• With material rate: sab kuch contractor ka — asaan lekin quality check lazmi hai\n• Rozana (daily wage) mazdoor chhote kaam ke liye theek hai\nRate shehar aur kaam ke hisab se mukhtalif hota hai, likha agreement aur stage-wise payment lazmi rakhein.'},
{k:['shukriya','thanks','thank you','شکریہ'],
 a:'Bohat shukriya! Koi aur sawal ho to poochein — masalan eent, cement, sariya, curing, kharcha ya ghar banane ke steps. Quantity ke liye home screen ke calculators bhi hazir hain.'}
];
function aiAnswer(qRaw){
  const q=' '+String(qRaw).toLowerCase().replace(/[؟?.,!;:()"]/g,' ')+' ';
  if(/^\s*(salam|assalam|hello|hi|hey|aoa)\b/.test(q)&&q.trim().length<30)
    return'Wa alaikum assalam! Main ARC VISION ka AI assistant hun. Aap mujh se ghar banane ke steps, marla/kanal, naksha approval, contractor, cement, sariya, eent, curing, shuttering, RCC/PCC, seepage, bijli, plumbing, solar ya kharche ke baray mein pooch sakte hain. Neeche diye gaye sawalon par tap kar ke bhi try karein.';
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
  return'Maazrat, is sawal ka exact jawab mere offline knowledge mein nahi mila. Aap in topics par pooch sakte hain:\n• Ghar banane ke steps, plot, marla/kanal, naksha approval\n• Contractor select karna, material khareedna/check karna\n• Cement, sariya, eent, rait, bajri ki quality\n• Curing, shuttering, RCC/PCC, DPC, waterproofing/seepage\n• Plaster, paint, tile/marble, bijli, plumbing, sewerage, solar\n• Kharcha per sqft, budget/loan, safety, mausam\nMasalan poochein: "Curing kitne din karni chahiye?" ya "5 marla mein kitne sqft hote hain?"\nQuantity ke liye home screen ke 61 calculators use karein, ya AI Voice Calculator mein bol kar hisab nikaalein.';
}
function aiCostEstimate(plotSqft,floors,quality,ratePerSqft){
  const covered=plotSqft*floors*.85,names=['Economy','Standard','Premium'],total=covered*ratePerSqft;
  return `Covered area (approx): ${n(covered)} sqft\nQuality: ${names[quality]}\nRate: PKR ${n(ratePerSqft)} /sqft\nEstimated total: PKR ${n(total)}\nRange: PKR ${n(total*.9)} - ${n(total*1.15)}\n\nBreakdown (approx):\n• Grey structure (55%): PKR ${n(total*.55)}\n• Finishing (25%): PKR ${n(total*.25)}\n• Electrical + plumbing (12%): PKR ${n(total*.12)}\n• Labour share shamil hai; material taqreeban 60%, labour 40%\n• Contingency (8%): PKR ${n(total*.08)}\n\nNote: Ye sirf rough planning estimate hai. Shehar, material rates aur design ke hisab se farq ho sakta hai.`;
}
function aiDesignIdeas(room,style){
  const bases={'Kitchen':'• Work triangle: sink, stove aur fridge qareeb rakhein\n• Chimney/exhaust lazmi, window roshni ke liye\n• Counter height 34-36 inch\n• Floor par anti-slip tiles',
  'Bathroom':'• Drain ki taraf slope aur waterproofing test\n• Ventilation window ya exhaust fan\n• Wall tiles kam az kam 7 ft tak\n• Concealed plumbing ke liye pehle plan karein',
  'Bedroom':'• Bed ki deewar par accent colour/texture\n• Wardrobe ke liye 2 ft depth jagah\n• Cross ventilation ke liye do taraf khirkiyan\n• Warm light (3000K) sukoon ke liye',
  'Living / TV Lounge':'• TV wall par paneling ya stone texture\n• False ceiling mein cove light\n• Bara window natural light ke liye\n• Furniture layout pehle sketch karein'};
  const tips={'Modern':'Style (Modern): saaf lines, grey + gold accents, minimal furniture, bari khirkiyan.',
  'Classic':'Style (Classic): moulding, warm wood tones, symmetry aur traditional lights.',
  'Minimal':'Style (Minimal): halke rang, kam furniture, chhupi hui storage, zyada khuli jagah.'};
  return room+' design ideas:\n'+(bases[room]||'• Natural light aur ventilation sab se pehle\n• Har room mein storage ki jagah rakhein\n• Electrical points pehle plan karein')
    +'\n\n'+(tips[style]||'Style: apni pasand ke rang aur material muntakhib karein.')
    +'\n\nNote: Ye general ideas hain — final design architect se karwayein.';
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
/* ===== AI Structure Design (preliminary, ported) ===== */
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
const I18N_D=[["Home", "ہوم", "Home", "होम"], ["Checklist", "چیک لسٹ", "Checklist", "चेकलिस्ट"], ["Checklists", "چیک لسٹس", "Checklists", "चेकलिस्ट"], ["Site Tools", "سائٹ ٹولز", "Site Tools", "साइट टूल्स"], ["Saved", "محفوظ", "Saved", "सेव्ड"], ["Settings", "سیٹنگز", "Settings", "सेटिंग्स"], ["Theme", "تھیم", "Theme", "थीम"], ["Language", "زبان", "Zuban", "भाषा"], ["Dark", "ڈارک", "Dark", "डार्क"], ["Light", "لائٹ", "Light", "लाइट"], ["Back", "واپس", "Wapas", "वापस"], ["Search", "تلاش", "Talash", "खोज"], ["All Calculators", "تمام کیلکولیٹرز", "Tamam Calculators", "सभी कैलकुलेटर"], ["Favourites", "پسندیدہ", "Pasandeeda", "पसंदीदा"], ["More", "مزید", "Mazeed", "और"], ["All", "تمام", "Tamam", "सभी"], ["AI Section", "اے آئی سیکشن", "AI Section", "AI सेक्शन"], ["AI Voice Calculator", "اے آئی وائس کیلکولیٹر", "AI Voice Calculator", "AI वॉइस कैलकुलेटर"], ["AI Structure Design", "اے آئی اسٹرکچر ڈیزائن", "AI Structure Design", "AI स्ट्रक्चर डिज़ाइन"], ["AI Assistant", "اے آئی اسسٹنٹ", "AI Assistant", "AI असिस्टेंट"], ["AI Cost Estimator", "اے آئی لاگت تخمینہ", "AI Cost Estimator", "AI लागत अनुमान"], ["AI Design Ideas", "اے آئی ڈیزائن آئیڈیاز", "AI Design Ideas", "AI डिज़ाइन आइडिया"], ["AI Features", "اے آئی فیچرز", "AI Features", "AI फीचर्स"], ["Basic inputs", "بنیادی ان پٹ", "Basic inputs", "बेसिक इनपुट"], ["Advanced options", "ایڈوانسڈ آپشنز", "Advanced options", "एडवांस्ड विकल्प"], ["LIVE ESTIMATE", "لائیو تخمینہ", "LIVE ESTIMATE", "लाइव अनुमान"], ["Save estimate", "تخمینہ محفوظ کریں", "Estimate save karein", "अनुमान सेव करें"], ["Saved Estimates", "محفوظ تخمینے", "Saved Estimates", "सेव्ड अनुमान"], ["Share", "شیئر", "Share", "शेयर"], ["Share estimate", "تخمینہ شیئر کریں", "Estimate share karein", "अनुमान शेयर करें"], ["Delete", "حذف کریں", "Delete karein", "डिलीट"], ["Copy", "کاپی کریں", "Copy karein", "कॉपी करें"], ["Calculate", "حساب کریں", "Calculate karein", "गणना करें"], ["History", "ہسٹری", "History", "हिस्ट्री"], ["Recent calculations", "حالیہ حسابات", "Recent calculations", "हाल की गणनाएं"], ["Building Checklists", "بلڈنگ چیک لسٹس", "Building Checklists", "बिल्डिंग चेकलिस्ट"], ["Design Gallery", "ڈیزائن گیلری", "Design Gallery", "डिज़ाइन गैलरी"], ["Price not entered", "قیمت درج نہیں", "Price not entered", "कीमत दर्ज नहीं"], ["Rate not entered", "ریٹ درج نہیں", "Rate not entered", "रेट दर्ज नहीं"], ["Enter rates above", "اوپر ریٹ درج کریں", "Upar rates likhein", "ऊपर रेट दर्ज करें"], ["Estimated total cost", "تخمینی کل لاگت", "Estimated total cost", "अनुमानित कुल लागत"], ["Material Estimate", "میٹریل تخمینہ", "Material Estimate", "सामग्री अनुमान"], ["Cost Estimate", "لاگت تخمینہ", "Cost Estimate", "लागत अनुमान"], ["Concrete Estimate", "کنکریٹ تخمینہ", "Concrete Estimate", "कंक्रीट अनुमान"], ["Steel Estimate", "اسٹیل تخمینہ", "Steel Estimate", "स्टील अनुमान"], ["Survey Results", "سروے نتائج", "Survey Results", "सर्वे परिणाम"], ["Tap a unit to change it", "یونٹ بدلنے کے لیے اس پر ٹیپ کریں", "Unit badalne ke liye tap karein", "यूनिट बदलने के लिए टैप करें"], ["BUILDING ESTIMATES · PAKISTAN", "بلڈنگ تخمینے · پاکستان", "BUILDING ESTIMATES · PAKISTAN", "बिल्डिंग अनुमान · पाकिस्तान"], ["Search brick, slab, tiles…", "اینٹ، سلیب، ٹائل تلاش کریں…", "Brick, slab, tiles search karein…", "ईंट, स्लैब, टाइल खोजें…"], ["Classic", "کلاسک", "Classic", "क्लासिक"], ["Future", "فیوچر", "Future", "फ्यूचर"], ["Classic Navy", "کلاسک نیوی", "Classic Navy", "क्लासिक नेवी"], ["3D Style", "تھری ڈی اسٹائل", "3D Style", "3D स्टाइल"], ["Apple Inspired", "ایپل اسٹائل", "Apple Inspired", "Apple स्टाइल"], ["Futuristic", "فیوچرسٹک", "Futuristic", "फ्यूचरिस्टिक"], ["Roman Urdu labels", "رومن اردو لیبل", "Roman Urdu labels", "रोमन उर्दू लेबल"], ["Version", "ورژن", "Version", "वर्ज़न"], ["Value", "ویلیو", "Value", "वैल्यू"], ["Latitude", "عرض بلد", "Latitude", "अक्षांश"], ["Longitude", "طول بلد", "Longitude", "देशांतर"], ["Scan Result", "اسکین نتیجہ", "Scan Result", "स्कैन परिणाम"], ["QR / Barcode Scanner", "کیو آر / بارکوڈ اسکینر", "QR / Barcode Scanner", "QR / बारकोड स्कैनर"], ["Decibel Meter", "ڈیسیبل میٹر", "Decibel Meter", "डेसीबल मीटर"], ["Torch on/off", "ٹارچ آن/آف", "Torch on/off", "टॉर्च ऑन/ऑफ"], ["Link kholein", "لنک کھولیں", "Link kholein", "लिंक खोलें"], ["Building", "بلڈنگ", "Building", "बिल्डिंग"], ["Steel", "اسٹیل", "Steel", "स्टील"], ["Road", "روڈ", "Road", "रोड"], ["Survey", "سروے", "Survey", "सर्वे"], ["Solar", "سولر", "Solar", "सोलर"], ["Earthwork", "کھدائی", "Earthwork", "मिट्टी का काम"], ["Electrical", "الیکٹریکل", "Electrical", "इलेक्ट्रिकल"], ["Plumbing", "پلمبنگ", "Plumbing", "प्लंबिंग"], ["Quality", "معیار", "Quality", "गुणवत्ता"], ["Brick Wall", "اینٹوں کی دیوار", "Eenton ki Deewar", "ईंट की दीवार"], ["Slab", "سلیب", "Slab", "स्लैब"], ["Column", "کالم", "Column", "कॉलम"], ["Beam", "بیم", "Beam", "बीम"], ["Door & Window Lintel", "دروازہ و کھڑکی لنٹل", "Darwaza & Khirki Lintel", "दरवाज़ा व खिड़की लिंटल"], ["Tile", "ٹائل", "Tile", "टाइल"], ["Plaster", "پلاستر", "Plaster", "प्लास्टर"], ["Paint", "پینٹ", "Paint", "पेंट"], ["Block", "بلاک", "Block", "ब्लॉक"], ["Excavation & backfill", "کھدائی و بھرائی", "Khudai & Bharai", "खुदाई व भराई"], ["Anti Termite", "دیمک روک", "Deemak Rok", "दीमक रोक"], ["Bricks Foundation", "اینٹوں کی بنیاد", "Eenton ki Bunyad", "ईंट की नींव"], ["Staircase", "سیڑھی", "Seerhi", "सीढ़ी"], ["Room", "کمرہ", "Kamra", "कमरा"], ["Gable Roof", "گیبل چھت", "Gable Chhat", "गेबल छत"], ["Hip Roof", "ہپ چھت", "Hip Chhat", "हिप छत"], ["Pyramid Roof", "پیرامڈ چھت", "Pyramid Chhat", "पिरामिड छत"], ["Shed Roof", "شیڈ چھت", "Shed Chhat", "शेड छत"], ["RCC Tank", "آر سی سی ٹینک", "RCC Tank", "RCC टैंक"], ["Material weight", "میٹریل وزن", "Material Wazan", "सामग्री वजन"], ["Floor Brick", "فرش اینٹ", "Farsh Eent", "फर्श ईंट"], ["Floor Concrete", "فرش کنکریٹ", "Farsh Concrete", "फर्श कंक्रीट"], ["RBC Slab", "آر بی سی سلیب", "RBC Slab", "RBC स्लैब"], ["Pillar Spacing", "ستون فاصلہ", "Satoon Fasla", "स्तंभ दूरी"], ["Marla", "مرلہ", "Marla", "मरला"], ["Concrete mix", "کنکریٹ مکس", "Concrete Mix", "कंक्रीट मिक्स"], ["Area by Coordinates", "کوآرڈینیٹس سے رقبہ", "Coordinates se Raqba", "निर्देशांक से क्षेत्रफल"], ["Benchmark Elevation", "بینچ مارک بلندی", "Benchmark Bulandi", "बेंचमार्क ऊंचाई"], ["Dumpy Level", "ڈمپی لیول", "Dumpy Level", "डंपी लेवल"], ["Slope Distance", "ڈھلوان فاصلہ", "Dhalwan Fasla", "ढलान दूरी"], ["Pile Steel", "پائل اسٹیل", "Pile Steel", "पाइल स्टील"], ["Steel rebar", "اسٹیل سریا", "Steel Sariya", "स्टील सरिया"], ["Girder & T-Iron", "گرڈر و ٹی آئرن", "Girder & T-Iron", "गर्डर व टी-आयरन"], ["I Beam", "آئی بیم", "I Beam", "आई बीम"], ["Channel Bar", "چینل بار", "Channel Bar", "चैनल बार"], ["T Bar", "ٹی بار", "T Bar", "टी बार"], ["Angle Bar", "اینگل بار", "Angle Bar", "एंगल बार"], ["Hollow Section", "کھوکھلا سیکشن", "Hollow Section", "होलो सेक्शन"], ["Road Asphalt", "روڈ اسفالٹ", "Road Asphalt", "रोड अस्फाल्ट"], ["Road Base", "روڈ بیس", "Road Base", "रोड बेस"], ["Curve Road Asphalt", "خمیدہ روڈ اسفالٹ", "Curve Road Asphalt", "घुमावदार रोड अस्फाल्ट"], ["Prime Coat", "پرائم کوٹ", "Prime Coat", "प्राइम कोट"], ["Road Gradient", "روڈ ڈھلوان", "Road Dhalwan", "रोड ढलान"], ["Road Material Quantity", "روڈ میٹریل مقدار", "Road Material Miqdar", "रोड सामग्री मात्रा"], ["Super Elevation", "سپر ایلیویشن", "Super Elevation", "सुपर एलिवेशन"], ["Bricks By Volume", "حجم سے اینٹیں", "Volume se Eentein", "आयतन से ईंटें"], ["Circular Bricks Wall", "گول اینٹوں کی دیوار", "Gol Eenton ki Deewar", "गोल ईंट की दीवार"], ["PCC Mix", "پی سی سی مکس", "PCC Mix", "PCC मिक्स"], ["Ceiling & False Ceiling", "چھت و فالس سیلنگ", "Ceiling & False Ceiling", "छत व फॉल्स सीलिंग"], ["DPC / Moisture Prevention", "ڈی پی سی / نمی روک", "DPC / Nami Rok", "DPC / नमी रोक"], ["Slope & Grade", "ڈھلوان و گریڈ", "Dhalwan & Grade", "ढलान व ग्रेड"], ["Angle Finder (Calc)", "زاویہ معلوم کریں", "Angle Finder", "कोण खोजें"], ["Electrical Work / Load", "الیکٹریکل کام / لوڈ", "Electrical Kaam / Load", "इलेक्ट्रिकल काम / लोड"], ["AC / Room Cooling Load", "اے سی / کمرہ کولنگ لوڈ", "AC / Kamra Cooling Load", "AC / कमरा कूलिंग लोड"], ["Plumbing & Water Supply", "پلمبنگ و پانی سپلائی", "Plumbing & Pani Supply", "प्लंबिंग व पानी आपूर्ति"], ["Sewerage & Drainage", "سیوریج و نکاسی", "Sewerage & Nikasi", "सीवरेज व जल निकासी"], ["Sand Pile Volume", "ریت کے ڈھیر کا حجم", "Rait ke Dher ka Volume", "रेत के ढेर का आयतन"], ["Brick Quality Check", "اینٹ معیار جانچ", "Eent Quality Check", "ईंट गुणवत्ता जांच"], ["Cement Quality Check", "سیمنٹ معیار جانچ", "Cement Quality Check", "सीमेंट गुणवत्ता जांच"], ["Sand Quality Check", "ریت معیار جانچ", "Rait Quality Check", "रेत गुणवत्ता जांच"], ["Cement bags (50 kg)", "سیمنٹ بوریاں (50 کلو)", "Cement boriyan (50 kg)", "सीमेंट बोरी (50 किलो)"], ["Cement bags", "سیمنٹ بوریاں", "Cement boriyan", "सीमेंट बोरी"], ["bags", "بوریاں", "boriyan", "बोरी"], ["bricks", "اینٹیں", "eentein", "ईंटें"], ["brick", "اینٹ", "eent", "ईंट"], ["cement", "سیمنٹ", "cement", "सीमेंट"], ["sand", "ریت", "rait", "रेत"], ["aggregate", "بجری", "bajri", "गिट्टी"], ["crush", "کرش", "crush", "क्रश"], ["concrete", "کنکریٹ", "concrete", "कंक्रीट"], ["mortar", "گارا", "gaara", "मोर्टार"], ["wall", "دیوار", "deewar", "दीवार"], ["length", "لمبائی", "lambai", "लंबाई"], ["width", "چوڑائی", "chorai", "चौड़ाई"], ["height", "اونچائی", "unchai", "ऊंचाई"], ["thickness", "موٹائی", "motai", "मोटाई"], ["depth", "گہرائی", "gehrai", "गहराई"], ["area", "رقبہ", "raqba", "क्षेत्रफल"], ["volume", "حجم", "volume", "आयतन"], ["price", "قیمت", "qeemat", "कीमत"], ["cost", "لاگت", "laagat", "लागत"], ["labour", "مزدوری", "mazdoori", "मज़दूरी"], ["wastage", "ضیاع", "zaya", "बर्बादी"], ["ratio", "تناسب", "tanasub", "अनुपात"], ["per", "فی", "per", "प्रति"], ["total", "کل", "kul", "कुल"], ["number of", "تعداد", "tadaad", "संख्या"], ["count", "تعداد", "tadaad", "संख्या"], ["diameter", "قطر", "qutar", "व्यास"], ["spacing", "فاصلہ", "fasla", "दूरी"], ["door", "دروازہ", "darwaza", "दरवाज़ा"], ["window", "کھڑکی", "khirki", "खिड़की"], ["opening", "کھلا حصہ", "opening", "खुला हिस्सा"], ["openings", "کھلے حصے", "openings", "खुले हिस्से"], ["floor", "فرش", "farsh", "फर्श"], ["roof", "چھت", "chhat", "छत"], ["foundation", "بنیاد", "bunyad", "नींव"], ["footing", "فٹنگ", "footing", "फुटिंग"], ["tiles", "ٹائلز", "tiles", "टाइलें"], ["blocks", "بلاکس", "blocks", "ब्लॉक"], ["excavation", "کھدائی", "khudai", "खुदाई"], ["backfill", "بھرائی", "bharai", "भराई"], ["soil", "مٹی", "mitti", "मिट्टी"], ["water", "پانی", "pani", "पानी"], ["tank", "ٹینک", "tank", "टैंक"], ["pipe", "پائپ", "pipe", "पाइप"], ["bar", "سریا", "sariya", "सरिया"], ["bars", "سریے", "sariye", "सरिये"], ["main bar", "مین سریا", "main sariya", "मुख्य सरिया"], ["stirrup", "رنگ", "ring", "रिंग"], ["cover", "کور", "cover", "कवर"], ["clear", "صاف", "clear", "स्पष्ट"], ["weight", "وزن", "wazan", "वजन"], ["quantity", "مقدار", "miqdar", "मात्रा"], ["required", "درکار", "darkaar", "आवश्यक"], ["to order", "منگوانے کے لیے", "mangwane ke liye", "मंगवाने के लिए"], ["incl. wastage", "ضیاع سمیت", "wastage samet", "बर्बादी सहित"], ["including wastage", "ضیاع سمیت", "wastage samet", "बर्बादी सहित"], ["dry volume factor", "خشک حجم فیکٹر", "dry volume factor", "शुष्क आयतन फैक्टर"], ["factor", "فیکٹر", "factor", "फैक्टर"], ["size", "سائز", "size", "आकार"], ["each", "ہر ایک", "har ek", "प्रत्येक"], ["side", "طرف", "side", "तरफ़"], ["front", "سامنے", "front", "सामने"], ["left", "بائیں", "left", "बाएं"], ["right", "دائیں", "right", "दाएं"], ["inner", "اندرونی", "inner", "अंदरूनी"], ["outer", "بیرونی", "outer", "बाहरी"], ["outside", "باہر", "outside", "बाहर"], ["internal", "اندرونی", "internal", "आंतरिक"], ["average", "اوسط", "ausat", "औसत"], ["maximum", "زیادہ سے زیادہ", "maximum", "अधिकतम"], ["minimum", "کم سے کم", "minimum", "न्यूनतम"], ["net", "خالص", "khalis", "शुद्ध"], ["gross", "مجموعی", "majmoi", "कुल"], ["deducted", "منہا", "minus", "घटाया गया"], ["estimate", "تخمینہ", "estimate", "अनुमान"], ["material", "میٹریل", "material", "सामग्री"], ["rate", "ریٹ", "rate", "रेट"], ["litres", "لیٹر", "litre", "लीटर"], ["litre", "لیٹر", "litre", "लीटर"], ["pieces", "عدد", "pieces", "पीस"], ["piece", "عدد", "piece", "पीस"], ["cartons", "کارٹن", "cartons", "कार्टन"], ["carton", "کارٹن", "carton", "कार्टन"], ["tonnes", "ٹن", "ton", "टन"], ["tonne", "ٹن", "ton", "टन"], ["ton", "ٹن", "ton", "टन"], ["distance", "فاصلہ", "fasla", "दूरी"], ["angle", "زاویہ", "zawiya", "कोण"], ["slope", "ڈھلوان", "dhalwan", "ढलान"], ["gradient", "گریڈینٹ", "gradient", "ग्रेडिएंट"], ["level", "لیول", "level", "लेवल"], ["elevation", "بلندی", "bulandi", "ऊंचाई"], ["rise", "اونچائی", "rise", "उठान"], ["fall", "گراوٹ", "fall", "गिरावट"], ["horizontal", "افقی", "horizontal", "क्षैतिज"], ["vertical", "عمودی", "vertical", "ऊर्ध्वाधर"], ["radius", "رداس", "radius", "त्रिज्या"], ["curve", "خم", "curve", "घुमाव"], ["asphalt", "اسفالٹ", "asphalt", "अस्फाल्ट"], ["base", "بیس", "base", "बेस"], ["compacted", "دبایا ہوا", "compacted", "दबाया हुआ"], ["loose", "ڈھیلا", "loose", "ढीला"], ["compaction", "دباؤ", "compaction", "दबाव"], ["layer", "تہہ", "layer", "परत"], ["layers", "تہیں", "layers", "परतें"], ["panel", "پینل", "panel", "पैनल"], ["panels", "پینلز", "panels", "पैनल"], ["battery", "بیٹری", "battery", "बैटरी"], ["batteries", "بیٹریاں", "batteries", "बैटरी"], ["inverter", "انورٹر", "inverter", "इन्वर्टर"], ["load", "لوڈ", "load", "लोड"], ["backup", "بیک اپ", "backup", "बैकअप"], ["hours", "گھنٹے", "ghante", "घंटे"], ["hour", "گھنٹہ", "ghanta", "घंटा"], ["daily", "روزانہ", "rozana", "दैनिक"], ["monthly", "ماہانہ", "mahana", "मासिक"], ["electricity", "بجلی", "bijli", "बिजली"], ["voltage", "وولٹیج", "voltage", "वोल्टेज"], ["wire", "تار", "taar", "तार"], ["fitting", "فٹنگ", "fitting", "फिटिंग"], ["fittings", "فٹنگز", "fittings", "फिटिंग"], ["drain", "نالی", "drain", "नाली"], ["score", "اسکور", "score", "स्कोर"], ["check", "جانچ", "check", "जांच"], ["strength", "طاقت", "taqat", "मज़बूती"], ["absorption", "جذب", "absorption", "अवशोषण"], ["silt", "مٹی/گار", "silt", "गाद"], ["content", "مقدار", "content", "मात्रा"], ["variation", "فرق", "farq", "अंतर"], ["fresh", "تازہ", "taza", "ताज़ा"], ["age", "عمر", "umar", "उम्र"], ["setting time", "جمنے کا وقت", "setting time", "जमने का समय"], ["initial", "ابتدائی", "initial", "प्रारंभिक"], ["joint", "جوڑ", "joint", "जोड़"], ["grout", "گراؤٹ", "grout", "ग्राउट"], ["bond", "بانڈ", "bond", "बॉन्ड"], ["coverage", "کوریج", "coverage", "कवरेज"], ["coats", "کوٹ", "coats", "कोट"], ["coat", "کوٹ", "coat", "कोट"], ["faces", "اطراف", "faces", "तरफ़"], ["tin", "ڈبہ", "tin", "डिब्बा"], ["tins", "ڈبے", "tins", "डिब्बे"], ["steps", "سیڑھیاں", "steps", "सीढ़ियां"], ["step", "سیڑھی", "step", "सीढ़ी"], ["risers", "رائزر", "risers", "राइज़र"], ["tread", "ٹریڈ", "tread", "ट्रेड"], ["waist", "ویسٹ", "waist", "वेस्ट"], ["rafter", "رافٹر", "rafter", "राफ्टर"], ["ridge", "رج", "ridge", "रिज"], ["pitch", "پچ", "pitch", "पिच"], ["span", "اسپین", "span", "स्पैन"], ["overhang", "اوورہینگ", "overhang", "ओवरहैंग"], ["eave", "چھجا", "eave", "छज्जा"], ["capacity", "گنجائش", "gunjaish", "क्षमता"], ["pillar", "ستون", "satoon", "स्तंभ"], ["plot", "پلاٹ", "plot", "प्लॉट"], ["diagonal", "ترچھا", "diagonal", "विकर्ण"], ["coordinates", "کوآرڈینیٹس", "coordinates", "निर्देशांक"], ["benchmark", "بینچ مارک", "benchmark", "बेंचमार्क"], ["sight", "سائٹ", "sight", "साइट"], ["instrument", "آلہ", "instrument", "यंत्र"], ["station", "اسٹیشن", "station", "स्टेशन"], ["pile", "پائل", "pile", "पाइल"], ["piles", "پائلز", "piles", "पाइल"], ["cage", "کیج", "cage", "केज"], ["ring", "رنگ", "ring", "रिंग"], ["rings", "رنگ", "rings", "रिंग"], ["spiral", "اسپائرل", "spiral", "स्पाइरल"], ["lap", "لیپ", "lap", "लैप"], ["laps", "لیپ", "laps", "लैप"], ["section", "سیکشن", "section", "सेक्शन"], ["sections", "سیکشنز", "sections", "सेक्शन"], ["flange", "فلینج", "flange", "फ्लेंज"], ["web", "ویب", "web", "वेब"], ["leg", "ٹانگ", "leg", "टांग"], ["girder", "گرڈر", "girder", "गर्डर"], ["channel", "چینل", "channel", "चैनल"], ["hollow", "کھوکھلا", "hollow", "खोखला"], ["tube", "ٹیوب", "tube", "ट्यूब"], ["rectangular", "مستطیل", "rectangular", "आयताकार"], ["density", "کثافت", "density", "घनत्व"], ["custom", "کسٹم", "custom", "कस्टम"], ["chemical", "کیمیکل", "chemical", "केमिकल"], ["dose", "خوراک", "dose", "खुराक"], ["treatment", "علاج", "treatment", "उपचार"], ["treated", "علاج شدہ", "treated", "उपचारित"], ["gypsum", "جپسم", "gypsum", "जिप्सम"], ["ceiling", "چھت", "ceiling", "छत"], ["false ceiling", "فالس سیلنگ", "false ceiling", "फॉल्स सीलिंग"], ["damp", "نمی", "damp", "नमी"], ["moisture", "نمی", "moisture", "नमी"], ["proof", "روک", "proof", "रोक"], ["waterproofing", "واٹر پروفنگ", "waterproofing", "वाटरप्रूफिंग"], ["board", "بورڈ", "board", "बोर्ड"], ["boards", "بورڈز", "boards", "बोर्ड"], ["installation", "تنصیب", "installation", "इंस्टॉलेशन"], ["wiring", "وائرنگ", "wiring", "वायरिंग"], ["efficiency", "کارکردگی", "efficiency", "दक्षता"], ["usable", "قابل استعمال", "usable", "उपयोग योग्य"], ["peak", "زیادہ سے زیادہ", "peak", "पीक"], ["sun", "دھوپ", "dhoop", "धूप"], ["losses", "نقصانات", "losses", "नुकसान"], ["system", "سسٹم", "system", "सिस्टम"], ["type", "قسم", "type", "प्रकार"], ["optional", "اختیاری", "optional", "वैकल्पिक"], ["along", "کے ساتھ ساتھ", "along", "के साथ"], ["both ends", "دونوں سروں", "both ends", "दोनों सिरों"], ["ends", "سرے", "ends", "सिरे"], ["end", "سرا", "end", "सिरा"], ["extensions", "توسیع", "extensions", "विस्तार"], ["extra", "اضافی", "extra", "अतिरिक्त"], ["allowance", "الاؤنس", "allowance", "भत्ता"], ["hooks", "ہک", "hooks", "हुक"], ["bends", "موڑ", "bends", "मोड़"], ["fabrication", "فیبریکیشن", "fabrication", "फैब्रिकेशन"], ["formwork", "فارم ورک", "formwork", "फॉर्मवर्क"], ["shuttering", "شٹرنگ", "shuttering", "शटरिंग"], ["masonry", "چنائی", "chinai", "चिनाई"], ["brickwork", "اینٹوں کا کام", "brickwork", "ईंट का काम"], ["laying", "بچھانے", "laying", "बिछाने"], ["fixing", "لگانے", "fixing", "लगाने"], ["painting", "رنگ کرنے", "painting", "रंग करने"], ["enamel", "انامل", "enamel", "एनामेल"], ["synthetic", "سنتھیٹک", "synthetic", "सिंथेटिक"], ["application", "لگانے", "application", "लगाने"], ["primer", "پرائمر", "primer", "प्राइमर"], ["tack", "ٹیک", "tack", "टैक"], ["sub-base", "سب بیس", "sub-base", "सब-बेस"], ["subgrade", "سب گریڈ", "subgrade", "सबग्रेड"], ["surplus", "اضافی", "surplus", "अतिरिक्त"], ["disposal", "ٹھکانے لگانے", "disposal", "निपटान"], ["imported", "درآمدی", "imported", "आयातित"], ["fill", "بھرائی", "fill", "भराई"], ["working", "کام کرنے", "working", "काम"], ["clearance", "خالی جگہ", "clearance", "खाली जगह"], ["around", "ارد گرد", "around", "आसपास"], ["above", "اوپر", "above", "ऊपर"], ["below", "نیچے", "below", "नीचे"], ["freeboard", "فری بورڈ", "freeboard", "फ्रीबोर्ड"], ["bearing", "بیرنگ", "bearing", "बेयरिंग"], ["lintel", "لنٹل", "lintel", "लिंटल"], ["identical", "ایک جیسے", "identical", "एक जैसे"], ["top", "اوپر والا", "top", "ऊपर वाला"], ["bottom", "نیچے والا", "bottom", "नीचे वाला"], ["distribution", "تقسیم", "distribution", "वितरण"], ["longitudinal", "طولانی", "longitudinal", "अनुदैर्ध्य"], ["transverse", "عرضی", "transverse", "आड़ा"], ["tie", "ٹائی", "tie", "टाई"], ["market", "مارکیٹ", "market", "मार्केट"], ["planning", "پلاننگ", "planning", "प्लानिंग"], ["verdict", "فیصلہ", "verdict", "निर्णय"], ["observations", "مشاہدات", "observations", "अवलोकन"], ["unit", "یونٹ", "unit", "यूनिट"], ["given", "دیا گیا", "given", "दिया गया"], ["run", "رن", "run", "रन"], ["point", "نقطہ", "point", "बिंदु"], ["points", "نقاط", "points", "बिंदु"], ["target", "ہدف", "target", "लक्ष्य"], ["reading", "ریڈنگ", "reading", "रीडिंग"], ["readings", "ریڈنگز", "readings", "रीडिंग"], ["observed", "مشاہدہ شدہ", "observed", "देखा गया"], ["design", "ڈیزائن", "design", "डिज़ाइन"], ["speed", "رفتار", "speed", "गति"], ["lane", "لین", "lane", "लेन"], ["cross", "کراس", "cross", "क्रॉस"], ["outer-edge", "بیرونی کنارہ", "outer-edge", "बाहरी किनारा"], ["edge", "کنارہ", "edge", "किनारा"], ["pavement", "سڑک کی تہہ", "pavement", "फुटपाथ"], ["curved", "خمیدہ", "curved", "घुमावदार"], ["grade", "گریڈ", "grade", "ग्रेड"], ["uphill", "چڑھائی", "uphill", "चढ़ाई"], ["downhill", "اترائی", "downhill", "उतराई"], ["direction", "سمت", "direction", "दिशा"], ["overall", "مجموعی", "overall", "कुल"], ["square", "مربع", "square", "वर्ग"], ["circular", "گول", "gol", "गोल"], ["cone", "مخروط", "cone", "शंकु"], ["prism", "پرزم", "prism", "प्रिज्म"], ["trench", "خندق", "trench", "खाई"], ["stepped", "سیڑھی نما", "stepped", "सीढ़ीनुमा"], ["finishes", "فنشز", "finishes", "फिनिश"], ["compare", "موازنہ", "compare", "तुलना"], ["weights", "وزن", "wazan", "वजन"], ["even", "برابر", "barabar", "बराबर"], ["layout", "لے آؤٹ", "layout", "लेआउट"], ["optional diagonals", "اختیاری ترچھے", "optional diagonals", "वैकल्पिक विकर्ण"], ["irregular", "بے قاعدہ", "irregular", "अनियमित"], ["boundary", "حد", "boundary", "सीमा"], ["intermediate", "درمیانی", "intermediate", "मध्यवर्ती"], ["foresight", "فور سائٹ", "foresight", "फोरसाइट"], ["reduced", "کم شدہ", "reduced", "कम"], ["levels", "لیولز", "levels", "लेवल"], ["horizontal distance", "افقی فاصلہ", "horizontal fasla", "क्षैतिज दूरी"], ["reinforcement", "سریا بندی", "reinforcement", "सरिया बंधन"], ["openings aur cost", "کھلے حصے اور لاگت", "openings aur cost", "खुले हिस्से और लागत"], ["and", "اور", "aur", "और"], ["for", "کے لیے", "ke liye", "के लिए"], ["do", "کریں", "karein", "करें"], ["is", "ہے", "hai", "है"], ["are", "ہیں", "hain", "हैं"], ["not", "نہیں", "nahi", "नहीं"], ["in", "میں", "mein", "में"], ["from", "سے", "se", "से"], ["columns", "کالم", "columns", "कॉलम"], ["beams", "بیم", "beams", "बीम"], ["doors", "دروازے", "darwaze", "दरवाज़े"], ["windows", "کھڑکیاں", "khirkiyan", "खिड़कियां"], ["walls", "دیواریں", "deewarein", "दीवारें"], ["rooms", "کمرے", "kamre", "कमरे"], ["floors", "منزلیں", "manzilein", "मंज़िलें"], ["slabs", "سلیبز", "slabs", "स्लैब"], ["footings", "فٹنگز", "footings", "फुटिंग"], ["calculators", "کیلکولیٹرز", "calculators", "कैलकुलेटर"], ["tools", "ٹولز", "tools", "टूल्स"], ["estimates", "تخمینے", "estimates", "अनुमान"], ["results", "نتائج", "results", "परिणाम"], ["options", "آپشنز", "options", "विकल्प"], ["inputs", "ان پٹ", "inputs", "इनपुट"], ["designs", "ڈیزائنز", "designs", "डिज़ाइन"], ["ideas", "آئیڈیاز", "ideas", "आइडिया"], ["assistant", "اسسٹنٹ", "assistant", "असिस्टेंट"], ["voice", "وائس", "voice", "वॉइस"], ["structure", "اسٹرکچر", "structure", "स्ट्रक्चर"], ["proposal", "تجویز", "proposal", "प्रस्ताव"], ["upload", "اپ لوڈ", "upload", "अपलोड"], ["photo", "تصویر", "photo", "फ़ोटो"], ["camera", "کیمرہ", "camera", "कैमरा"], ["scan", "اسکین", "scan", "स्कैन"], ["scanner", "اسکینر", "scanner", "स्कैनर"], ["code", "کوڈ", "code", "कोड"], ["manual", "دستی", "manual", "मैनुअल"], ["entry", "اندراج", "entry", "एंट्री"], ["permission", "اجازت", "permission", "अनुमति"], ["offline", "آف لائن", "offline", "ऑफ़लाइन"], ["online", "آن لائن", "online", "ऑनलाइन"], ["internet", "انٹرنیٹ", "internet", "इंटरनेट"], ["account", "اکاؤنٹ", "account", "अकाउंट"], ["ads", "اشتہارات", "ads", "विज्ञापन"], ["app", "ایپ", "app", "ऐप"], ["question", "سوال", "sawal", "सवाल"], ["answer", "جواب", "jawab", "जवाब"], ["answers", "جوابات", "jawabat", "जवाब"], ["city", "شہر", "shehar", "शहर"], ["standard", "معیاری", "standard", "मानक"], ["quality score", "معیار اسکور", "quality score", "गुणवत्ता स्कोर"], ["grand total", "مجموعی کل", "grand total", "कुल योग"], ["subtotal", "ذیلی کل", "subtotal", "उप-योग"], ["remaining", "باقی", "baqi", "शेष"], ["balance", "بیلنس", "balance", "बैलेंस"], ["advance", "ایڈوانس", "advance", "एडवांस"], ["payment", "ادائیگی", "payment", "भुगतान"]];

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
    <div><h1>ARC VISION</h1><p>CONSTRUCTION • 61 calculators • offline • v3.3 preview</p></div>
    <button class="goldbtn" data-go="voice">${toolIcon('mic')} AI Voice</button>
    <button class="ghostbtn" data-go="structure">AI Structure Design</button>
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
      <div class="cardmeta"><div class="ctitle${c.title.length>20?' xlong':c.title.length>14?' long':c.title.length>10?' mid':''}">${esc(c.title)}</div>
      <div class="ccat">${esc(c.category)}</div></div>
    </div>`).join('')||'<p class="muted">Koi calculator nahi mila.</p>'}</div>`}
  <p class="foot">ARC VISION CONSTRUCTION v3.3 preview • Estimates planning ke liye hain — structural design engineer se confirm karein.</p>`,'home');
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
  const items=[['voice','mic','AI Voice Calculator','Bol kar ya likh kar quantity nikaalein (Urdu)'],
  ['chat','chat','AI Assistant','Offline construction sawal jawab'],
  ['cost','calc','AI Cost Estimator','Plot + floors se rough cost'],
  ['design','home','AI Design Ideas','Room + style ideas'],
  ['structure','plot','AI Structure Design','Plan photo/PDF + preliminary proposal']];
  return `<div class="list">${items.map(i=>`<button class="rowbtn" data-ai="${i[0]}">
    <span class="ricon">${toolIcon(i[1])}</span><span><b>${i[2]}</b><br><small>${i[3]}</small></span></button>`).join('')}</div>`;
}
function goAI(which){({voice:voiceView,chat:chatView,cost:costView,design:designView,structure:structureView}[which]||aiView)();}
function aiView(){setView(`<h2 class="ptitle">AI Features</h2>${aiCards()}`,'ai');
  $$('[data-ai]').forEach(b=>b.onclick=()=>goAI(b.dataset.ai));}
const LEN_UNITS={ft:.3048,in:.0254,m:1,mm:.001,cm:.01};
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
  const fieldHtml=i=>{const f=c.fields[i];const isLen=f.unit in LEN_UNITS;
    return `<label class="field"><span>${esc(f.label)}</span><span class="fin">
    <input inputmode="decimal" type="number" step="any" data-i="${i}" value="${f.def}">
    ${isLen?`<select data-unit="${i}">${Object.keys(LEN_UNITS).map(u=>`<option ${u===f.unit?'selected':''}>${u}</option>`).join('')}</select>`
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
  setView(`
  <button class="back" id="backBtn">‹ Back</button>
  <div class="dhead"><div class="cicon big">${iconFor(c)}</div>
    <div><div class="ccat">${esc(c.category)}</div><h2>${esc(c.title)}</h2><p>${esc(c.desc)}</p></div></div>
  ${c.tabIds?`<div class="chips">${c.tabIds.map(t=>{const tc=calcById(t);
    return tc?`<button class="chip ${t===id?'on':''}" data-tabcalc="${t}">${esc(tc.title)}</button>`:'';}).join('')}</div>`:''}
  <p class="muted">Main dimensions pehle likhein — estimate likhtay hi update hota hai. Rates aur details Advanced options mein hain. Unit par tap kar ke ft/m/inch/mm badal sakte hain.</p>
  ${groups.map(g=>g===0?`<section class="panel"><h3>${GROUP_NAMES[g]}</h3>
      <div class="fgrid">${groupHtml(g)}</div></section>`
    :`<details class="panel adv" ${g===1?'open':''}><summary>Advanced options — ${GROUP_NAMES[g]}</summary>
      <div class="fgrid">${groupHtml(g)}</div></details>`).join('')}
  <section class="panel live"><div class="livehead"><h3>LIVE ESTIMATE</h3><span class="badge">UPDATING</span></div>
    <div id="result"></div></section>
  <div class="btnrow"><button class="goldbtn" id="saveBtn">Save estimate</button>
  <button class="ghostbtn" id="shareBtn">Share estimate</button></div>
  <p class="foot">Planning estimate only — site sizes, material specifications aur structural drawings construction se pehle check karein.</p>`);
  $('#backBtn').onclick=homeView;
  $$('[data-tabcalc]').forEach(b=>b.onclick=()=>calcView(b.dataset.tabcalc));
  let rows=[];
  const render=()=>{try{rows=c.formula(vals);}catch(e){rows=[['#NOTE','Calculation error — values check karein.']];}
    $('#result').innerHTML=rows.map(r=>{
      if(r[0]==='#HEAD')return`<div class="headline"><small>${esc(r[1])}</small><b>${esc(r[2])}</b></div>`;
      if(r[0]==='#SEC')return`<h4 class="sec">${esc(r[1])}</h4>`;
      if(r[0]==='#NOTE')return`<p class="note">ⓘ ${esc(r[1])}</p>`;
      return`<div class="rrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`;}).join('');};
  $$('input[data-i]').forEach(inp=>inp.addEventListener('input',()=>{
    const i=+inp.dataset.i,f=c.fields[i];let v=parseFloat(inp.value);if(isNaN(v))v=0;
    vals[i]=(f.unit in LEN_UNITS)?v*LEN_UNITS[dispUnit[i]]/LEN_UNITS[f.unit]:v;render();}));
  $$('select[data-unit]').forEach(sel=>sel.addEventListener('change',()=>{
    const i=+sel.dataset.unit,inp=$(`input[data-i="${i}"]`);
    let v=parseFloat(inp.value)||0;v=v*LEN_UNITS[dispUnit[i]]/LEN_UNITS[sel.value];
    dispUnit[i]=sel.value;inp.value=Math.round(v*10000)/10000;}));
  $('#saveBtn').onclick=()=>saveEstimate(c.title,rows);
  $('#shareBtn').onclick=()=>shareText(c.title+' — ARC VISION',
    c.title+'\n'+rows.map(r=>r[0]==='#HEAD'?r[1]+': '+r[2]:r[0]==='#SEC'?'\n'+r[1]:r[0]==='#NOTE'?'\n'+r[1]:r[0]+': '+r[1]).join('\n'));
  render();
}
function backHead(title,sub){return `<button class="back" onclick="void(0)" id="backBtn">‹ Back</button>
<h2 class="ptitle">${title}</h2>${sub?`<p class="muted">${sub}</p>`:''}`;}
function wireBack(fn){const b=$('#backBtn');if(b)b.onclick=fn||aiView;}
/* ===== Voice language + soft female TTS voice (v3.3) ===== */
const VOICE_LANGS=[['ur','اردو Urdu','ur-PK'],['en','English','en-US'],['hi','हिन्दी Hindi','hi-IN']];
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
  setView(`${backHead('AI Voice Calculator','Bol kar ya likh kar quantity nikaalein. Masalan: "das by barah ki deewar ki eentein" ya "20 by 15 RCC chhat 5 inch moti ka sariya".')}
  <section class="panel">
  <div class="optlabel">Bolne ki zuban / Voice language</div>
  <div class="optchips" id="vLangChips">${VOICE_LANGS.map(l=>
    `<button type="button" class="selchip ${l[0]===vLang?'on':''}" data-vlang="${l[0]}" data-label="${esc(l[1])}" aria-pressed="${l[0]===vLang}">${l[0]===vLang?'<span class="tick">✓</span> ':''}${esc(l[1])}</button>`).join('')}</div>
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
  };
  $$('#vLangChips [data-vlang]').forEach(b=>b.onclick=()=>{
    vLang=b.dataset.vlang;store.set('voiceLang',vLang);paintVL();});
  paintVL();
  const run=()=>{const q=$('#vq').value.trim();if(!q){toast('Pehle likhein ya bolen');return;}
    const as={};['wallThicknessIn','mortarCement','mortarRatio','plasterSides','plasterThicknessIn','wastagePct','steelDiaMm','steelSpacingIn']
      .forEach(k=>as[k]=parseFloat($('#as_'+k).value)||0);
    const p=parseVoice(q);last=voiceCalculate(p,as);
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
function chatView(){
  setView(`${backHead('AI Assistant','Offline assistant — ghar, material, curing, kharcha waghera simple zuban mein poochein.')}
  <div class="suggest">${SUGGESTED_QS.map(q=>
    `<button type="button" class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  <div id="chatLog" class="chatlog"><div class="msg ai">Wa alaikum assalam! Main ARC VISION ka AI assistant hun. Sawal likhein ya oopar diye gaye sawalon par tap karein.</div></div>
  <div class="btnrow"><input id="chatIn" class="search grow" placeholder="Sawal likhein…">
  <button class="goldbtn" id="chatSend">Bhejein</button></div>`,'ai');wireBack();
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
}
function costView(){
  setView(`${backHead('AI Cost Estimator','Plot size, floors aur quality se rough estimate.')}
  <section class="panel"><div class="fgrid">
  <label class="field"><span>Plot area</span><span class="fin"><input type="number" id="cPlot" value="1250"><em>sqft</em></span></label>
  <label class="field"><span>Floors</span><span class="fin"><input type="number" id="cFloors" value="2"><em>pcs</em></span></label>
  <label class="field"><span>Quality</span><span class="fin"><select id="cQ">
    <option value="0">Economy</option><option value="1" selected>Standard</option><option value="2">Premium</option></select></span></label>
  <label class="field"><span>Rate</span><span class="fin"><input type="number" id="cRate" value="6000"><em>PKR/sqft</em></span></label>
  </div><div class="btnrow"><button class="goldbtn" id="cGo">Estimate nikaalein</button>
  <button class="ghostbtn" id="cSave">Save</button></div><div id="cOut" class="pre"></div></section>`,'ai');wireBack();
  let txt='';const rates=[4500,6000,8000];
  $('#cQ').onchange=()=>$('#cRate').value=rates[+$('#cQ').value];
  $('#cGo').onclick=()=>{txt=aiCostEstimate(+$('#cPlot').value||0,+$('#cFloors').value||1,
    +$('#cQ').value,+$('#cRate').value||0);$('#cOut').textContent=txt;};
  $('#cSave').onclick=()=>{if(!txt)$('#cGo').click();
    saved.unshift({id:Date.now(),title:'AI Cost Estimate',date:new Date().toLocaleString(),text:txt,total:0});
    store.set('saved',saved);toast('Save ho gaya');};
}
function designView(){
  const rooms=['Kitchen','Bathroom','Bedroom','Living / TV Lounge'],styles=['Modern','Classic','Minimal'];
  const art={Kitchen:'🍳',Bathroom:'🛁',Bedroom:'🛏', 'Living / TV Lounge':'🛋'};
  setView(`${backHead('AI Design Ideas','Room aur style select karein.')}
  <div class="grid2">${rooms.map(r=>`<div class="dcard"><div class="dart">${art[r]}</div><b>${r}</b></div>`).join('')}</div>
  <section class="panel"><div class="fgrid">
  <label class="field"><span>Room</span><span class="fin"><select id="dRoom">${rooms.map(r=>`<option>${r}</option>`).join('')}</select></span></label>
  <label class="field"><span>Style</span><span class="fin"><select id="dStyle">${styles.map(s=>`<option>${s}</option>`).join('')}</select></span></label>
  </div><button class="goldbtn" id="dGo">Ideas dein</button><div id="dOut" class="pre"></div></section>`,'ai');wireBack();
  $('#dGo').onclick=()=>$('#dOut').textContent=aiDesignIdeas($('#dRoom').value,$('#dStyle').value);
}
function structureView(){
  /* Single source of truth: summary, highlighted chips and proposal all read `st`. */
  const st={type:'Residential',soil:'Medium',zone:2};
  const ST_GROUPS=[
    ['type','Building type',[['Residential','Residential'],['Commercial','Commercial']]],
    ['soil','Mitti (soil)',[['Soft','Soft mitti'],['Medium','Medium mitti'],['Hard','Hard mitti']]],
    ['zone','Seismic zone',[[1,'Zone 1'],[2,'Zone 2'],[3,'Zone 3'],[4,'Zone 4']]]];
  const summaryText=()=>`Type: ${st.type} • Mitti: ${st.soil} • Seismic zone: Zone ${st.zone}`;
  setView(`${backHead('AI Structure Design','Plan photo/JPEG/PDF upload karein aur dimensions likhein — preliminary column-grid proposal milega. Ye certified structural design nahi hai.')}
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
  $('#sFile').onchange=e=>{const f=e.target.files[0];if(!f)return;uploaded=true;
    if(f.type.startsWith('image/')){const url=URL.createObjectURL(f);
      $('#sPreview').innerHTML=`<img class="planimg" src="${url}" alt="Plan">`;}
    else $('#sPreview').innerHTML=`<p class="note">PDF select ho gaya (${esc(f.name)}). iOS Safari mein PDF preview yahan nahi dikh sakta — koi baat nahi, neeche dimensions likh kar proposal banayein.</p>`;};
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
  $('#sShare').onclick=()=>{if(!summary)$('#sGo').click();shareText('AI Structure Proposal',summary);};
  $('#sSave').onclick=()=>{if(!summary)$('#sGo').click();
    saved.unshift({id:Date.now(),title:'AI Structure Proposal',date:new Date().toLocaleString(),text:summary,total:0});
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
function savedView(){
  const total=saved.reduce((s,x)=>s+(x.total||0),0);
  setView(`<h2 class="ptitle">Saved Estimates</h2>
  <section class="panel"><div class="rrow"><span>Project total (jin estimates mein rate diya gaya)</span><b>PKR ${f0(total)}</b></div></section>
  ${saved.length?saved.map(x=>`<section class="panel"><div class="rrow"><b>${esc(x.title)}</b><small>${esc(x.date)}</small></div>
    <div class="pre small">${esc(x.text)}</div>
    <div class="btnrow"><button class="ghostbtn" data-share-saved="${x.id}">Share</button>
    <button class="ghostbtn danger" data-del-saved="${x.id}">Delete</button></div></section>`).join('')
    :'<p class="muted">Abhi koi estimate save nahi. Kisi calculator mein "Save estimate" dabayein.</p>'}`,'saved');
  $$('[data-del-saved]').forEach(b=>b.onclick=()=>{saved=saved.filter(x=>x.id!=b.dataset.delSaved);
    store.set('saved',saved);savedView();});
  $$('[data-share-saved]').forEach(b=>b.onclick=()=>{const x=saved.find(y=>y.id==b.dataset.shareSaved);
    if(x)shareText(x.title,x.text);});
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
  module.exports={CALCS,calcById,parseVoice,voiceCalculate,aiAnswer,AI_KB,SUGGESTED_QS,VOICE_LANGS,pickVoice,ratioPrefixOf,ratioGroupLabel,aiCostEstimate,aiDesignIdeas,structurePropose,qiblaBearing,CHECKLISTS};
