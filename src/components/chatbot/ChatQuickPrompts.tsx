import { CHAT_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/Button";
import styles from "./chat.module.css";

export function ChatQuickPrompts({ disabled, onSelect }: {
  disabled: boolean;
  onSelect: (prompt: string) => void;
}) {
  return (
    <div role="group" aria-label="Câu hỏi gợi ý" className={styles.prompts}>
      {CHAT_CONFIG.quickPrompts.map(({ label, prompt }) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          className="active:scale-[0.97]"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
