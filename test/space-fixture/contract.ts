import { editor, obj, plugin } from "@earendil-works/pi-roam/v1";
// Only the kind and creation input are needed. The real companion can replace this fixture.
export const spaces = plugin("edikabe.spaces");
export const Space = spaces.workspace("space", {
	leaf: false,
	make: { atLeast: editor },
	input: obj({}),
	showsThings: true,
});
