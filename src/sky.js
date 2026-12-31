import * as THREE from 'three'

// 해돋이 → 한낮 → 우주 → 크림슨 햇살
export function createSky() {
  const u = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() }, sun: { value: 0 }, stars: { value: 0 }, rays: { value: 0 }, time: { value: 0 }, rush: { value: 0 }, wind: { value: 0 }, horizon: { value: 0.5 }, aspect: { value: 1 }, center: { value: new THREE.Vector2(0.5, 0.45) } }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 p; uniform vec3 top,bottom; uniform float sun,stars,rays,time,rush,wind,aspect,horizon; uniform vec2 center;
      float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
      void main(){
        vec3 c=mix(bottom,top,smoothstep(horizon-.02,horizon+.42,p.y));
        vec2 a=vec2(aspect,1.);
        float d=length((p-vec2(.76,horizon+.09))*a);
        c=mix(c,vec3(1.,.8,.42),sun*(smoothstep(.34,.0,d)*.5)); c=mix(c,vec3(1.,.9,.66),sun*smoothstep(.062,.058,d));
        vec2 g=p*a*34.,id=floor(g); float r=h(id); vec2 o=fract(g)-.2-.6*vec2(h(id+3.),h(id+7.));
        c+=stars*step(.8,r)*smoothstep(.1,.0,length(o))*(.55+.45*sin(time*2.+r*90.));
        vec2 q=(p-center)*a; float ang=atan(q.y,q.x); float l=length(q);
        float lane=floor((ang+3.1416)*22.),lr=h(vec2(lane,4.)),dash=fract(l*1.1+wind*(.5+lr*.5)+lr*7.),across=abs(fract((ang+3.1416)*22.)-.5);
        c+=rush*step(.45,lr)*smoothstep(.55,1.,dash)*smoothstep(1.,.97,dash)*smoothstep(.32,.05,across)*smoothstep(.16,.5,l)*.55;
        float s=smoothstep(-.06,.06,sin(ang*11.+time*.35));
        c=mix(c,mix(vec3(.86,.12,.2),vec3(1.,.5,.2),smoothstep(.7,.0,l)),s*rays*.62);
        c=mix(c,vec3(1.,.82,.4),rays*smoothstep(.42,.0,l)*.75);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }))
  m.frustumCulled = false; m.renderOrder = -10
  return { mesh: m, u }
}
