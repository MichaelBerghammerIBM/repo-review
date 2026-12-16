import type { Sandbox } from "@vercel/sandbox"

export type PackageManagerCommands = {
  name: "pnpm" | "npm" | "yarn"
  install: { cmd: string; args: string[]; cwd: string }
  test: { cmd: string; args: string[]; cwd: string }
}

export async function detectPackageManager(sandbox: Sandbox, repoDir = "repo"): Promise<PackageManagerCommands> {
  const checks: Array<{ file: string; commands: PackageManagerCommands }> = [
    {
      file: "pnpm-lock.yaml",
      commands: {
        name: "pnpm",
        install: { cmd: "pnpm", args: ["install"], cwd: repoDir },
        test: { cmd: "pnpm", args: ["test"], cwd: repoDir },
      },
    },
    {
      file: "yarn.lock",
      commands: {
        name: "yarn",
        // The default Sandbox image has no yarn binary, so Corepack runs it
        install: { cmd: "corepack", args: ["yarn", "install"], cwd: repoDir },
        test: { cmd: "corepack", args: ["yarn", "test"], cwd: repoDir },
      },
    },
    {
      file: "package-lock.json",
      commands: {
        name: "npm",
        install: { cmd: "npm", args: ["install"], cwd: repoDir },
        test: { cmd: "npm", args: ["test"], cwd: repoDir },
      },
    },
  ]

  for (const { file, commands } of checks) {
    if (await sandbox.fs.exists(`${repoDir}/${file}`)) {
      return commands
    }
  }

  return {
    name: "npm",
    install: { cmd: "npm", args: ["install"], cwd: repoDir },
    test: { cmd: "npm", args: ["test"], cwd: repoDir },
  }
}
