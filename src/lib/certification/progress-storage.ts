type ObjectValue = Record<string, unknown>;
const object = (value:unknown):value is ObjectValue => Boolean(value)&&typeof value==='object'&&!Array.isArray(value);

/** Store identical frozen question content once, without pruning answers or history. */
export function compactProgress(value:unknown):unknown {
  if(!object(value)) return value;
  const pool:unknown[]=[], positions=new Map<string,number>();
  const pack=(run:unknown):unknown=>{
    if(!object(run)||!object(run.questionSnapshots)) return run;
    const {questionSnapshots,...rest}=run;
    const snapshotRefs=Object.fromEntries(Object.entries(questionSnapshots).map(([id,snapshot])=>{
      const key=JSON.stringify(snapshot);
      let position=positions.get(key);
      if(position===undefined){position=pool.length;pool.push(snapshot);positions.set(key,position);}
      return [id,position];
    }));
    return {...rest,snapshotRefs};
  };
  const active=pack(value.active), history=Array.isArray(value.history)?value.history.map(pack):value.history;
  return pool.length ? {...value,active,history,snapshotPool:pool} : value;
}

/** Legacy expanded JSON remains valid. Invalid references must never change scoring. */
export function expandProgress(value:unknown):unknown {
  if(!object(value)||!Array.isArray(value.snapshotPool)) return value;
  const {snapshotPool,...rest}=value;
  const unpack=(run:unknown):unknown=>{
    if(!object(run)||!object(run.snapshotRefs)) return run;
    const {snapshotRefs,...fields}=run;
    const questionSnapshots=Object.fromEntries(Object.entries(snapshotRefs).map(([id,index])=>{
      if(typeof index!=='number'||!Number.isInteger(index)||index<0||index>=snapshotPool.length||!object(snapshotPool[index])) throw new Error('Invalid frozen question snapshot reference');
      return [id,snapshotPool[index]];
    }));
    return {...fields,questionSnapshots};
  };
  return {...rest,active:unpack(rest.active),history:Array.isArray(rest.history)?rest.history.map(unpack):rest.history};
}
