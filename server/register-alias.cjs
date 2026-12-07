const Module = require('module');
const path = require('path');

// nest build 会把 @/ 收成相对路径。node:test 用的 tsc 不会，所以只在这条测试命令里加载。
if (!Module.__familytreeAlias) {
  Module.__familytreeAlias = true;
  const serverRoot = __dirname;
  const original = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, isMain, options) {
    if (typeof request === 'string' && request.startsWith('@/')) {
      const parentFile = parent?.filename ?? '';
      const inSpec = parentFile.includes(`${path.sep}dist-test${path.sep}`);
      const base = path.join(serverRoot, inSpec ? 'dist-test/src' : 'dist');
      return original.call(this, path.join(base, request.slice(2)), parent, isMain, options);
    }
    return original.call(this, request, parent, isMain, options);
  };
}
