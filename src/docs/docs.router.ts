import { join } from "node:path";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";

const DOCS_DIR = join(import.meta.dirname, "../../docs");

export const docsRouter = Router();

docsRouter.get("/openapi.yaml", (_req, res) => {
  // With `root`, a dot in a parent directory's name does not cause a 404.
  res.sendFile("openapi.yaml", { root: DOCS_DIR });
});

docsRouter.use(swaggerUi.serve);
docsRouter.get(
  "/",
  swaggerUi.setup(undefined, {
    customSiteTitle: "Mediateka API",
    swaggerOptions: {
      url: "/docs/openapi.yaml",
      // By default the page sends the description's address to
      // validator.swagger.io. The page must work without internet access.
      validatorUrl: null,
    },
  }),
);
