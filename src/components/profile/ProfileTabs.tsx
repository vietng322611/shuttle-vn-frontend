import { useId, useRef, useState, type KeyboardEvent } from "react";
import { SegmentedButton, SegmentedControl } from "@/components/ui/SegmentedControl";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ProfileInfoForm } from "./ProfileInfoForm";

const TABS = [
  { id: "info", label: "Thông tin cá nhân", Panel: ProfileInfoForm },
  { id: "password", label: "Bảo mật", Panel: ChangePasswordForm },
] as const;

interface ProfileTabsProps {
  ariaLabel: string;
  tabListClassName: string;
  panelClassName?: string;
}

export function ProfileTabs({ ariaLabel, tabListClassName, panelClassName }: ProfileTabsProps) {
  const idPrefix = useId();
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("info");

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (index + TABS.length - 1) % TABS.length;
        break;
      case "ArrowRight":
        nextIndex = (index + 1) % TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = TABS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveTab(TABS[nextIndex].id);
    tabButtons.current[nextIndex]?.focus();
  }

  return (
    <>
      <SegmentedControl role="tablist" aria-label={ariaLabel} className={tabListClassName}>
        {TABS.map(({ id, label }, index) => {
          const isActive = activeTab === id;

          return (
            <SegmentedButton
              key={id}
              ref={(button) => { tabButtons.current[index] = button; }}
              id={`${idPrefix}-tab-${id}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(id)}
              onKeyDown={(event) => handleTabKeys(event, index)}
            >
              {label}
            </SegmentedButton>
          );
        })}
      </SegmentedControl>

      {TABS.map(({ id, Panel }) => (
        <section
          key={id}
          id={`${idPrefix}-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`${idPrefix}-tab-${id}`}
          hidden={activeTab !== id}
          tabIndex={0}
          className={panelClassName}
        >
          {activeTab === id && <Panel />}
        </section>
      ))}
    </>
  );
}
