// ONNX Runtime: runs the models on the processor or on the graphics chip, from this folder. Nothing is fetched from elsewhere.
import * as ort from '../vendor/onnxruntime/ort.jspi.min.mjs';

export const { Tensor } = ort;

export function setUp({ threads, wasmBinary }) {
  ort.env.logLevel = 'error';
  ort.env.wasm.numThreads = threads;
  if (wasmBinary) ort.env.wasm.wasmBinary = wasmBinary;
  else ort.env.wasm.wasmPaths = new URL('../vendor/onnxruntime/', import.meta.url).href;
}

/** weights: { name: bytes } for a model that keeps them in a file of their own. */
export const open = (model, { weights = {}, graphics = false } = {}) =>
  ort.InferenceSession.create(model, {
    executionProviders: graphics ? ['webgpu', 'wasm'] : ['wasm'],
    graphOptimizationLevel: 'all',
    logSeverityLevel: 3, // errors only: Chrome lists every remark of the runtime as an error of the extension
    externalData: Object.entries(weights).map(([path, data]) => ({ path, data })),
  });

export const integers = (values, dims) => new Tensor('int64', BigInt64Array.from(values, BigInt), dims);
export const floats = (values, dims) => new Tensor('float32', values, dims);
