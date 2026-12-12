const assert=require('node:assert/strict');
const R=require('../tier-rules.js');
function r(id,s,lane){return {...R.create(1,'squirrels'),id,s,lane,squirrelRide:3.3};}
const self=r(0,51,0),left=r(1,55,-1.7),right=r(2,55,1.7);
const nums=[];
const scan=R.createSquirrelLook();
for(let i=0;i<100;i++){
 self.squirrelRide=R.squirrelRide-.04*i;
 nums.push(scan(self,[],i*.04).yaw);
}
assert(Math.min(...nums)<-.55&&Math.max(...nums)>.55,'squirrel scans both sides');
const reduced=R.createSquirrelLook();
assert.deepEqual(reduced(self,[],1,true),{yaw:0,head:0});
const aim=R.createSquirrelLook();
const turn=(t,group)=>{let look;for(let i=0;i<12;i++)look=aim(self,group,t+i/35);return look;};
assert(turn(5,[left]).yaw>.15);
assert(turn(5.5,[right]).yaw<-.15);
self.nutTime=.44;self.nutTarget=1;self.nutLane=-1.7;
const before=JSON.stringify(self);
assert(turn(6,[right,left]).yaw>.15,'locked target wins over the preview');
left.lane=1.6;
assert(turn(6.5,[right,left]).yaw>.15,'orientation retains authoritative aim point');
assert.equal(JSON.stringify(self),before,'visual calculations leave race state untouched');
const wrong=R.createSquirrelLook();
self.nutTime=0;
assert.deepEqual(wrong(self,[{...left,done:true},{...right,ghost:true},r(5,46,-1.4)],8,true),{yaw:0,head:0});
console.log('Squirrel looks both ways, aims at the locked throw and respects reduced motion.');
