import { usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { useShown } from "../assistant/overlay.ts";
import { appearance } from "./options.ts";
import styles from "./page.module.css";
import palette from "./themes.module.css";

// Owned by the page hold: unloading Tuning removes the marker and therefore every override.
export function AppearanceMarker() {
	const look = useShown("appearance", usePageSlot(appearance)[0]);
	return (
		<span
			hidden
			className={`${styles.marker} ${palette.palette}`}
			data-tuning-appearance={look.theme}
			data-accent={look.accent}
			data-corners={look.corners}
			data-reduce-motion={look.reduceMotion || undefined}
			data-docs-font={look.docsFont}
			data-chat-font={look.chatFont}
			data-rail-font={look.railFont}
			data-chat-size={look.chatSize}
			data-rail-size={look.railSize}
			data-highlight={look.highlight || undefined}
			data-distinguish={look.distinguish || undefined}
		/>
	);
}
