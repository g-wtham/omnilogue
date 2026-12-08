import { useState } from "react";
import { SquareTerminal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import type { ClaudeProject, ClaudeSession } from "@/types";
import { isProjectPathUnavailable } from "@/utils/pathUtils";
import { openResumeInTerminal } from "@/utils/openResumeInTerminal";
import { supportsResumeCommandForSession } from "@/utils/providers";
import { isPromptHistorySession } from "@/utils/promptHistory";

interface OpenInTerminalButtonProps {
  project: ClaudeProject | null;
  session: ClaudeSession;
}

/**
 * Top-bar button: resumes the open session in a new terminal window, in the
 * session's project folder. Hidden when the session cannot be resumed.
 */
export const OpenInTerminalButton = ({ project, session }: OpenInTerminalButtonProps) => {
  const { t } = useTranslation();
  const [isOpening, setIsOpening] = useState(false);
  const providerId = session.provider ?? project?.provider ?? "claude";

  if (
    isPromptHistorySession(session) ||
    isProjectPathUnavailable(project) ||
    !supportsResumeCommandForSession(providerId, session.entrypoint)
  ) {
    return null;
  }

  const label = t("session.openInTerminal", "Open in Terminal");

  const handleClick = async () => {
    setIsOpening(true);
    try {
      await openResumeInTerminal(session, project?.actual_path || undefined);
      toast.success(t("session.openedInTerminal", "Opened in terminal"));
    } catch (error) {
      console.error("[session] open in terminal failed", error);
      toast.error(t("session.selection.resumeError", "Failed to open terminal"), {
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={isOpening}
      className="inline-flex h-7 shrink-0 items-center gap-1.5 px-2 rounded-md text-foreground bg-muted/60 hover:bg-muted transition-colors border border-border text-list disabled:opacity-60"
      aria-label={label}
      title={label}
    >
      <SquareTerminal className="w-4 h-4" />
      <span className="hidden md:inline">{label}</span>
    </button>
  );
};
