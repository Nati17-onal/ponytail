// OpenCode 2 loads this file automatically from .opencode/plugins/ and does not
// read dejen.mjs next to it, so keep the one-line entry here. npm consumers
// never see it: package.json main/exports still point at dejen.mjs.
export { default } from './dejen.mjs'
