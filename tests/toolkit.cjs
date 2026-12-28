// Run with node tests/toolkit.cjs. The shipped renderer and this check share the same model.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const source = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8')
const host = { window:{} }
vm.runInNewContext(source('content.js'),host)
const skills = host.window.PORTFOLIO.skills.items

async function verify() {
  const data = Buffer.from(source('toolkit/model.js')).toString('base64')
  const {default:M} = await import('data:text/javascript;base64,'+data)
  const {sin,cos,PI,sqrt,abs} = Math
  const close = (x,y,tolerance=1e-8) => assert.ok(abs(x-y)<tolerance, x+' vs '+y)
  assert.deepEqual(Array.from(skills,group=>group.tools.length),[7,9,6,8,6])
  assert.deepEqual(M.rows.map(row=>row[0]),[156,196,236,278,324,369,414,462,508,556,605,655,705])
  assert.equal(new Set(M.tech).size,26)
  assert.equal(M.count(393/60),0)
  assert.equal(M.count(394/60),1)
  assert.equal(M.count(533/60),20)
  assert.equal(M.count(534/60),21)
  close(M.comet(1).x,340)
  close(M.comet(1).y,86)
  const opening = M.points.map(p=>M.camera(0)(...p))
  for (const [name,x,y] of [['Python',1455,517.95],['HTML',1111.04,542.39],
                            ['Docker',1317.40,732.53],['JavaScript',1677.39,610.90]]) {
    const a = opening[M.tech.indexOf(name)]
    close(1352+a.x,x,.005)
    close(558+a.y,y,.005)
  }
  // Separate matrix product and projection check, including the cycle boundary.
  const product = (matrix,v) => matrix.map(row=>row.reduce((total,n,i)=>total+n*v[i],0))
  for(let frame=0;frame<=1440;frame++){
    const t=frame/60, angle=frame*PI/720
    const yaw=angle-.41,pitch=-.02-.07*cos(angle)-.1*sin(angle)+.4*cos(2*angle)-.5*sin(2*angle)
    const roll=-.28+.057*sin(2*angle)
    const Y=[[cos(yaw),0,sin(yaw)],[0,1,0],[-sin(yaw),0,cos(yaw)]]
    const X=[[1,0,0],[0,cos(pitch),-sin(pitch)],[0,sin(pitch),cos(pitch)]]
    const Z=[[cos(roll),-sin(roll),0],[sin(roll),cos(roll),0],[0,0,1]]
    const list=M.badges(M.camera(t))
    assert.equal(new Set(list.map(p=>p.i)).size,26)
    let prev=-Infinity
    for(const badge of list){
      const i=badge.i,y=(2*i+1)/26-1,r=sqrt(1-y*y),a=i*PI*(3-sqrt(5))
      const [x0,y0,z0]=product(Z,product(X,product(Y,[r*sin(a),y,r*cos(a)])))
      const scale=348.66*sqrt(7.1**2-1)/(7.1-z0)
      close(badge.x,scale*x0)
      close(badge.y,scale*y0)
      close(badge.d,(7.1*z0-1)/(7.1-z0))
      assert.ok(prev<=badge.d)
      prev=badge.d
      if(badge.d<0)assert.equal(badge.label,0)
      if(frame===1440){
        close(badge.x,opening[i].x)
        close(badge.y,opening[i].y)
      }
    }
    if(t>=8)for(const [y] of M.rows)assert.equal(M.phase(t,y).mix,1)
    if(t>=8.9)assert.equal(M.count(t),M.expression.length)
  }
  console.log('Toolkit passed. 36 entries, 13 rows, 37,440 badge projections and 24 s closure.')
}
verify().catch(error=>{console.error(error);process.exitCode=1})
