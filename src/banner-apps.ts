// Native session buttons belong to their plugins, not to the dock.
export function bannerSelection<T extends { pin: { id: string } }>(
	pins: readonly { type: "app" | "thing"; id: string }[],
	available: readonly T[],
	session: boolean,
	owner: boolean,
) {
	return pins.flatMap((pin) => {
		if (pin.type !== "app") return [];
		if (session && (pin.id === "edikabe.agents-activity.app" || (owner && pin.id === "edikabe.routines.app")))
			return [];
		const app = available.find((item) => item.pin.id === pin.id);
		return app ? [app] : [];
	});
}
