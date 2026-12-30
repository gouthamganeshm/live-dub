// TinyASR: English speech -> words with their times. A Rust library compiled to WebAssembly (vendor/tinyasr).
const BEAM = 4; // how many readings it keeps in mind
const SPIN = 2000;
const STACK = 1 << 20;

/**
 * plain, threaded: the two builds of the library, as bytes. threads: how many to use; startHelper(message) -> a promise for a
 * started worker running listen-helper.js. Without threads it runs on this thread alone, with the same results.
 */
export async function loadListener({ plain, threaded, model, vad, threads = 1, startHelper }) {
  let memory;
  let helpers = 0;
  const now = () => performance.now() / 1000;
  const bytes = () => new Uint8Array(memory.buffer);
  let lib;

  if (threads > 1 && startHelper) {
    memory = new WebAssembly.Memory({ initial: 1024, maximum: 16384, shared: true });
    const control = new Int32Array(new SharedArrayBuffer(64)); // step, count, next task, helpers done, task, context
    const module = await WebAssembly.compile(threaded);
    let run;
    const parallelFor = (count, task, context) => {
      control[1] = count;
      control[4] = task;
      control[5] = context;
      Atomics.store(control, 2, 0);
      Atomics.store(control, 3, 0);
      Atomics.add(control, 0, 1);
      Atomics.notify(control, 0);
      for (let i; (i = Atomics.add(control, 2, 1)) < count; ) run(task, context, i);
      for (let k = 0, done; (done = Atomics.load(control, 3)) < helpers; k++) if (k > SPIN) Atomics.wait(control, 3, done, 1);
    };
    lib = (await WebAssembly.instantiate(module, { env: { memory, now, parallel_for: parallelFor } })).exports;
    run = lib.tinyasr_web_task;
    await Promise.all(
      Array.from({ length: threads - 1 }, () =>
        startHelper({ module, memory, control, spin: SPIN, top: lib.tinyasr_alloc(STACK) + STACK, tls: lib.tinyasr_alloc(lib.__tls_size.value) }),
      ),
    );
    helpers = threads - 1;
  } else {
    lib = (await WebAssembly.instantiate(plain, { env: { now } })).instance.exports;
    memory = lib.memory;
  }

  const put = (data) => {
    const at = lib.tinyasr_alloc(data.length);
    bytes().set(data, at);
    return at;
  };
  const text = (at) => {
    if (!at) return null;
    const all = bytes();
    let end = at;
    while (all[end]) end++;
    return new TextDecoder().decode(all.slice(at, end));
  };
  const orExplain = (make) => {
    const why = lib.tinyasr_alloc(512);
    bytes()[why] = 0;
    const made = make(why, 512);
    const reason = text(why);
    lib.tinyasr_dealloc(why, 512);
    if (!made) throw new Error(`The listener did not start: ${reason}`);
    return made;
  };

  const [modelAt, vadAt] = [put(model), put(vad)];
  const models = orExplain((why, size) => lib.tinyasr_load(modelAt, model.length, vadAt, vad.length, why, size));
  lib.tinyasr_dealloc(modelAt, model.length);
  lib.tinyasr_dealloc(vadAt, vad.length);
  if (helpers) lib.tinyasr_set_parallel_for(models, lib.tinyasr_web_parallel_for(), 0, helpers + 1);
  const english = put(new TextEncoder().encode('en\0'));

  /** 16 kHz samples from -1 to 1 -> [{ text, start, end }] in seconds. */
  return (samples) => {
    const file = orExplain((why, size) => lib.tinyasr_file_new(models, english, BEAM, why, size));
    const words = [];
    const collect = () => {
      for (let found; (found = lib.tinyasr_file_next(file)); ) words.push(...JSON.parse(text(found)));
    };
    const at = lib.tinyasr_alloc(samples.length * 4);
    new Float32Array(memory.buffer, at, samples.length).set(samples);
    lib.tinyasr_file_push(file, at, samples.length);
    lib.tinyasr_dealloc(at, samples.length * 4);
    collect();
    lib.tinyasr_file_finish(file);
    collect();
    lib.tinyasr_file_free(file);
    return words;
  };
}
