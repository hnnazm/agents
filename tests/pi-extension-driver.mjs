// Load the Pi subagent extension the way Pi does and call its tool once.
//
// Usage: node pi-extension-driver.mjs <params-json> [abort-after-ms]
// Prints the tool's text, "ERROR: …" when it throws, or "no tool".
import extension from "../settings/pi/extensions/subagent.ts";

const [params, abortAfter] = process.argv.slice(2);
let tool;
extension({ registerTool: (definition) => { tool = definition; } });
if (!tool) {
	console.log("no tool");
	process.exit();
}
const controller = new AbortController();
if (abortAfter) setTimeout(() => controller.abort(), Number(abortAfter));
const ctx = { cwd: process.cwd(), model: { provider: "parent", id: "current/model" } };
try {
	const result = await tool.execute("call-1", JSON.parse(params), controller.signal, undefined, ctx);
	console.log(result.content[0].text);
} catch (error) {
	console.log(`ERROR: ${error.message}`);
}
