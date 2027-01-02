import { isChordError } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Components,
	componentOf,
	useComponent,
	usePageSlot,
	usePageView,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { Transcript, type TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ComponentType, useLayoutEffect, useRef } from "react";
import { useSetting } from "../sync/connection.ts";
import type { ViewSlot } from "../views.ts";
import { enabled } from "./navigation.ts";
import { Reader } from "./reader.tsx";
import { stableReading } from "./stable.ts";

type View = ComponentType<TranscriptProps>;
function withReading(Native: View): View {
	return function ReadingTranscript(props) {
		const page = usePageView();
		const [settings] = useSetting("reading");
		// Leave placed sessions, side conversations, loaders and non-Coding screens alone.
		if (
			!props.conversation ||
			!props.onShown ||
			props.revealPlacement === "side" ||
			page.kind !== "app" ||
			page.app.id !== CodingApp ||
			page.path.at(-1)?.workspace !== props.session
		)
			return <Native {...props} />;
		return (
			<Reader key={`${props.session}/${props.conversation}`} native={Native} settings={settings} source={props} />
		);
	};
}
export function ReadingView({ views }: { views: ViewSlot }) {
	const stable = usePageSlot(stableReading)[0];
	const on = enabled(useSetting("reading")[0]) || stable;
	const view = useComponent(Transcript);
	const active = useRegistry(Components)?.get(Transcript.name)?.value;
	const own = useRef<View | null>(null);
	useLayoutEffect(() => {
		try {
			if (own.current && (!on || own.current !== view)) {
				own.current = null;
				views.set([]);
			} else if (on && view && !active?.replaces && !own.current) {
				own.current = withReading(view);
				views.set([componentOf(Transcript, own.current, { replaces: true })]);
			}
		} catch (error) {
			if (!isChordError(error, "released") || error.reason !== "ended") throw error;
		}
	}, [on, view, active, views]);
	return null;
}
