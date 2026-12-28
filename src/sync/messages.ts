import { tuning } from "../plugin.ts";
export const syncMessages = tuning.messages(
	{
		en: {
			title: "Sync across devices",
			on: "Synced with your Pi account",
			off: "Saved only in this browser",
			loading: "Checking your Pi account…",
			offline: "Sync unavailable. Reconnect before editing.",
			saving: "Saving to Pi…",
			failed: "Pi could not confirm the save. Check the current settings and try again.",
			choose:
				"Start from the browser whose settings you want to keep. Your other devices will use them when signed in to the same account on this Pi.",
			empty: "This browser still has the defaults. Start sync on the device you already customized.",
			details:
				"Your theme, fonts, folder and space styles, conversation layout, sidebar, favorites, bookmark references, reading positions and shortcuts follow you. Changes on one device update the others.",
			privacy:
				"Recent conversations, section folds, Assistant permissions, selections and previews stay in this browser. Agents cannot read your profile.",
			start: "Start sync from this browser",
			confirmStart:
				"Save these settings to your Pi account? Your other devices will follow this profile. Each browser keeps its previous local settings separately.",
			save: "Save and sync",
			stop: "Stop sync everywhere",
			confirmStop:
				"Remove the synced profile from Pi? All your devices will go back to their previous local settings. Changes made only in the synced profile will be lost.",
			remove: "Remove synced profile",
			resetAll:
				"Reset Tuning and clear bookmarks and reading positions on all synced devices, and reset Assistant permissions in this browser? Sync will stay on.",
			resetLook: "Reset appearance, typography and both highlights on all synced devices?",
		},
		fr: {
			title: "Synchronisation entre appareils",
			on: "Synchronisé avec ton compte Pi",
			off: "Enregistré uniquement dans ce navigateur",
			loading: "Vérification de ton compte Pi…",
			offline: "Synchronisation indisponible. Reconnecte-toi avant de modifier les réglages.",
			saving: "Enregistrement sur Pi…",
			failed: "Pi n’a pas confirmé l’enregistrement. Vérifie les réglages actuels et réessaie.",
			choose:
				"Commence depuis le navigateur dont tu veux garder les réglages. Tes autres appareils les retrouveront en se connectant au même compte sur ce Pi.",
			empty: "Ce navigateur utilise les réglages par défaut. Lance la synchronisation depuis l’appareil que tu as déjà personnalisé.",
			details:
				"Thème, polices, dossiers, espaces, affichage des discussions, barre latérale, favoris, références des marque-pages, positions de lecture et raccourcis te suivent. Les changements sur un appareil se répercutent sur les autres.",
			privacy:
				"L’historique des discussions récentes, les sections repliées, les autorisations, les sélections et les aperçus de l’Assistant restent dans ce navigateur. Les agents ne peuvent pas lire ton profil.",
			start: "Synchroniser depuis ce navigateur",
			confirmStart:
				"Enregistrer ces réglages sur ton compte Pi ? Tes autres appareils suivront ce profil. Chaque navigateur conserve à part ses anciens réglages locaux.",
			save: "Enregistrer et synchroniser",
			stop: "Arrêter la synchronisation partout",
			confirmStop:
				"Supprimer le profil synchronisé de Pi ? Tous tes appareils retrouveront leurs anciens réglages locaux. Les changements propres au profil synchronisé seront perdus.",
			remove: "Supprimer le profil synchronisé",
			resetAll:
				"Réinitialiser Tuning et effacer les marque-pages et les positions de lecture sur tous les appareils synchronisés, ainsi que les autorisations de l’Assistant dans ce navigateur ? La synchronisation restera active.",
			resetLook:
				"Réinitialiser l’apparence, la typographie et les deux mises en évidence sur tous les appareils synchronisés ?",
		},
	},
	"sync",
);
