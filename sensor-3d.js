/* Visual reconstruction of the Дэос sensor from the approved product artwork.
   Orthographic WebGL mesh only; no external runtime dependencies or requests. */
(function () {
  'use strict';
  const poses = [
    { tilt: 0, azimuth: 0, roll: 0 },
    { tilt: 1.04, azimuth: 0.45, roll: 0.115 },
    { tilt: 1.12, azimuth: -0.40, roll: -0.095 },
    { tilt: 1.22, azimuth: -0.92, roll: -0.22 }
  ];
  const TAU = Math.PI * 2;
  const maxTilt = Math.PI / 2;
  const usbAngle = -0.39;
  const ledAngles = [0.38, 0.458, 0.536, 0.614];
  const shellTop = 0.215;
  const topOfTape = -0.034;
  const logoPaths = ["M132.709 28.7886C132.709 29.8995 133.605 30.8 134.712 30.8H139.469C140.576 30.8 141.472 31.7005 141.472 32.8114V33.1886C141.472 34.2995 142.369 35.2 143.476 35.2H156.997C158.103 35.2 159 36.1005 159 37.2114V41.9886C159 43.0995 158.103 44 156.997 44H143.476C142.369 44 141.472 43.0995 141.472 41.9886V41.6114C141.472 40.5005 140.576 39.6 139.469 39.6H134.712C133.605 39.6 132.709 38.6995 132.709 37.5886V37.2114C132.709 36.1005 131.812 35.2 130.706 35.2H125.948C124.842 35.2 123.945 34.2995 123.945 33.1886V10.8114C123.945 9.70055 124.842 8.8 125.948 8.8H130.706C131.812 8.8 132.709 9.70055 132.709 10.8114V28.7886Z","M150.236 1.94857C150.236 3.02474 151.105 3.89714 152.177 3.89714H156.997C158.103 3.89714 159 4.79769 159 5.90857V10.6857C159 11.7966 158.103 12.6971 156.997 12.6971H152.177C151.105 12.6971 150.236 11.8247 150.236 10.7486C150.236 9.67241 149.367 8.8 148.296 8.8H134.712C133.605 8.8 132.709 7.89945 132.709 6.78857V2.01143C132.709 0.900547 133.605 0 134.712 0H148.296C149.367 0 150.236 0.872405 150.236 1.94857Z","M67.6063 28.7886C67.6063 29.8995 66.7095 30.8 65.6031 30.8H60.8457C59.7394 30.8 58.8425 31.7005 58.8425 32.8114V33.1886C58.8425 34.2995 57.9457 35.2 56.8394 35.2H43.3181C42.2118 35.2 41.315 36.1005 41.315 37.2114V41.9886C41.315 43.0995 42.2118 44 43.3181 44H56.8394C57.9457 44 58.8425 43.0995 58.8425 41.9886V41.6114C58.8425 40.5005 59.7394 39.6 60.8457 39.6H65.6031C66.7095 39.6 67.6063 38.6995 67.6063 37.5886V37.2114C67.6063 36.1005 68.5031 35.2 69.6094 35.2H74.3669C75.4732 35.2 76.3701 34.2995 76.3701 33.1886V28.4114C76.3701 27.3005 75.4732 26.4 74.3669 26.4H69.6094C68.5031 26.4 67.6063 27.3005 67.6063 28.4114V28.7886Z","M50.0787 24.3886C50.0787 25.4995 50.9756 26.4 52.0819 26.4H56.8394C57.9457 26.4 58.8425 25.4995 58.8425 24.3886V19.6114C58.8425 18.5005 57.9457 17.6 56.8394 17.6H52.0819C50.9756 17.6 50.0787 18.5005 50.0787 19.6114V24.3886Z","M50.0787 2.38857C50.0787 3.49945 49.1819 4.4 48.0756 4.4H43.3181C42.2118 4.4 41.315 5.30055 41.315 6.41143V11.1886C41.315 12.2995 42.2118 13.2 43.3181 13.2H48.0756C49.1819 13.2 50.0787 12.2995 50.0787 11.1886V10.8114C50.0787 9.70055 50.9756 8.8 52.0819 8.8H65.6031C66.7095 8.8 67.6063 9.70055 67.6063 10.8114V15.5886C67.6063 16.6995 68.5031 17.6 69.6094 17.6H74.3669C75.4732 17.6 76.3701 16.6995 76.3701 15.5886V2.01143C76.3701 0.900547 75.4732 0 74.3669 0H52.0819C50.9756 0 50.0787 0.900547 50.0787 2.01143V2.38857Z","M35.0551 41.9886C35.0551 43.0995 34.1583 44 33.052 44H2.00315C0.896841 44 0 43.0995 0 41.9886V2.01143C0 0.900546 0.896841 0 2.00315 0H15.5244C16.6307 0 17.5276 0.900547 17.5276 2.01143V2.38857C17.5276 3.49945 18.4244 4.4 19.5307 4.4H24.2882C25.3945 4.4 26.2913 5.30055 26.2913 6.41143V6.78857C26.2913 7.89945 27.1882 8.8 28.2945 8.8H33.052C34.1583 8.8 35.0551 9.70055 35.0551 10.8114V41.9886ZM26.2913 15.2114C26.2913 14.1005 25.3945 13.2 24.2882 13.2H19.5307C18.4244 13.2 17.5276 12.2995 17.5276 11.1886V10.8114C17.5276 9.70055 16.6307 8.8 15.5244 8.8H10.7669C9.66062 8.8 8.76378 9.70055 8.76378 10.8114V33.1886C8.76378 34.2995 9.66062 35.2 10.7669 35.2H24.2882C25.3945 35.2 26.2913 34.2995 26.2913 33.1886V15.2114Z","M82.6299 41.9886C82.6299 43.0995 83.5268 44 84.6331 44H98.1543C99.2606 44 100.157 43.0995 100.157 41.9886V41.6114C100.157 40.5005 101.054 39.6 102.161 39.6H106.918C108.024 39.6 108.921 38.6995 108.921 37.5886V37.2114C108.921 36.1005 109.818 35.2 110.924 35.2H115.682C116.788 35.2 117.685 34.2995 117.685 33.1886V2.01143C117.685 0.900547 116.788 0 115.682 0H102.161C101.054 0 100.157 0.900547 100.157 2.01143V2.38857C100.157 3.49945 99.2606 4.4 98.1543 4.4H93.3968C92.2905 4.4 91.3937 5.30055 91.3937 6.41143V6.78857C91.3937 7.89945 90.4969 8.8 89.3905 8.8H84.6331C83.5268 8.8 82.6299 9.70055 82.6299 10.8114V41.9886ZM91.3937 15.2114C91.3937 14.1005 92.2905 13.2 93.3968 13.2H98.1543C99.2606 13.2 100.157 12.2995 100.157 11.1886V10.8114C100.157 9.70055 101.054 8.8 102.161 8.8H106.918C108.024 8.8 108.921 9.70055 108.921 10.8114V28.7886C108.921 29.8995 108.024 30.8 106.918 30.8H102.161C101.054 30.8 100.157 31.7005 100.157 32.8114V33.1886C100.157 34.2995 99.2606 35.2 98.1543 35.2H93.3968C92.2905 35.2 91.3937 34.2995 91.3937 33.1886V15.2114Z"];

  const vertexSource = /* glsl */[
    'precision mediump float;',
    'attribute vec3 aPosition;',
    'attribute vec3 aNormal;',
    'attribute float aMaterial;',
    'attribute vec2 aUV;',
    'uniform vec3 uRight, uUp, uEye;',
    'uniform vec2 uScale, uCenter;',
    'varying vec3 vPosition, vNormal;',
    'varying float vMaterial;',
    'varying vec2 vUV;',
    'void main() {',
    '  float z = dot(aPosition, uEye);',
    '  vec2 p = vec2(dot(aPosition,uRight), dot(aPosition,uUp));',
    '  gl_Position = vec4(uCenter + p * uScale / (1.0 - 0.067 * z), -0.32 * z, 1.0);',
    '  vPosition=aPosition; vNormal=aNormal; vMaterial=aMaterial; vUV=aUV;',
    '}'
  ].join('\n');

  const fragmentSource = /* glsl */[
    'precision mediump float;',
    'varying vec3 vPosition, vNormal;',
    'varying float vMaterial;',
    'varying vec2 vUV;',
    'uniform vec3 uRight, uUp, uEye;',
    'uniform sampler2D uMark, uSurfaces;',
    'vec3 studio(vec3 axis) { return normalize(uRight*axis.x + uUp*axis.y + uEye*axis.z); }',
    'float spread(vec3 delta) { return exp2(-760.0*dot(delta,delta)); }',
    'void main() {',
    '  float m = vMaterial;',
    '  vec3 n = normalize(vNormal);',
    '  vec3 key=studio(vec3(-.55,.61,.725));',
    '  vec3 fill=studio(vec3(.74,.03,.69));',
    '  vec3 strip=studio(vec3(.46,.79,-.23));',
    '  float kl=dot(n,key), fl=dot(n,fill), camera=max(0.0,dot(n,uEye));',
    '  float diffuse=smoothstep(-.40,1.0,kl);',
    '  float softSpec=pow(max(0.0,dot(n,normalize(key+uEye))), 16.0);',
    '  float rim=pow(1.0-camera,2.4);',
    '  vec3 c; float alpha=1.0;',
    '  if(m<0.5){',
    '    vec2 uv=vec2(vPosition.x*.5+.5,.5-vPosition.y*.5);',
    '    float logo=smoothstep(.04,.96,texture2D(uMark,uv).a);',
    '    float fine=texture2D(uSurfaces,(vPosition.xy+vPosition.z*vec2(.65,-.31))*2.4).r-.5;',
    '    float mottling=texture2D(uSurfaces,(vPosition.xy+vec2(.16,.33))*.38).r-.5;',
    '    float face=smoothstep(.06,.97,n.z);',
    '    float lower=(1.0-smoothstep(-.027,.145,vPosition.z))*(1.0-max(0.0,n.z));',
    '    vec3 ivory=mix(vec3(.797,.803,.815),vec3(.973,.969,.958),face);',
    '    c=ivory*(.935+.072*diffuse+.024*max(0.0,fl));',
    '    c+=vec3(.024,.022,.018)*softSpec;',
    '    c+=smoothstep(.12,.9,dot(n,strip))*rim*vec3(.053,.056,.059);',
    '    c-=lower*vec3(.063,.054,.047);',
    '    c+=(fine*.021+mottling*.007)*(.66+face*.34);',
    '    vec3 ink=vec3(.550,.738,.911)*(.949+.060*diffuse)+vec3(fine*.008);',
    '    c=mix(c,ink,logo*face);',
    '    vec3 d=vec3(vPosition.xy,vPosition.z-.065);',
    '    float spill=spread(d-vec3(.371,-.929,0.0))+spread(d-vec3(.442,-.897,0.0))+spread(d-vec3(.511,-.860,0.0));',
    '    c+=min(1.0,spill)*vec3(.019,.087,.179)*(1.0-face);',
    '  } else if(m<1.5){',
    '    vec2 p=vPosition.xy+vec2(0.0,.024);',
    '    vec2 oriented=mat2(.991,.134,-.134,.991)*p;',
    '    vec4 pick=texture2D(uSurfaces,oriented*1.72);',
    '    float top=max(0.0,n.z);',
    '    vec3 grainN=normalize(n+vec3((pick.ba-.5)*.65*top,0.0));',
    '    float weaveLight=dot(grainN,key)-kl;',
    '    float fiber=(pick.g-.5);',
    '    float occlusion=exp(-max(0.0,length(vPosition.xy-vec2(.01,-.02))-.992)*24.0);',
    '    vec3 cloth=mix(vec3(.484,.645,.810),vec3(.646,.791,.935),top);',
    '    c=cloth*(.849+.156*diffuse+.035*max(0.0,fl));',
    '    c+=(fiber*.171+weaveLight*.147+(pick.r-.5)*.047)*vec3(.98,.96,.89);',
    '    c-=occlusion*top*vec3(.131,.122,.102);',
    '    c+=vec3(.023,.026,.030)*softSpec*top;',
    '  } else if(m<2.5){',
    '    float glint=pow(max(0.0,dot(n,normalize(key+uEye))),25.0);',
    '    c=mix(vec3(.41,.44,.47),vec3(.79,.82,.85), .28+.27*diffuse+.39*glint);',
    '  } else if(m<3.5){',
    '    c=vec3(.042,.049,.063)+.037*diffuse;',
    '  } else if(m<4.5){',
    '    c=vec3(.27,.29,.30)+.15*diffuse;',
    '  } else if(m<5.5){',
    '    float core=1.0-smoothstep(.25,1.0,length(vUV));',
    '    c=mix(vec3(.61,.849,.99),vec3(.982,.998,1.0),core);',
    '  } else if(m<6.5){',
    '    float well=smoothstep(.28,1.0,length(vUV));',
    '    c=mix(vec3(.50,.54,.56),vec3(.74,.77,.79),well*.62+.09*diffuse);',
    '  } else if(m<7.5){',
    '    float d=length(vUV);',
    '    c=vec3(.47,.755,.998);',
    '    alpha=.41*exp2(-d*d*5.7)*(1.0-smoothstep(.68,1.0,d));',
    '  } else {',
    '    vec2 d=vPosition.xy-vec2(.079,-.083);',
    '    float r=length(d*vec2(.906,.921));',
    '    float near=exp2(-52.0*pow(max(0.0,r-.87),2.0));',
    '    float broad=exp2(-18.0*pow(max(0.0,r-.72),2.0));',
    '    c=vec3(.265,.302,.35);',
    '    alpha=(.19*near+.076*broad)*(1.0-smoothstep(.74,1.0,length(vUV)));',
    '  }',
    '  if(m>1.5 && m<7.5){',
    '    float facing=dot(n,uEye);',
    '    if(facing<=.035) discard;',
    '    alpha*=smoothstep(.035,.14,facing);',
    '  }',
    '  gl_FragColor=vec4(clamp(c,0.0,1.0), alpha);',
    '}'
  ].join('\n');

  function geometry() {
    const data=[];
    const V=(p,n,m,uv=[0,0])=>[...p,...n,m,...uv];
    const tri=(a,b,c)=>{data.push(...a,...b,...c);};
    const segments=112;
    const tapeY=-0.024;
    const profile=(rings,m,centerY=0)=>{
      const ringVertex=(r,j)=>{
        const angle=j/segments*TAU;
        const x=Math.cos(angle), y=Math.sin(angle);
        return V([r[0]*x,centerY+r[0]*y,r[1]],[r[2]*x,r[2]*y,r[3]],m);
      };
      for(let i=1;i<rings.length;i++) {
        for(let j=0;j<segments;j++){
          const a=ringVertex(rings[i-1],j),b=ringVertex(rings[i-1],j+1);
          const c=ringVertex(rings[i],j),d=ringVertex(rings[i],j+1);
          tri(a,b,c);tri(b,d,c);
        }
      }
    };
    const shadow=(x,y,nx,ny)=>V([x,y,-.090],[0,0,1],8,[nx,ny]);
    const a=shadow(-1.61,-1.31,-1,-1), b=shadow(1.61,-1.31,1,-1);
    const c=shadow(-1.61,1.31,-1,1), d=shadow(1.61,1.31,1,1);
    tri(a,b,c);tri(b,d,c);
    const shadowCount=data.length/9;

    // Adhesive tape is a much thinner, slightly oversized woven disk.
    profile([[0,-.074,0,-1],[1.165,-.074,0,-1],[1.196,-.066,.68,-.73],
      [1.209,-.054,1,0],[1.208,-.045,.90,.44],[1.193,-.036,.55,.83],
      [1.162,-.034,0,1],[0,-.034,0,1]],1,tapeY);

    // Satin plastic housing: broad rounded shoulders and shallow edge bevels.
    profile([[0,-.024,0,-1],[.899,-.024,0,-1],[.951,-.024,.30,-.95],
      [.979,-.011,.68,-.73],[.996,.012,.88,-.47],[1.000,.041,1,0],
      [1.000,.078,1,0],[.996,.121,.94,.33],[.978,.159,.84,.54],
      [.947,.187,.63,.78],[.903,.204,.31,.95],[.851,.213,.09,.996],
      [.785,shellTop,0,1],[0,shellTop,0,1]],0);

    const wallRadius=(z)=>{
      if (z<.041)return .996 + (.004*Math.max(0,z-.012)/.029);
      if(z>.078)return 1-(.004*Math.min(.043,z-.078)/.043);
      return 1;
    };
    function sideDisk(theta,z,w,h,m,depth,capsule=false){
      const xy=(u,v)=>{
        const t=theta+u;
        const x=Math.sin(t),y=-Math.cos(t);
        const r=wallRadius(z+v)+depth;
        return V([r*x,r*y,z+v],[x,y,0],m,[u/w,v/h]);
      };
      const mid=xy(0,0);
      const steps=48;
      const shape=(theta)=>{
        const x=Math.cos(theta),y=Math.sin(theta);
        return xy(capsule?(w-h)*Math.sign(x)+h*x:w*x,h*y);
      };
      for(let i=0;i<steps;i++)tri(mid,shape(i*TAU/steps),shape((i+1)*TAU/steps));
    }

    // The recess follows the curved front wall; rim, cavity and inner tongue.
    sideDisk(usbAngle,.061,.101,.027,2,.002,true);
    sideDisk(usbAngle,.061,.087,.019,3,.004,true);
    sideDisk(usbAngle,.057,.048,.0041,4,.006,true);
    for(let i=0;i<ledAngles.length;i++){
      sideDisk(ledAngles[i],.065,.0175,.018,6,.002);
      if(i<3)sideDisk(ledAngles[i],.065,.012,.013,5,.005);
    }
    const opaqueCount=data.length/9-shadowCount;
    for(let i=0;i<3;i++)sideDisk(ledAngles[i],.065,.046,.048,7,.009);
    return { data:new Float32Array(data), shadowCount, opaqueCount };
  }

  let surfacePixels;
  const surfaceSize=512;

  function makeSurfaces() {
    if(surfacePixels)return surfacePixels;
    const size=surfaceSize, count=size*size, yarns=42;
    const fabric=new Float32Array(count);
    const plastic=new Float32Array(count);
    const data=new Uint8Array(count*4);
    let state=0x5d75da1;
    const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};
    const grain=new Float32Array(32*32);
    for(let i=0;i<grain.length;i++)grain[i]=random();
    const lerp=(a,b,t)=>a+(b-a)*t;
    const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
    const smooth=(t)=>t*t*(3-2*t);
    const fr=(t)=>t-Math.floor(t);
    const noise=(x,y)=>{
      const i=Math.floor(x),j=Math.floor(y),a=smooth(fr(x)),b=smooth(fr(y));
      const g=(xx,yy)=>grain[(yy&31)*32+(xx&31)];
      return lerp(lerp(g(i,j),g(i+1,j),a),lerp(g(i,j+1),g(i+1,j+1),a),b)-.5;
    };
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=y*size+x, u=x/size, v=y/size;
      const cloud=noise(u*32,v*32);
      const n=random()-.5;
      plastic[i]=clamp(.5+.50*n+cloud*.35+.10*Math.sin((u+2*v)*TAU*13));
      const s=u*yarns+.07*Math.sin(v*TAU*5)+cloud*.13;
      const t=v*yarns+.10*Math.sin(u*TAU*4)+cloud*.14;
      const row=Math.floor(t),col=Math.floor(s);
      // Slightly irregular over/under twill, with smaller fibres inside each yarn.
      const warpTop=((row-col)&3)<2;
      const arcX=clamp(1.0-Math.pow(Math.abs(fr(s)-.5)*2.02,1.64));
      const arcY=clamp(1.0-Math.pow(Math.abs(fr(t)-.5)*2.06,1.69));
      const yarnX=arcX*(.72+(warpTop?.21:-.04)*(.35+.65*arcY));
      const yarnY=arcY*(.72+(warpTop?-.05:.21)*(.35+.65*arcX));
      const fuzz=.054*Math.sin(TAU*(warpTop?s*3.25:t*3.40)+.16*Math.sin((u+v)*TAU*24));
      fabric[i]=clamp(.15+.71*Math.max(yarnX,yarnY)+fuzz+.112*n+.099*cloud);
    }
    const mask=size-1;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=y*size+x, j=i*4;
      const dx=fabric[y*size+((x+1)&mask)]-fabric[y*size+((x-1)&mask)];
      const dy=fabric[((y+1)&mask)*size+x]-fabric[((y-1)&mask)*size+x];
      data[j]=Math.round(plastic[i]*255);
      data[j+1]=Math.round(fabric[i]*255);
      data[j+2]=Math.round(clamp(.5-dx*1.17)*255);
      data[j+3]=Math.round(clamp(.5-dy*1.17)*255);
    }
    return surfacePixels=data;
  }

  function makeMark() {
    const tex=document.createElement('canvas');
    const size=1024;
    tex.width=tex.height=size;
    const context=tex.getContext('2d');
    context.fillStyle='#fff';
    const scale=1.595*size/256;
    context.translate((size-76.37*scale)/2,(size-95*scale)/2);
    context.scale(scale,scale);
    logoPaths.forEach((value,i)=>{
      context.save();
      if(i===0||i===1||i===6)context.translate(-82.6299,51);
      context.fill(new Path2D(value),'evenodd');
      context.restore();
    });
    return tex;
  }

  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function orient(step){
    const t=Math.max(0,Math.min(3,Number.isFinite(step)?step:0));
    const i=Math.floor(t), a=poses[i],b=poses[Math.min(3,i+1)];
    const linear=t-i;
    const p=linear*linear*(3-2*linear);
    const mix=(k)=>a[k]+(b[k]-a[k])*p;
    const tilt=Math.min(maxTilt,mix('tilt')), az=mix('azimuth'),roll=mix('roll');
    const eye=[Math.sin(tilt)*Math.sin(az),-Math.sin(tilt)*Math.cos(az),Math.cos(tilt)];
    const horizontal=[Math.cos(az),Math.sin(az),0];
    const vertical=cross(eye,horizontal);
    const rc=Math.cos(roll), rs=Math.sin(roll);
    return {
      right:horizontal.map((r,j)=>r*rc+vertical[j]*rs),
      up:vertical.map((u,j)=>u*rc-horizontal[j]*rs),
      eye
    };
  }
  const polar=(theta,r,z)=>[Math.sin(theta)*r,-Math.cos(theta)*r,z];
  const tapeAngle=-1.24;
  const pins=[
    {point:[0,0,shellTop], normal:[0,0,1]},
    {point:polar(ledAngles[1],1.007,.065),normal:polar(ledAngles[1],1,0)},
    {point:polar(usbAngle,1.009,.061),normal:polar(usbAngle,1,0)},
    {point:polar(tapeAngle,1.16,topOfTape),normal:[0,-.4,.6]}
  ];

  window.createDeosSensor = function (canvas) {
    if(!canvas||!canvas.getContext)return null;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,depth:true});
    if(!gl)return null;
    let program, buffer, texture, surfaces;
    try{
      const compile=(type,source)=>{
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
          const failure=gl.getShaderInfoLog(shader);
          gl.deleteShader(shader);throw Error(failure);
        }
        return shader;
      };
      const vs=compile(gl.VERTEX_SHADER,vertexSource), fs=compile(gl.FRAGMENT_SHADER,fragmentSource);
      program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);
      gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const mesh=geometry();
      const all=mesh.data.length/9;
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
      [['aPosition',3,0],['aNormal',3,3],['aMaterial',1,6],['aUV',2,7]].forEach(([name,count,offset])=>{
        const attr=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,count,gl.FLOAT,false,36,offset*4);
      });
      const u={};
      ['uRight','uUp','uEye','uScale','uCenter','uMark','uSurfaces'].forEach(n=>{u[n]=gl.getUniformLocation(program,n);});
      const aniso=gl.getExtension('EXT_texture_filter_anisotropic')
        || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      const finishTexture=(wrapping)=>{
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrapping);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrapping);
        if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        gl.generateMipmap(gl.TEXTURE_2D);
      };
      texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeMark());
      finishTexture(gl.CLAMP_TO_EDGE);gl.uniform1i(u.uMark,0);
      surfaces=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,surfaces);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,surfaceSize,surfaceSize,0,gl.RGBA,gl.UNSIGNED_BYTE,makeSurfaces());
      finishTexture(gl.REPEAT);gl.uniform1i(u.uSurfaces,1);
      gl.clearColor(0,0,0,0);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      let w=1,h=1,radius=1,cx=.5,cy=.5,lastStep=0,released=false;
      function resize(width,height,dpr=window.devicePixelRatio || 1){
        if(released)return;
        w=Math.max(1,width||canvas.clientWidth||1);h=Math.max(1,height||canvas.clientHeight||1);
        dpr=Math.max(1,Math.min(2,dpr||1));
        const wp=Math.round(w*dpr),hp=Math.round(h*dpr);
        if(canvas.width!==wp)canvas.width=wp;
        if(canvas.height!==hp)canvas.height=hp;
        cx=w*.487;cy=h*.493;radius=Math.min(w*.269,h*.395);
        gl.viewport(0,0,wp,hp);return render(lastStep);
      }
      function render(step){
        lastStep=step;
        if(released||gl.isContextLost())return pins.map(()=>({x:cx,y:cy,visible:false}));
        const {right,up,eye}=orient(step);
        gl.useProgram(program);
        gl.uniform3fv(u.uRight,right);gl.uniform3fv(u.uUp,up);gl.uniform3fv(u.uEye,eye);
        gl.uniform2f(u.uScale,2*radius/w,2*radius/h);gl.uniform2f(u.uCenter,2*cx/w-1,1-2*cy/h);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,mesh.shadowCount);
        gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,mesh.shadowCount,mesh.opaqueCount);
        const glowStart=mesh.shadowCount+mesh.opaqueCount;
        gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,glowStart,all-glowStart);gl.depthMask(true);
        return pins.map(({point,normal})=>{
          const perspective=1/(1-.067*dot(point,eye));
          return {x:cx+dot(point,right)*radius*perspective,
            y:cy-dot(point,up)*radius*perspective,
            visible:dot(normal,eye)>.06};
        });
      }
      function dispose(){
        if(released)return;
        released=true;gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteTexture(surfaces);gl.deleteProgram(program);
      }
      resize(canvas.clientWidth,canvas.clientHeight);
      return { resize, render, dispose };
    }catch(error){
      if(buffer)gl.deleteBuffer(buffer);
      if(texture)gl.deleteTexture(texture);
      if(surfaces)gl.deleteTexture(surfaces);
      if(program)gl.deleteProgram(program);
      console.warn('Deos sensor: image fallback',error);
      return null;
    }
  };
})();
