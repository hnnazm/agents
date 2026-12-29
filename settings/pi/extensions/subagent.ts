/**
 * Gives Pi, which has no built-in subagents, a `subagent` tool backed by the
 * tmux-subagents skill's launcher. All process handling lives in the launcher.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const AGENT_DIR = process.env.PI_CODING_AGENT_DIR ?? join(homedir(), ".pi", "agent");
const LAUNCHER = join(AGENT_DIR, "skills", "tmux-subagents", "scripts", "subagent");
const MAX_ANSWER_CHARS = 50_000;

interface SubagentParams {
	task: string;
	name?: string;
	agent?: "pi" | "claude" | "codex" | "opencode";
	model?: string;
	cwd?: string;
	write?: boolean;
	timeout?: number;
}

interface Output {
	code: number;
	stdout: string;
	stderr: string;
}

function launcher(args: string[], input = ""): Promise<Output> {
	return new Promise((done, fail) => {
		const child = spawn(LAUNCHER, args, { stdio: "pipe" });
		let stdout = "";
		let stderr = "";
		child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
		child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
		child.on("error", fail);
		child.on("close", (code) => done({ code: code ?? 1, stdout, stderr }));
		// The launcher may reject its arguments and exit without reading the task.
		child.stdin.on("error", () => {});
		child.stdin.end(input);
	});
}

export default function (pi: ExtensionAPI) {
	const isChild = Number(process.env.SUBAGENT_DEPTH ?? 0) > 0;
	if (isChild || !existsSync(LAUNCHER)) return;

	pi.registerTool({
		name: "subagent",
		label: "Subagent",
		description:
			"Run one task in a separate agent with an empty context, in its own tmux window, and return its final answer. Call it several times in one turn to run up to 6 in parallel. Answers over 50,000 characters are cut.",
		promptSnippet: "Delegate a self-contained task to a separate agent in a tmux window",
		promptGuidelines: [
			"Use subagent when a task splits into independent pieces, needs an independent review, or needs a side investigation that would flood the context; do small tasks yourself.",
			"Give subagent a task that stands alone: the child sees nothing of this conversation and cannot ask questions.",
			"Never let two subagent calls with write enabled share a working tree.",
		],
		parameters: {
			type: "object",
			properties: {
				task: { type: "string", description: "Goal, starting paths, what is out of scope, and the shape of the answer" },
				name: { type: "string", description: "Short name for the tmux window" },
				agent: { type: "string", enum: ["pi", "claude", "codex", "opencode"], description: "Agent CLI to run; default pi" },
				model: { type: "string", description: "Model name as that CLI spells it; default is the current model for pi" },
				cwd: { type: "string", description: "Working directory; default is the current one" },
				write: {
					type: "boolean",
					description: "Allow editing files and running commands without confirmation; default is read-only",
				},
				timeout: { type: "integer", minimum: 1, description: "Seconds before the child is killed; default 1800" },
			},
			required: ["task"],
			additionalProperties: false,
		},

		async execute(_toolCallId, input, signal, onUpdate, ctx) {
			const params = input as SubagentParams;
			const agent = params.agent ?? "pi";
			const model = params.model ?? (agent === "pi" && ctx.model ? `${ctx.model.provider}/${ctx.model.id}` : undefined);
			const args = ["spawn", "--agent", agent, "--cwd", resolve(ctx.cwd, params.cwd ?? ".")];
			if (params.name) args.push("--name", params.name);
			if (model) args.push("--model", model);
			if (params.write) args.push("--write");
			if (params.timeout) args.push("--timeout", String(params.timeout));

			const spawned = await launcher(args, params.task);
			if (spawned.code !== 0) throw new Error(spawned.stderr.trim());
			const id = spawned.stdout.trim();
			onUpdate?.({ content: [{ type: "text", text: `Running in tmux window ${id}` }], details: { id } });

			const stop = () => void launcher(["stop", id]);
			signal?.addEventListener("abort", stop, { once: true });
			if (signal?.aborted) stop();
			await launcher(["wait", id]);
			signal?.removeEventListener("abort", stop);

			const result = await launcher(["result", id]);
			if (result.code !== 0) throw new Error(`${result.stderr.trim()}\n\n${result.stdout.trim()}`.trim());
			let text = result.stdout.trim();
			if (text.length > MAX_ANSWER_CHARS) {
				text = `${text.slice(0, MAX_ANSWER_CHARS)}\n\n[Answer cut. Full text: ${LAUNCHER} result ${id}]`;
			} else {
				await launcher(["clean", id]);
			}
			return { content: [{ type: "text", text }], details: { id } };
		},
	});
}
