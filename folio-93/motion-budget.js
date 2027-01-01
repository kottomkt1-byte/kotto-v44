// A canvas owns its own cost history. Measure time to the next paint callback,
// never the interval between wheel ticks (a slow drag can have long gaps).
const budgets=new WeakMap();
export function motionBudget(gl,moving,full,travel,minimum){
  let state=budgets.get(gl);
  if(!state){
    const software=softwareRenderer(gl);
    state={tier:software?2:0,slow:0,probe:0};
    budgets.set(gl,state);
  }
  if(!moving){
    if(state.probe)cancelAnimationFrame(state.probe);
    state.slow=state.probe=0;
    return full;
  }
  // Step down only after sustained pressure. Keep the same tier between
  // adjacent gestures so a reversal cannot continually reallocate textures.
  if(state.tier<2&&!state.probe){
    const start=performance.now();
    state.probe=requestAnimationFrame(()=>{
      state.probe=0;
      const ms=performance.now()-start;
      if(document.hidden||ms>500)return;
      state.slow=ms>22?state.slow+(ms>48?2:1):Math.max(0,state.slow-1);
      if(state.slow>=4){state.tier++;state.slow=0}
    });
  }
  return state.tier===0?travel:state.tier===1?Math.round(Math.sqrt(travel*minimum)):minimum;
}

export function softwareRenderer(gl){
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  return !!ext&&/swiftshader|llvmpipe|basic render|software rasterizer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
}
