const env = require("../config/env");

const idParam = (name, description) => ({
  name,
  in: "path",
  required: true,
  description,
  schema: { type: "integer", minimum: 1 },
});

const standardResponses = {
  BadRequest: {
    description: "Bad request",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ErrorResponse" },
      },
    },
  },
  NotFound: {
    description: "Resource not found",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ErrorResponse" },
      },
    },
  },
  ServerError: {
    description: "Unexpected server error",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ErrorResponse" },
      },
    },
  },
};

const dataResponse = (schemaRef, isArray = false) => ({
  description: "Success",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          data: isArray
            ? { type: "array", items: { $ref: schemaRef } }
            : { $ref: schemaRef },
        },
      },
    },
  },
});

const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Project Pulse API",
    version: "1.0.0",
    description: "Interactive documentation for Project Pulse backend APIs.",
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: "Local development server",
    },
  ],
  tags: [
    { name: "Health", description: "Service health checks" },
    { name: "Themes", description: "Theme management APIs" },
    { name: "Epics", description: "Epic management APIs" },
    { name: "Features", description: "Feature management APIs" },
    { name: "Notes", description: "Epic note APIs" },
    { name: "Suggestions", description: "Epic suggestion APIs" },
    { name: "Activity", description: "Epic activity feed APIs" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Get API health status",
        responses: {
          200: {
            description: "Service is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { status: { type: "string", example: "ok" } },
                },
              },
            },
          },
        },
      },
    },
    "/themes": {
      post: {
        tags: ["Themes"],
        summary: "Create a theme",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ThemeCreateInput" },
            },
          },
        },
        responses: {
          201: dataResponse("#/components/schemas/Theme"),
          400: standardResponses.BadRequest,
          500: standardResponses.ServerError,
        },
      },
      get: {
        tags: ["Themes"],
        summary: "List all themes",
        responses: {
          200: dataResponse("#/components/schemas/Theme", true),
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}": {
      get: {
        tags: ["Themes"],
        summary: "Get a theme by id",
        parameters: [idParam("themeId", "Theme id")],
        responses: {
          200: dataResponse("#/components/schemas/Theme"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      patch: {
        tags: ["Themes"],
        summary: "Update a theme",
        parameters: [idParam("themeId", "Theme id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ThemeUpdateInput" },
            },
          },
        },
        responses: {
          200: dataResponse("#/components/schemas/Theme"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      delete: {
        tags: ["Themes"],
        summary: "Delete a theme",
        parameters: [idParam("themeId", "Theme id")],
        responses: {
          204: { description: "Deleted successfully" },
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics": {
      post: {
        tags: ["Epics"],
        summary: "Create an epic under a theme",
        parameters: [idParam("themeId", "Theme id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/EpicCreateInput" },
            },
          },
        },
        responses: {
          201: dataResponse("#/components/schemas/Epic"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      get: {
        tags: ["Epics"],
        summary: "List epics under a theme",
        parameters: [idParam("themeId", "Theme id")],
        responses: {
          200: dataResponse("#/components/schemas/Epic", true),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}": {
      get: {
        tags: ["Epics"],
        summary: "Get an epic under a theme",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        responses: {
          200: dataResponse("#/components/schemas/Epic"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      patch: {
        tags: ["Epics"],
        summary: "Update an epic under a theme",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/EpicUpdateInput" },
            },
          },
        },
        responses: {
          200: dataResponse("#/components/schemas/Epic"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      delete: {
        tags: ["Epics"],
        summary: "Delete an epic under a theme",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        responses: {
          204: { description: "Deleted successfully" },
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/features": {
      post: {
        tags: ["Features"],
        summary: "Create a feature under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/FeatureCreateInput" },
            },
          },
        },
        responses: {
          201: dataResponse("#/components/schemas/Feature"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      get: {
        tags: ["Features"],
        summary: "List features under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        responses: {
          200: dataResponse("#/components/schemas/Feature", true),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/features/{featureId}": {
      get: {
        tags: ["Features"],
        summary: "Get a feature under an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          idParam("featureId", "Feature id"),
        ],
        responses: {
          200: dataResponse("#/components/schemas/Feature"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      patch: {
        tags: ["Features"],
        summary: "Update a feature under an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          idParam("featureId", "Feature id"),
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/FeatureUpdateInput" },
            },
          },
        },
        responses: {
          200: dataResponse("#/components/schemas/Feature"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      delete: {
        tags: ["Features"],
        summary: "Delete a feature under an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          idParam("featureId", "Feature id"),
        ],
        responses: {
          204: { description: "Deleted successfully" },
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/features/{featureId}/dependencies": {
      put: {
        tags: ["Features"],
        summary: "Replace feature dependencies under an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          idParam("featureId", "Feature id"),
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DependencyUpdateInput" },
            },
          },
        },
        responses: {
          200: dataResponse("#/components/schemas/Feature"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/notes": {
      post: {
        tags: ["Notes"],
        summary: "Create a note under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/NoteCreateInput" },
            },
          },
        },
        responses: {
          201: dataResponse("#/components/schemas/Note"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      get: {
        tags: ["Notes"],
        summary: "List notes under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        responses: {
          200: dataResponse("#/components/schemas/Note", true),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/notes/{noteId}": {
      delete: {
        tags: ["Notes"],
        summary: "Delete a note under an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          idParam("noteId", "Note id"),
        ],
        responses: {
          204: { description: "Deleted successfully" },
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/suggestions": {
      post: {
        tags: ["Suggestions"],
        summary: "Create a suggestion under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SuggestionCreateInput" },
            },
          },
        },
        responses: {
          201: dataResponse("#/components/schemas/Suggestion"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
      get: {
        tags: ["Suggestions"],
        summary: "List suggestions under an epic",
        parameters: [idParam("themeId", "Theme id"), idParam("epicId", "Epic id")],
        responses: {
          200: dataResponse("#/components/schemas/Suggestion", true),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/suggestions/{suggestionId}/like": {
      patch: {
        tags: ["Suggestions"],
        summary: "Toggle or set suggestion like status",
        parameters: [idParam("suggestionId", "Suggestion id")],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  liked: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          200: dataResponse("#/components/schemas/Suggestion"),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/suggestions/{suggestionId}": {
      delete: {
        tags: ["Suggestions"],
        summary: "Delete a suggestion",
        parameters: [idParam("suggestionId", "Suggestion id")],
        responses: {
          204: { description: "Deleted successfully" },
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
    "/themes/{themeId}/epics/{epicId}/activity": {
      get: {
        tags: ["Activity"],
        summary: "List recent activity for an epic",
        parameters: [
          idParam("themeId", "Theme id"),
          idParam("epicId", "Epic id"),
          {
            name: "limit",
            in: "query",
            required: false,
            description: "Maximum number of records (1-100). Defaults to 20.",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
          },
        ],
        responses: {
          200: dataResponse("#/components/schemas/ActivityEntry", true),
          400: standardResponses.BadRequest,
          404: standardResponses.NotFound,
          500: standardResponses.ServerError,
        },
      },
    },
  },
  components: {
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string", example: "RequestError" },
          message: { type: "string", example: "themeId must be a positive integer" },
        },
        required: ["error", "message"],
      },
      Theme: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          status: { type: "string", nullable: true },
          owner: { type: "string", nullable: true },
          color: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      ThemeCreateInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          owner: { type: "string" },
          color: { type: "string" },
        },
      },
      ThemeUpdateInput: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          owner: { type: "string" },
          color: { type: "string" },
        },
      },
      Epic: {
        type: "object",
        properties: {
          id: { type: "integer" },
          themeId: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          status: { type: "string", nullable: true },
          startDate: { type: "string", nullable: true },
          targetDate: { type: "string", nullable: true },
          owner: { type: "string", nullable: true },
          businessValue: { type: "number", nullable: true },
          timeCriticality: { type: "number", nullable: true },
          riskReduction: { type: "number", nullable: true },
          effort: { type: "number", nullable: true },
          wsjf: { type: "number", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      EpicCreateInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          startDate: { type: "string" },
          targetDate: { type: "string" },
          owner: { type: "string" },
          businessValue: { type: "number", minimum: 0.1 },
          timeCriticality: { type: "number", minimum: 0.1 },
          riskReduction: { type: "number", minimum: 0.1 },
          effort: { type: "number", minimum: 0.1 },
        },
      },
      EpicUpdateInput: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          startDate: { type: "string" },
          targetDate: { type: "string" },
          owner: { type: "string" },
          businessValue: { type: "number", minimum: 0.1 },
          timeCriticality: { type: "number", minimum: 0.1 },
          riskReduction: { type: "number", minimum: 0.1 },
          effort: { type: "number", minimum: 0.1 },
        },
      },
      Feature: {
        type: "object",
        properties: {
          id: { type: "integer" },
          epicId: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          status: { type: "string", nullable: true },
          startDate: { type: "string", nullable: true },
          targetDate: { type: "string", nullable: true },
          completedDate: { type: "string", nullable: true },
          owner: { type: "string", nullable: true },
          businessValue: { type: "number", nullable: true },
          timeCriticality: { type: "number", nullable: true },
          riskReduction: { type: "number", nullable: true },
          effort: { type: "number", nullable: true },
          wsjf: { type: "number", nullable: true },
          blockedBy: {
            type: "array",
            items: { type: "integer" },
            nullable: true,
          },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      FeatureCreateInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          startDate: { type: "string" },
          targetDate: { type: "string" },
          completedDate: { type: "string" },
          owner: { type: "string" },
          businessValue: { type: "number", minimum: 0.1 },
          timeCriticality: { type: "number", minimum: 0.1 },
          riskReduction: { type: "number", minimum: 0.1 },
          effort: { type: "number", minimum: 0.1 },
          blockedBy: { type: "array", items: { type: "integer", minimum: 1 } },
        },
      },
      FeatureUpdateInput: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string" },
          startDate: { type: "string" },
          targetDate: { type: "string" },
          completedDate: { type: "string" },
          owner: { type: "string" },
          businessValue: { type: "number", minimum: 0.1 },
          timeCriticality: { type: "number", minimum: 0.1 },
          riskReduction: { type: "number", minimum: 0.1 },
          effort: { type: "number", minimum: 0.1 },
          blockedBy: { type: "array", items: { type: "integer", minimum: 1 } },
        },
      },
      DependencyUpdateInput: {
        type: "object",
        required: ["blockedBy"],
        properties: {
          blockedBy: { type: "array", items: { type: "integer", minimum: 1 } },
        },
      },
      Note: {
        type: "object",
        properties: {
          id: { type: "integer" },
          epicId: { type: "integer" },
          title: { type: "string" },
          detail: { type: "string" },
          category: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      NoteCreateInput: {
        type: "object",
        required: ["title", "detail"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          category: { type: "string" },
        },
      },
      Suggestion: {
        type: "object",
        properties: {
          id: { type: "integer" },
          epicId: { type: "integer" },
          title: { type: "string" },
          detail: { type: "string", nullable: true },
          category: { type: "string", nullable: true },
          likes: { type: "integer", nullable: true },
          liked: { type: "boolean", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
          updatedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      SuggestionCreateInput: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          category: { type: "string" },
        },
      },
      ActivityEntry: {
        type: "object",
        properties: {
          id: { type: "integer" },
          epicId: { type: "integer" },
          eventType: { type: "string", nullable: true },
          detail: { type: "string", nullable: true },
          actor: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
  },
};

module.exports = {
  swaggerSpec,
};
