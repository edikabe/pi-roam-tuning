import { tuning } from "../plugin.ts";
export const navigationLabels = tuning.messages(
	{
		en: {
			list: "Question index",
			empty: "No questions yet",
			untitled: "Message without text",
			none: "No matching questions",
			search: "Find a question",
			earlier: "Load earlier questions",
			partial: "Questions from loaded pages",
			loading: "Loading…",
			retry: "Could not load questions. Retry",
			close: "Close index",
			details: "Technical details",
			back: "Return to the thread",
		},
		fr: {
			list: "Sommaire des questions",
			empty: "Pas encore de question",
			untitled: "Message sans texte",
			none: "Aucune question trouvée",
			search: "Rechercher une question",
			earlier: "Charger les questions précédentes",
			partial: "Questions des pages chargées",
			loading: "Chargement…",
			retry: "Échec du chargement des questions. Réessayer",
			close: "Fermer le sommaire",
			details: "Détails techniques",
			back: "Revenir au fil",
		},
	},
	"navigation",
);
