import CvApp from "~/components/applications/CvApp.vue";
import ProjectsApp from "~/components/applications/ProjectsApp.vue";
import PhotoApp from "~/components/applications/PhotoApp.vue";
import ContactApp from "~/components/applications/ContactApp.vue";
import TrashApp from "~/components/applications/TrashApp.vue";
import Chess from "~/components/Chess.vue";

export const applications = {
  cv: CvApp,
  projects: ProjectsApp,
  Photo: PhotoApp,
  contact: ContactApp,
  chess: Chess,
  trash: TrashApp,
};

export type AppId = keyof typeof applications;
