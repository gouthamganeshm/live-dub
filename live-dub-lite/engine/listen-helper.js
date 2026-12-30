// A helper thread of the listener: the same module on the shared memory. It runs its share of every step.
onmessage = async ({ data: { module, memory, control, top, tls, spin } }) => {
  const env = { memory, now: () => performance.now() / 1000, parallel_for: () => { throw new Error('a step inside a step'); } };
  const lib = (await WebAssembly.instantiate(module, { env })).exports;
  lib.__stack_pointer.value = top;
  lib.__wasm_init_tls(tls);
  postMessage('started');
  for (let seen = 0; ; ) {
    for (let k = 0; Atomics.load(control, 0) === seen; k++) if (k > spin) Atomics.wait(control, 0, seen);
    seen = Atomics.load(control, 0);
    const [, count, , , task, context] = control;
    for (let i; (i = Atomics.add(control, 2, 1)) < count; ) lib.tinyasr_web_task(task, context, i);
    Atomics.add(control, 3, 1);
    Atomics.notify(control, 3);
  }
};
