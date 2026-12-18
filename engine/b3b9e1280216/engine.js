// Starts the .NET engine once and exposes TaskDo.Web.Interop to the page. A plain module, outside the bundle.
import { dotnet } from "./_framework/dotnet.js";

window.taskdoEngine = (async () => {
  const runtime = await dotnet.create();
  const exports = await runtime.getAssemblyExports(runtime.getConfig().mainAssemblyName);
  return exports.TaskDo.Web.Interop;
})();
window.dispatchEvent(new Event("taskdo-engine"));
