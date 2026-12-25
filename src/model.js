import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { metals, colors } from './game.js'

// Dimension along the local Y axis. Shared collars keep all the modules interchangeable.
export const ranges = [
  [0, 10],
  [7.3, 10],
  [1.35, 5.48],
  [0, 1.35],
  [5.48, 7.3],
]
const vertexShader = `
varying vec3 n, p, axis;
void main(){
  n=normalMatrix*normal;
  axis=normalMatrix*vec3(0.,1.,0.);
  p=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying vec3 n, p, axis;
uniform vec3 tint, glow;
uniform float metal, on;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float lobe(float a,float b,float w){
  float t=(a-b)/w;
  return exp(-t*t);
}
void main(){
  if(metal>1.5){
    gl_FragColor=vec4(glow*(.36+on*.64)+on*.39,1.);
    return;
  }
  vec3 N=normalize(n);
  vec3 A=normalize(axis);
  vec3 X=normalize(cross(A,vec3(0,0,1)));
  float y=p.y;
  float wear=hash(floor(vec2(y*387.,(p.x+p.z)*23.)))-.5;
  float grain=hash(floor(370.*(p.xy+p.z*vec2(.31,.43))))-.5;
  float scratch=0.052*grain+.07*wear;
  float u=dot(N,X)+scratch*.16;
  float face=abs(dot(N,A));
  float rim=1.-abs(N.z);
  // Long studio reflections across the turned metal, broken up by the brushing.
  vec3 sky=vec3(.29,.34,.42);
  sky+=vec3(.65,.75,.9)*lobe(u,-.87,.08);
  sky+=vec3(.58,.57,.53)*lobe(u,-.39,.38);
  sky+=vec3(.49,.51,.55)*lobe(u,-.42,.112);
  sky+=vec3(.93,.87,.79)*lobe(u,-.23,.032)*(.4+.3*sin(y*1.5));
  sky-=vec3(.21,.23,.26)*lobe(u,.31,.32);
  sky+=vec3(.38,.39,.39)*lobe(u,.64,.128);
  sky+=vec3(.67,.54,.39)*lobe(u,.86,.031);
  sky+=vec3(.21,.28,.39)*lobe(u,.95,.07);
  sky*=.84+.13*sin(y*1.32+u*3.)+.105*cos(y*3.-u*4.);
  vec3 reflection=reflect(vec3(0,0,-1),N);
  float card=dot(reflection,normalize(-X*.5+A*.62+vec3(0,0,1)));
  sky+=pow(max(card,0.),22.)*vec3(1.,.95,.83);
  sky=mix(sky,vec3(.18,.21,.27)+max(0.,N.y)*.65+max(0.,N.z)*.3,face*face);
  sky*=1.-.55*max(-dot(N,A),0.);
  float r=length(p.xz);
  float occlusion=clamp(.24+r*1.05,.46,1.)*(.92+.08*smoothstep(.0,.08,abs(fract(y*3.)-.5)));
  vec3 col=tint*(sky+scratch)*occlusion+scratch*.53;
  col+=pow(rim,3.)*vec3(.2,.3,.43);
  col+=vec3(.11,.12,.16)*pow(max(0.,N.y),4.);
  col+=metal*.3*max(vec3(0.),sky-.82);
  col+=glow*on*(.08+.74*max(0.,dot(N,A))+.12*rim)*exp(-abs(y-10.)*1.85);
  gl_FragColor=vec4(col,1.);
}`

// Meshes are combined by material, keeping draws low even on a mobile GPU.
export function makeHilt(build, only = -1) {
  const [crystal, emitter, grip, pommel, finish] = build
  const group = new T.Group()
  const buckets = new Map()
  const [steel, brass, dark] = metals[finish]
  const black = '#13161c',
    rubber = '#22252b',
    leather = '#81442a',
    edge = '#8d98a9',
    led = 'led'
  function add(g, material, pos = [0, 0, 0], ry = 0, rx = 0, rz = 0) {
    g.rotateZ(rz)
      .rotateX(rx)
      .translate(...pos)
      .rotateY(ry)
    if (!buckets.has(material)) buckets.set(material, [])
    const flat = g.index ? g.toNonIndexed() : g
    flat.deleteAttribute('uv')
    buckets.get(material).push(flat)
  }
  const tau = Math.PI * 2
  function tube(bottom, top, r1, r2, mat, bevel = 0.012, arc = tau, angle = 0, slope = 0) {
    const b = Math.min(bevel, (top - bottom) * 0.4)
    const points = [
      [0.0001, bottom],
      [r1 - b, bottom],
      [r1 - b, bottom],
      [r1, bottom + b],
      [r1, bottom + b],
      [r2, top - b],
      [r2, top - b],
      [r2 - b, top],
      [r2 - b, top],
      [0.0001, top],
    ]
    const g = new T.LatheGeometry(
      points.map(([x, y]) => new T.Vector2(x, y)),
      Math.max(4, Math.ceil((64 * arc) / tau)),
      angle - arc / 2,
      arc
    )
    if (slope) {
      const attr = g.attributes.position
      for (let i = 0; i < attr.count; i++) {
        attr.setY(
          i,
          attr.getY(i) +
            slope * attr.getX(i) * (bottom > 9 ? 1 : (attr.getY(i) - bottom) / (top - bottom))
        )
      }
    }
    add(g, mat)
  }
  function ring(y, h, r, m, b, arc, angle) {
    tube(y, y + h, r, r, m, b, arc, angle)
  }
  function around(count, callback, offset = 0) {
    for (let i = 0; i < count; i++) callback((tau * i) / count + offset, i)
  }
  function plaque(y, r, w, h, d, m, a = 0, round = 0.025) {
    add(new RoundedBoxGeometry(w, h, d, 1, round), m, [0, y, r], a)
  }
  function stud(y, r, w, d, m, a) {
    add(new T.CylinderGeometry(w, w, d, 36), m, [0, y, r], a, Math.PI / 2)
  }
  function screw(y, r, a) {
    stud(y, r, 0.045, 0.02, black, a)
    stud(y, r + 0.012, 0.033, 0.016, edge, a)
    plaque(y, r + 0.021, 0.055, 0.009, 0.006, black, a, 0)
  }
  function stripes(start, count, gap, r, h, mat) {
    for (let i = 0; i < count; i++) ring(start + i * gap, h, r, mat)
  }

  if (only < 0 || only === 3) {
    ring(0.09, 1.27, 0.514, black)
    ring(1.14, 0.2, 0.63, steel, 0.033)
    ring(1.28, 0.072, 0.65, brass)
    ring(1.06, 0.062, 0.61, dark)
    if (pommel === 0) {
      tube(0.035, 0.22, 0.46, 0.647, steel, 0.035)
      ring(0.21, 0.16, 0.657, steel, 0.035)
      ring(0.39, 0.055, 0.656, brass)
      ring(0.45, 0.55, 0.55, dark)
      around(
        16,
        (a) => {
          ring(0.48, 0.516, 0.657, steel, 0.03, 0.277, a)
          screw(0.75, 0.655, a)
        },
        0.1
      )
      ring(0.98, 0.075, 0.661, brass)
    } else if (pommel === 1) {
      tube(0, 0.35, 0.29, 0.62, brass, 0.05)
      tube(0.33, 0.56, 0.62, 0.65, steel)
      stripes(0.56, 3, 0.165, 0.67, 0.085, steel)
    } else if (pommel === 2) {
      tube(0.02, 0.99, 0.3, 0.612, dark)
      stripes(0.18, 5, 0.164, 0.523, 0.05, brass)
      ring(0.94, 0.1, 0.633, steel)
    } else if (pommel === 3) {
      ring(0.045, 0.97, 0.56, brass)
      around(8, (a) => {
        ring(0.01, 0.9, 0.688, steel, 0.055, 0.51, a)
        plaque(0.51, 0.68, 0.12, 0.39, 0.05, dark, a)
      })
    } else if (pommel === 4) {
      stripes(0.01, 7, 0.149, 0.64, 0.089, steel)
      ring(0.45, 0.25, 0.67, brass, 0.03)
    } else {
      ring(0.015, 0.16, 0.64, brass)
      ring(0.26, 0.64, 0.55, led)
      around(6, (a) => ring(0.2, 0.77, 0.625, steel, 0.035, 0.67, a))
      stripes(0.92, 2, 0.07, 0.63, 0.055, brass)
    }
  }
  if (only < 0 || only === 2) {
    ring(1.35, 4.14, 0.525, black)
    if (grip === 0) {
      ring(1.37, 4.1, 0.55, rubber)
      for (let i = 0; i < 14; i++) {
        const y = 1.41 + i * 0.285
        ring(y, 0.222, 0.587, i % 2 ? rubber : '#282c32', 0.033)
        ring(y + 0.223, 0.019, 0.555, edge, 0.003)
      }
      around(
        5,
        (a) => {
          plaque(3.38, 0.575, 0.105, 3.8, 0.055, dark, a)
          plaque(3.38, 0.606, 0.027, 3.55, 0.008, edge, a, 0.003)
        },
        0.74
      )
      stripes(1.397, 2, 0.075, 0.605, 0.04, steel)
      stripes(5.26, 2, 0.075, 0.605, 0.04, steel)
    } else if (grip === 1 || grip === 4) {
      ring(1.36, 4.12, 0.562, grip === 1 ? steel : dark)
      around(grip === 1 ? 9 : 6, (a) => {
        plaque(3.398, 0.552, grip === 1 ? 0.2 : 0.423, 3.85, 0.118, grip === 1 ? black : rubber, a, 0.05)
        if (grip === 4) plaque(3.44, 0.613, 0.049, 2.7, 0.009, brass, a)
        else {
          screw(1.72, 0.61, a)
          screw(5.09, 0.61, a)
        }
      })
      if (grip === 4) stripes(3.1, 3, 0.22, 0.655, 0.15, dark)
    } else if (grip === 3) {
      for (let i = 0; i < 3; i++) {
        ring(1.46 + i * 1.34, 1.07, 0.6, steel, 0.04)
        stripes(2.56 + i * 1.34, 3, 0.078, 0.587, 0.035, brass)
      }
    } else {
      ring(1.4, 4, 0.573, grip === 2 ? leather : steel)
      for (let i = 0; i < 13; i++) {
        const g = new T.CylinderGeometry(0.599, 0.599, 0.275, 80)
        const a = g.attributes.position
        for (let v = 0; v < a.count; v++) a.setY(v, a.getY(v) + a.getX(v) * 0.23)
        add(g, grip === 2 ? (i % 2 ? leather : '#643322') : i % 3 ? dark : brass, [
          0,
          1.62 + i * 0.293,
          0,
        ])
      }
      stripes(1.35, 2, 0.14, 0.625, 0.135, steel)
      stripes(5.18, 2, 0.14, 0.625, 0.135, steel)
    }
    ring(5.397, 0.084, 0.625, brass)
  }
  if (only < 0 || only === 4) {
    ring(5.47, 1.88, 0.55, black)
    ring(5.48, 0.126, 0.657, steel, 0.024)
    ring(5.62, 0.043, 0.639, brass)
    ring(5.68, 1.43, 0.606, steel, 0.024)
    stripes(5.786, 2, 0.07, 0.609, 0.026, dark)
    ring(7.127, 0.106, 0.65, brass)
    ring(7.24, 0.058, 0.642, dark)
    around(6, (a) => screw(6.962, 0.608, a), 0.08)
    around(
      2,
      (a) => {
        plaque(6.415, 0.591, 0.405, 0.882, 0.109, black, a, 0.059)
        plaque(6.415, 0.647, 0.342, 0.82, 0.055, brass, a, 0.047)
        plaque(6.412, 0.678, 0.29, 0.74, 0.02, dark, a, 0.01)
        stud(6.56, 0.705, 0.177, 0.084, black, a)
        stud(6.56, 0.753, 0.145, 0.045, brass, a)
        stud(6.56, 0.776, 0.112, 0.026, led, a)
        for (let i = 0; i < 3; i++)
          plaque(6.115 + i * 0.081, 0.699, 0.174, 0.031, 0.013, i === 2 ? led : steel, a, 0.005)
      },
      -0.16
    )
    around(
      2,
      (a) => {
        stud(6.26, 0.627, 0.133, 0.125, brass, a)
        stud(6.26, 0.702, 0.096, 0.035, black, a)
        stud(6.26, 0.724, 0.07, 0.034, '#c43320', a)
        doubleSlot(a)
      },
      1.35
    )
    function doubleSlot(a) {
      for (let i = 0; i < 2; i++) plaque(6.59, 0.608, 0.056, 0.235, 0.018, rubber, a + 0.33 * i)
    }
  }
  if (only < 0 || only === 1) {
    ring(7.29, 1.9, 0.45, black)
    ring(7.3, 0.14, 0.68, steel, 0.022)
    stripes(7.47, 4, 0.121, 0.585, 0.073, emitter === 3 ? dark : brass)
    ring(7.96, 0.14, 0.635, steel, 0.015)
    tube(8.13, 8.35, 0.61, 0.697, steel)
    ring(8.35, 0.067, 0.69, brass)
    ring(8.39, 1.43, 0.509, dark)
    stripes(8.55, 7, 0.16, 0.54, 0.043, brass)
    ring(9.68, 0.22, 0.479, black)
    ring(9.887, 0.113, 0.405, steel)
    if (emitter === 0) {
      ring(8.46, 0.92, 0.598, black)
      around(
        2,
        (a) => {
          tube(8.46, 9.689, 0.696, 0.69, steel, 0.023, 2.53, a, -0.53)
          tube(9.62, 9.71, 0.69, 0.702, brass, 0.01, 2.53, a, -0.53)
          for (let i = -1; i <= 1; i++) {
            const angle = a + i * 0.247
            plaque(8.898, 0.689, 0.084, 0.55, 0.017, black, angle, 0.008)
            plaque(8.928, 0.699, 0.037, 0.394, 0.006, led, angle, 0.003)
          }
          screw(8.66, 0.698, a - 0.665)
          screw(8.66, 0.698, a + 0.665)
        },
        0.16
      )
    } else if (emitter === 1) {
      tube(8.42, 9.2, 0.51, 0.41, brass)
      ring(9.12, 0.15, 0.69, brass)
      ring(9.31, 0.24, 0.782, steel, 0.047)
      ring(9.59, 0.18, 0.685, steel)
      ring(9.83, 0.129, 0.56, brass)
    } else if (emitter === 2) {
      around(3, (a) => {
        tube(8.44, 10.07, 0.707, 0.54, steel, 0.027, 0.75, a)
        plaque(8.88, 0.677, 0.087, 0.59, 0.041, brass, a)
      })
    } else if (emitter === 3) {
      tube(8.44, 9.66, 0.72, 0.76, steel, 0.04)
      around(18, (a) => plaque(9.1, 0.741, 0.131, 0.432, 0.035, dark, a))
      ring(9.53, 0.16, 0.797, brass, 0.03)
      ring(9.72, 0.13, 0.69, dark)
    } else if (emitter === 4) {
      ring(8.5, 0.293, 0.716, dark)
      ring(8.82, 0.77, 0.525, led)
      around(5, (a) => ring(8.66, 1.14, 0.603, black, 0.03, 0.29, a))
      ring(9.56, 0.3, 0.696, steel)
    } else {
      around(8, (a) => {
        tube(8.54, 10, 0.74, 0.46, steel, 0.038, 0.39, a)
        plaque(8.64, 0.728, 0.119, 0.23, 0.045, brass, a)
      })
      ring(8.44, 1.27, 0.49, led)
    }
  }
  for (const [color, geos] of buckets) {
    const material = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      uniforms: {
        tint: { value: new T.Color(color === led ? 'white' : color).convertLinearToSRGB() },
        glow: { value: new T.Color(colors[crystal]).convertLinearToSRGB() },
        metal: { value: color === led ? 2 : color === black || color === rubber ? 0 : 1 },
        on: { value: 1 },
      },
    })
    group.add(new T.Mesh(mergeGeometries(geos), material))
    geos.forEach((g) => g.dispose())
  }
  return group
}

export function dispose(group) {
  for (const m of group.children) {
    m.geometry.dispose()
    m.material.dispose()
  }
  group.removeFromParent()
}
