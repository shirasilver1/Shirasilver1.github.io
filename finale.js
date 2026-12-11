(() => {
  const trigger = document.getElementById('show-finale');
  const popup = document.getElementById('routine-video');
  const video = document.getElementById('rust-video');
  let active = false;

  function leave() {
    if (!active) return;
    active = false;
    if (travel?.onArrival === openVideo) travel = null;
    video.pause();
    if (popup.open) popup.close();
    document.body.classList.remove('watching-rust');
    document.getElementById('location').textContent = 'THE VIEWING BENCH';
    trigger.focus();
  }

  function openVideo() {
    if (!active) return;
    popup.showModal();
  }

  trigger.addEventListener('click', () => {
    if (active) return;
    enter();
    keys = {};
    drag = null;
    active = true;
    document.body.classList.add('watching-rust');
    travel = {
      from: {...cam},
      to: {x:0,y:1.34,z:7.1,yaw:0,pitch:-.11},
      start: performance.now(),
      duration: reduced ? 0 : 850,
      onArrival: openVideo
    };
  });

  document.getElementById('routine-exit').addEventListener('click',leave);
  popup.addEventListener('close',leave);
  addEventListener('keydown',event=>{
    if (active && !popup.open && event.key==='Escape') leave();
  });
  window.rustRoutine = {get active(){return active;},leave};
})();
