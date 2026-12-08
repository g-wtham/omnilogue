import { api } from "@/services/api";
import { useAppStore } from "@/store/useAppStore";
import type { ClaudeSession } from "@/types";
import { getResumeCommand } from "@/utils/providers";
import { parseResumeArgs } from "@/utils/resumeArgs";

/**
 * Opens a new terminal window in `cwd` that resumes `session` with its CLI,
 * using the user's saved resume arguments for the provider. Throws when the
 * session has no resume command or the terminal could not be started.
 */
export async function openResumeInTerminal(
  session: ClaudeSession,
  cwd?: string
): Promise<void> {
  const providerId = session.provider ?? "claude";
  // The bare command: the backend accepts only this exact shape and adds the
  // working directory and extra arguments itself.
  const command = getResumeCommand(
    providerId,
    session.actual_session_id,
    undefined,
    session.entrypoint
  );
  if (!command) {
    throw new Error("Resume command unavailable");
  }

  const rawArgs =
    useAppStore.getState().userMetadata?.settings?.resumeCliArgs?.[providerId] ?? "";
  const { tokens } = parseResumeArgs(rawArgs);

  await api("open_resume_in_terminal", {
    command,
    cwd,
    ...(tokens.length > 0 ? { extraArgs: tokens } : {}),
  });
}
