const publicUserSchema = {
  type: "object",
  properties: {
    Id: { type: "string" },
    Name: { type: "string" },
    UserName: { type: "string" },
    Email: { type: "string", format: "email" },
    PhoneNumber: { type: "string" },
    UserRole: { type: "string", enum: ["Owner", "Supplier"] },
  },
};

const feedSchema = {
  type: "object",
  properties: {
    FeedId: { type: "integer" },
    FeedName: { type: "string" },
    Type: { type: "string" },
    Description: { type: "string" },
    Quantity: { type: "integer" },
    Unit: { type: "string" },
    PricePerUnit: { type: "number" },
    Image: { type: "string" },
    UserId: { type: "string" },
    User: publicUserSchema,
  },
};

const feedInputSchema = {
  type: "object",
  required: ["FeedName", "Type", "Description", "Quantity", "Unit", "PricePerUnit", "Image", "UserId"],
  properties: {
    FeedName: { type: "string" },
    Type: { type: "string" },
    Description: { type: "string" },
    Quantity: { type: "integer" },
    Unit: { type: "string" },
    PricePerUnit: { type: "number" },
    Image: { type: "string" },
    UserId: { type: "string" },
  },
};

const medicineSchema = {
  type: "object",
  properties: {
    MedicineId: { type: "integer" },
    MedicineName: { type: "string" },
    Brand: { type: "string" },
    Category: { type: "string" },
    Description: { type: "string" },
    Quantity: { type: "integer" },
    Unit: { type: "string" },
    PricePerUnit: { type: "number" },
    Image: { type: "string" },
    UserId: { type: "string" },
    User: publicUserSchema,
  },
};

const medicineInputSchema = {
  type: "object",
  required: [
    "MedicineName",
    "Brand",
    "Category",
    "Description",
    "Quantity",
    "Unit",
    "PricePerUnit",
    "Image",
    "UserId",
  ],
  properties: {
    MedicineName: { type: "string" },
    Brand: { type: "string" },
    Category: { type: "string" },
    Description: { type: "string" },
    Quantity: { type: "integer" },
    Unit: { type: "string" },
    PricePerUnit: { type: "number" },
    Image: { type: "string" },
    UserId: { type: "string" },
  },
};

const livestockSchema = {
  type: "object",
  properties: {
    LivestockId: { type: "integer" },
    Name: { type: "string" },
    Species: { type: "string" },
    Age: { type: "integer" },
    Breed: { type: "string" },
    HealthCondition: { type: "string", nullable: true },
    Location: { type: "string" },
    VaccinationStatus: { type: "string" },
    UserId: { type: "string" },
    User: publicUserSchema,
  },
};

const livestockInputSchema = {
  type: "object",
  required: ["Name", "Species", "Age", "Breed", "Location", "VaccinationStatus", "UserId"],
  properties: {
    Name: { type: "string" },
    Species: { type: "string" },
    Age: { type: "integer" },
    Breed: { type: "string" },
    HealthCondition: { type: "string", nullable: true },
    Location: { type: "string" },
    VaccinationStatus: { type: "string" },
    UserId: { type: "string" },
  },
};

const requestSchema = {
  type: "object",
  properties: {
    RequestId: { type: "integer" },
    RequestType: { type: "string" },
    FeedId: { type: "integer", nullable: true },
    MedicineId: { type: "integer", nullable: true },
    UserId: { type: "string" },
    LivestockId: { type: "integer", nullable: true },
    Quantity: { type: "integer" },
    Status: { type: "string" },
    RequestDate: { type: "string", format: "date-time" },
    User: publicUserSchema,
    Feed: { ...feedSchema, nullable: true },
    Medicine: { ...medicineSchema, nullable: true },
    Livestock: { ...livestockSchema, nullable: true },
  },
};

const requestInputSchema = {
  type: "object",
  required: ["RequestType", "UserId", "Quantity", "Status", "RequestDate"],
  properties: {
    RequestType: { type: "string" },
    FeedId: { type: "integer", nullable: true },
    MedicineId: { type: "integer", nullable: true },
    UserId: { type: "string" },
    LivestockId: { type: "integer", nullable: true },
    Quantity: { type: "integer" },
    Status: { type: "string" },
    RequestDate: { type: "string", format: "date-time" },
  },
};

const feedbackSchema = {
  type: "object",
  properties: {
    FeedbackId: { type: "integer" },
    UserId: { type: "string" },
    FeedbackText: { type: "string" },
    Date: { type: "string", format: "date-time" },
    User: publicUserSchema,
  },
};

const feedbackInputSchema = {
  type: "object",
  required: ["UserId", "FeedbackText", "Date"],
  properties: {
    UserId: { type: "string" },
    FeedbackText: { type: "string" },
    Date: { type: "string", format: "date-time" },
  },
};

const bearer = [{ Bearer: [] }];
const idParam = (name: string) => ({
  name,
  in: "path",
  required: true,
  schema: { type: "integer" },
});
const userIdParam = {
  name: "userId",
  in: "path",
  required: true,
  schema: { type: "string" },
};
const jsonBody = (ref: string) => ({
  required: true,
  content: { "application/json": { schema: { $ref: ref } } },
});

export function buildOpenApiSpec(serverUrl: string) {
  return {
    openapi: "3.0.3",
    info: {
      title: "FarmConnect API",
      version: "1.0.0",
      description: "Livestock, feed, medicine, request, and feedback API running on Cloudflare Workers + D1.",
    },
    servers: [{ url: serverUrl }],
    components: {
      securitySchemes: {
        Bearer: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Paste the JWT returned by POST /api/login.",
        },
      },
      schemas: {
        PublicUser: publicUserSchema,
        RegisterInput: {
          type: "object",
          required: ["Email", "Password", "Username", "MobileNumber", "UserRole"],
          properties: {
            Email: { type: "string", format: "email" },
            Password: { type: "string", format: "password" },
            Username: { type: "string" },
            MobileNumber: { type: "string" },
            UserRole: { type: "string", enum: ["Owner", "Supplier"] },
          },
        },
        LoginInput: {
          type: "object",
          required: ["Email", "Password"],
          properties: {
            Email: { type: "string", format: "email" },
            Password: { type: "string", format: "password" },
          },
        },
        Feed: feedSchema,
        FeedInput: feedInputSchema,
        Medicine: medicineSchema,
        MedicineInput: medicineInputSchema,
        Livestock: livestockSchema,
        LivestockInput: livestockInputSchema,
        Request: requestSchema,
        RequestInput: requestInputSchema,
        RequestStatusInput: {
          type: "object",
          required: ["Status"],
          properties: { Status: { type: "string" } },
        },
        Feedback: feedbackSchema,
        FeedbackInput: feedbackInputSchema,
      },
    },
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Service health check",
          responses: { "200": { description: "OK" } },
        },
      },
      "/api/register": {
        post: {
          tags: ["Authentication"],
          summary: "Register a new Owner or Supplier",
          requestBody: jsonBody("#/components/schemas/RegisterInput"),
          responses: {
            "200": { description: "User created successfully" },
            "400": { description: "Validation error" },
            "409": { description: "User already exists" },
          },
        },
      },
      "/api/login": {
        post: {
          tags: ["Authentication"],
          summary: "Authenticate and receive a JWT (30-min expiry)",
          requestBody: jsonBody("#/components/schemas/LoginInput"),
          responses: {
            "200": { description: "Returns { token }" },
            "401": { description: "Invalid email or password" },
          },
        },
      },
      "/api/feed": {
        get: {
          tags: ["Feed"],
          summary: "List all feeds (Owner, Supplier)",
          security: bearer,
          responses: { "200": { description: "Array of feeds" } },
        },
        post: {
          tags: ["Feed"],
          summary: "Create feed (Supplier)",
          security: bearer,
          requestBody: jsonBody("#/components/schemas/FeedInput"),
          responses: { "200": { description: "Feed added successfully" } },
        },
      },
      "/api/feed/user/{userId}": {
        get: {
          tags: ["Feed"],
          summary: "List feeds by userId (Owner, Supplier)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of feeds" } },
        },
      },
      "/api/feed/{feedId}": {
        get: {
          tags: ["Feed"],
          summary: "Get feed by ID (Owner, Supplier)",
          security: bearer,
          parameters: [idParam("feedId")],
          responses: { "200": { description: "Feed" }, "404": { description: "Not found" } },
        },
        put: {
          tags: ["Feed"],
          summary: "Update feed (Supplier)",
          security: bearer,
          parameters: [idParam("feedId")],
          requestBody: jsonBody("#/components/schemas/FeedInput"),
          responses: { "200": { description: "Updated" }, "404": { description: "Not found" } },
        },
        delete: {
          tags: ["Feed"],
          summary: "Delete feed (Supplier)",
          security: bearer,
          parameters: [idParam("feedId")],
          responses: { "200": { description: "Deleted" }, "404": { description: "Not found" } },
        },
      },
      "/api/medicine": {
        get: {
          tags: ["Medicine"],
          summary: "List all medicines (Owner, Supplier)",
          security: bearer,
          responses: { "200": { description: "Array of medicines" } },
        },
        post: {
          tags: ["Medicine"],
          summary: "Create medicine (Supplier)",
          security: bearer,
          requestBody: jsonBody("#/components/schemas/MedicineInput"),
          responses: {
            "200": { description: "Medicine added successfully" },
            "409": { description: "Duplicate name and brand" },
          },
        },
      },
      "/api/medicine/user/{userId}": {
        get: {
          tags: ["Medicine"],
          summary: "List medicines by userId (Supplier)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of medicines" } },
        },
      },
      "/api/medicine/{medicineId}": {
        get: {
          tags: ["Medicine"],
          summary: "Get medicine by ID (Owner, Supplier)",
          security: bearer,
          parameters: [idParam("medicineId")],
          responses: { "200": { description: "Medicine" }, "404": { description: "Not found" } },
        },
        put: {
          tags: ["Medicine"],
          summary: "Update medicine (Supplier)",
          security: bearer,
          parameters: [idParam("medicineId")],
          requestBody: jsonBody("#/components/schemas/MedicineInput"),
          responses: { "200": { description: "Updated" }, "404": { description: "Not found" } },
        },
        delete: {
          tags: ["Medicine"],
          summary: "Delete medicine (Supplier)",
          security: bearer,
          parameters: [idParam("medicineId")],
          responses: { "200": { description: "Deleted" }, "404": { description: "Not found" } },
        },
      },
      "/api/livestock": {
        get: {
          tags: ["Livestock"],
          summary: "List all livestock (Owner)",
          security: bearer,
          responses: { "200": { description: "Array of livestock" } },
        },
        post: {
          tags: ["Livestock"],
          summary: "Create livestock (Owner)",
          security: bearer,
          requestBody: jsonBody("#/components/schemas/LivestockInput"),
          responses: { "200": { description: "Livestock added successfully" } },
        },
      },
      "/api/livestock/user/{userId}": {
        get: {
          tags: ["Livestock"],
          summary: "List livestock by userId (Owner)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of livestock" } },
        },
      },
      "/api/livestock/{livestockId}": {
        get: {
          tags: ["Livestock"],
          summary: "Get livestock by ID (Owner)",
          security: bearer,
          parameters: [idParam("livestockId")],
          responses: { "200": { description: "Livestock" }, "404": { description: "Not found" } },
        },
        put: {
          tags: ["Livestock"],
          summary: "Update livestock (Owner)",
          security: bearer,
          parameters: [idParam("livestockId")],
          requestBody: jsonBody("#/components/schemas/LivestockInput"),
          responses: { "200": { description: "Updated" }, "404": { description: "Not found" } },
        },
        delete: {
          tags: ["Livestock"],
          summary: "Delete livestock (Owner)",
          security: bearer,
          parameters: [idParam("livestockId")],
          responses: { "200": { description: "Deleted" }, "404": { description: "Not found" } },
        },
      },
      "/api/request": {
        get: {
          tags: ["Request"],
          summary: "List all requests (authenticated)",
          security: bearer,
          responses: { "200": { description: "Array of requests" } },
        },
        post: {
          tags: ["Request"],
          summary: "Create request (Owner)",
          security: bearer,
          requestBody: jsonBody("#/components/schemas/RequestInput"),
          responses: { "200": { description: "Request added successfully" } },
        },
      },
      "/api/request/user/{userId}": {
        get: {
          tags: ["Request"],
          summary: "List requests by userId (Owner, Supplier)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of requests" } },
        },
      },
      "/api/request/user/{userId}/medicines-or-feeds": {
        get: {
          tags: ["Request"],
          summary: "List medicine/feed requests by userId (Owner, Supplier)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of requests" } },
        },
      },
      "/api/request/{requestId}": {
        get: {
          tags: ["Request"],
          summary: "Get request by ID (Owner, Supplier)",
          security: bearer,
          parameters: [idParam("requestId")],
          responses: { "200": { description: "Request" }, "404": { description: "Not found" } },
        },
        put: {
          tags: ["Request"],
          summary: "Update request status (Supplier)",
          security: bearer,
          parameters: [idParam("requestId")],
          requestBody: jsonBody("#/components/schemas/RequestStatusInput"),
          responses: { "200": { description: "Updated" }, "404": { description: "Not found" } },
        },
        delete: {
          tags: ["Request"],
          summary: "Delete request (Owner)",
          security: bearer,
          parameters: [idParam("requestId")],
          responses: { "200": { description: "Deleted" }, "404": { description: "Not found" } },
        },
      },
      "/api/feedback": {
        get: {
          tags: ["Feedback"],
          summary: "List all feedback (Owner, Supplier)",
          security: bearer,
          responses: { "200": { description: "Array of feedback" } },
        },
        post: {
          tags: ["Feedback"],
          summary: "Submit feedback (Owner)",
          security: bearer,
          requestBody: jsonBody("#/components/schemas/FeedbackInput"),
          responses: { "201": { description: "Feedback added successfully" } },
        },
      },
      "/api/feedback/user/{userId}": {
        get: {
          tags: ["Feedback"],
          summary: "List feedback by userId (Owner, Supplier)",
          security: bearer,
          parameters: [userIdParam],
          responses: { "200": { description: "Array of feedback" } },
        },
      },
      "/api/feedback/{feedbackId}": {
        delete: {
          tags: ["Feedback"],
          summary: "Delete feedback (Owner)",
          security: bearer,
          parameters: [idParam("feedbackId")],
          responses: { "200": { description: "Deleted" }, "404": { description: "Not found" } },
        },
      },
    },
  };
}
